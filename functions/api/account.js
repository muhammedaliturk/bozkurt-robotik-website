// Cloudflare Workers Web Crypto extension. Both inputs are fixed-length PBKDF2 hex strings.
function equalHash(a, b) {
  const encoder = new TextEncoder();
  return a.length === b.length && crypto.subtle.timingSafeEqual(encoder.encode(a), encoder.encode(b));
}
const hex = (bytes) =>
  Array.from(bytes, (n) => n.toString(16).padStart(2, "0")).join("");
const random = (size) => hex(crypto.getRandomValues(new Uint8Array(size)));
async function digest(value) {
  return hex(
    new Uint8Array(
      await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value)),
    ),
  );
}
async function passwordHash(password, salt) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  return hex(
    new Uint8Array(
      await crypto.subtle.deriveBits(
        {
          name: "PBKDF2",
          hash: "SHA-256",
          salt: new TextEncoder().encode(salt),
          iterations: 100000,
        },
        key,
        256,
      ),
    ),
  );
}
export async function onRequest({ request, env }) {
  const reply = (body, status = 200, headers = {}) =>
    Response.json(body, {
      status,
      headers: { "Cache-Control": "no-store", "Strict-Transport-Security": "max-age=31536000", "X-Content-Type-Options": "nosniff", ...headers },
    });
  const db = env.SHOP_DB;
  if (!db) return reply({ error: "unavailable" }, 503);
  const token = (request.headers.get("Cookie") || "").match(
    /(?:^|;\s*)br_shop=([a-f0-9]{64})(?:;|$)/,
  )?.[1];
  const now = Math.floor(Date.now() / 1000);
  const session = token ? await digest(token) : "";
  const user =
    session &&
    (await db
      .prepare(
        "SELECT u.id,u.email FROM members u JOIN sessions s ON u.id=s.member WHERE s.token=? AND s.expires>?",
      )
      .bind(session, now)
      .first());
  async function attempt(scope) {
    const bucket = await digest(
      (request.headers.get("CF-Connecting-IP") || "local") +
        ":" + scope + ":" + Math.floor(now / 600),
    );
    const count = await db
      .prepare(
        "INSERT INTO attempts(bucket,n,expires) VALUES(?,1,?) ON CONFLICT(bucket) DO UPDATE SET n=n+1 RETURNING n",
      )
      .bind(bucket, now + 600)
      .first();
    await db.prepare("DELETE FROM attempts WHERE expires<?").bind(now).run();
    return count.n <= 30;
  }
  async function dashboard(member) {
    if (!member) return { email: null, addresses: [], orders: [] };
    const [addresses, orders] = await Promise.all([
      db
        .prepare(
          "SELECT a.id,a.label,a.name,a.phone,a.address,a.city,a.district,CASE WHEN d.address=a.id THEN 1 ELSE 0 END AS isDefault FROM addresses a LEFT JOIN member_default_addresses d ON d.member=a.member WHERE a.member=? ORDER BY isDefault DESC,a.id DESC",
        )
        .bind(member.id)
        .all(),
      db
        .prepare(
          "SELECT id,created_at,status,quantity,total_kurus FROM orders WHERE member=? ORDER BY created_at DESC",
        )
        .bind(member.id)
        .all(),
    ]);
    return {
      email: member.email,
      addresses: addresses.results,
      orders: orders.results,
    };
  }
  if (request.method === "GET") return reply(await dashboard(user));
  if (
    request.method !== "POST" ||
    request.headers.get("Origin") !== new URL(request.url).origin ||
    !request.headers.get("Content-Type")?.startsWith("application/json")
  )
    return reply({ error: "invalid" }, 400);
  const body = await request.json().catch(() => null);
  const cookie =
    "; HttpOnly; SameSite=Lax; Path=/" +
    (new URL(request.url).protocol === "https:" ? "; Secure" : "");
  if (body?.action === "logout") {
    await db.prepare("DELETE FROM sessions WHERE token=?").bind(session).run();
    return reply({ email: null }, 200, {
      "Set-Cookie": "br_shop=; Max-Age=0" + cookie,
    });
  }
  if (body?.action === "saveAddress" || body?.action === "deleteAddress" || body?.action === "defaultAddress") {
    if (!user) return reply({ error: "credentials" }, 401);
    const id = Number(body.id || 0);
    if (!Number.isSafeInteger(id) || id < 0)
      return reply({ error: "invalid" }, 400);
    if (body.action === "deleteAddress") {
      await db.batch([
        db.prepare("DELETE FROM member_default_addresses WHERE member=? AND address=?").bind(user.id, id),
        db.prepare("DELETE FROM addresses WHERE id=? AND member=?").bind(id, user.id),
      ]);
    } else if (body.action === "defaultAddress") {
      await db.prepare(
        "INSERT INTO member_default_addresses(member,address) SELECT member,id FROM addresses WHERE id=? AND member=? ON CONFLICT(member) DO UPDATE SET address=excluded.address"
      ).bind(id, user.id).run();
    } else {
      const values = [
        "label",
        "name",
        "phone",
        "address",
        "city",
        "district",
      ].map((k) => (typeof body[k] === "string" ? body[k].trim() : ""));
      if (
        values.some((v) => !v || v.length > 250) ||
        !/^[+0-9 ()-]{7,20}$/.test(values[2])
      )
        return reply({ error: "invalid" }, 400);
      if (id)
        await db
          .prepare(
            "UPDATE addresses SET label=?,name=?,phone=?,address=?,city=?,district=? WHERE id=? AND member=?",
          )
          .bind(...values, id, user.id)
          .run();
      else
        await db
          .prepare(
            "INSERT INTO addresses(label,name,phone,address,city,district,member) VALUES(?,?,?,?,?,?,?)",
          )
          .bind(...values, user.id)
          .run();
    }
    return reply(await dashboard(user));
  }
  if (body?.action === "changePassword") {
    if (!user) return reply({ error: "credentials" }, 401);
    const current = body.currentPassword;
    const next = body.password;
    if (typeof current !== "string" || typeof next !== "string" ||
        current.length < 10 || current.length > 128 ||
        next.length < 10 || next.length > 128 || current === next)
      return reply({ error: "invalid" }, 400);
    if (!(await attempt("password:" + user.id))) return reply({ error: "rate" }, 429);
    const stored = await db.prepare("SELECT salt,hash FROM members WHERE id=?").bind(user.id).first();
    if (!stored || !equalHash(await passwordHash(current, stored.salt), stored.hash))
      return reply({ error: "credentials" }, 401);
    const salt = random(16);
    const hash = await passwordHash(next, salt);
    const [update] = await db.batch([
      db.prepare("UPDATE members SET salt=?,hash=? WHERE id=? AND hash=?")
        .bind(salt, hash, user.id, stored.hash),
      db.prepare("DELETE FROM sessions WHERE member=? AND token<>? AND EXISTS (SELECT 1 FROM members WHERE id=? AND hash=?)")
        .bind(user.id, session, user.id, hash),
    ]);
    if (!update.meta.changes) return reply({ error: "credentials" }, 401);
    return reply(await dashboard(user));
  }
  const email = String(body?.email || "")
    .trim()
    .toLowerCase();
  const pass = body?.password;
  if (
    !["login", "register"].includes(body?.action) ||
    !/^\S+@\S+\.\S+$/.test(email) ||
    email.length > 254 ||
    typeof pass !== "string" ||
    pass.length < 10 ||
    pass.length > 128
  )
    return reply({ error: "invalid" }, 400);
  if (!(await attempt("login"))) return reply({ error: "rate" }, 429);
  await db.prepare("DELETE FROM sessions WHERE expires<=?").bind(now).run();
  const row = await db
    .prepare("SELECT id,salt,hash FROM members WHERE email=?")
    .bind(email)
    .first();
  const salt = row?.salt || random(16);
  const hash = await passwordHash(pass, salt);
  let id = row?.id;
  if (body.action === "register") {
    const inserted = await db
      .prepare(
        "INSERT INTO members(email,salt,hash) VALUES(?,?,?) ON CONFLICT(email) DO NOTHING RETURNING id",
      )
      .bind(email, salt, hash)
      .first();
    if (!inserted) return reply({ error: "invalid" }, 400);
    id = inserted.id;
  } else if (!row || !equalHash(hash, row.hash))
    return reply({ error: "credentials" }, 401);
  const next = random(32);
  await db
    .prepare("INSERT INTO sessions(token,member,expires) VALUES(?,?,?)")
    .bind(await digest(next), id, now + 604800)
    .run();
  return reply(await dashboard({ id, email }), 200, {
    "Set-Cookie": "br_shop=" + next + "; Max-Age=604800" + cookie,
  });
}
