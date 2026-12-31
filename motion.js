import {products as inventory, readCount as savedQuantity} from "./catalog-data.js?v=brv9";
/* Bozkurt Robotik — Interactive Motion, Pinout Explorer, Code Tabs & Direct Order */

const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const isEn = document.documentElement.lang === "en";
const t = (trText, enText) => (isEn ? enText : trText);

// 1. Sticky glassmorphism header on scroll
const header = document.querySelector(".premium-header");
if (header) {
  const syncHeader = () => header.classList.toggle("is-scrolled", window.scrollY > 18);
  syncHeader();
  window.addEventListener("scroll", syncHeader, { passive: true });
}

// 2. Scroll-triggered reveals with guaranteed visibility fallback
const animEls = [...document.querySelectorAll("[data-anim]")];
if (animEls.length) {
  if (prefersReduced || !("IntersectionObserver" in window)) {
    animEls.forEach(el => el.classList.add("is-visible"));
  } else {
    document.documentElement.classList.add("js-motion");
    const revealEl = el => {
      el.classList.add("is-visible");
    };
    const io = new IntersectionObserver(
      entries => {
        for (const entry of entries) {
          if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight) {
            revealEl(entry.target);
            io.unobserve(entry.target);
          }
        }
      },
      { rootMargin: "0px 0px -4% 0px", threshold: 0.01 }
    );
    for (const el of animEls) {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.96) {
        revealEl(el);
      } else {
        io.observe(el);
      }
    }
    // Safety sweep on scroll so fast scrolling / automated screenshots never leave hidden blocks
    const sweepVisible = () => {
      for (const el of animEls) {
        if (!el.classList.contains("is-visible") && el.getBoundingClientRect().top < window.innerHeight + 60) {
          revealEl(el);
          io.unobserve(el);
        }
      }
    };
    window.addEventListener("scroll", sweepVisible, { passive: true });
  }
}

// 3. Interactive J1 Pinout Explorer (/brx-100)
const pinoutRoot = document.querySelector("[data-pinout-explorer]");
if (pinoutRoot) {
  const pinBtns = [...pinoutRoot.querySelectorAll("[data-pin]")];
  const pinRows = [...pinoutRoot.querySelectorAll("tbody tr[data-pin-row]")];
  const activatePin = pin => {
    pinBtns.forEach(b => b.classList.toggle("is-active", b.dataset.pin === pin));
    pinRows.forEach(r => r.classList.toggle("is-active", r.dataset.pinRow === pin));
  };
  pinBtns.forEach(btn => {
    btn.addEventListener("mouseenter", () => activatePin(btn.dataset.pin));
    btn.addEventListener("focus", () => activatePin(btn.dataset.pin));
    btn.addEventListener("click", () => activatePin(btn.dataset.pin));
  });
  pinRows.forEach(row => {
    row.addEventListener("mouseenter", () => activatePin(row.dataset.pinRow));
    row.addEventListener("click", () => activatePin(row.dataset.pinRow));
  });
  if (pinBtns[0]) activatePin(pinBtns[0].dataset.pin);
}

// 4. Tabbed Code Switcher + 1-Click Copy
for (const container of document.querySelectorAll("[data-code-tabs]")) {
  const tabs = [...container.querySelectorAll('[role="tab"]')];
  const panels = [...container.querySelectorAll('[role="tabpanel"]')];
  const copyBtn = container.querySelector("[data-copy-active]");

  const filename = document.createElement("span");
  filename.className = "sample-file";
  container.querySelector(".br-code-bar").prepend(filename);
  const updateFile = tab => {
    const label = tab.textContent;
    filename.textContent = /STM32/i.test(label) ? "BRX100_Cube.cpp"
      : /SPI/i.test(label) ? "BRX100_SPI.ino" : "BRX100_I2C.ino";
  };
  updateFile(tabs.find(tab => tab.getAttribute("aria-selected") === "true") || tabs[0]);
  const selectTab = targetId => {
    tabs.forEach(tab => {
      const active = tab.getAttribute("aria-controls") === targetId;
      if (active) updateFile(tab);
      tab.setAttribute("aria-selected", String(active));
    });
    panels.forEach(panel => {
      panel.hidden = panel.id !== targetId;
    });
  };

  tabs.forEach(tab => {
    tab.addEventListener("click", () => selectTab(tab.getAttribute("aria-controls")));
  });

  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      const activePanel = panels.find(p => !p.hidden);
      const text = activePanel?.querySelector("code")?.textContent || "";
      if (!text) return;
      try {
        await navigator.clipboard.writeText(text);
        copyBtn.textContent = t("Kopyalandı ✓", "Copied ✓");
        copyBtn.classList.add("copied");
        setTimeout(() => {
          copyBtn.textContent = t("Kopyala", "Copy");
          copyBtn.classList.remove("copied");
        }, 2000);
      } catch {
        const range = document.createRange();
        range.selectNodeContents(activePanel.querySelector("code"));
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        copyBtn.textContent = t("Ctrl+C ile kopyalayın", "Press Ctrl+C");
      }
    });
  }
}

// 5. Sticky BRX-100 Action Bar on Scroll
const stickyBar = document.querySelector("[data-sticky-bar]");
const heroAnchor = document.querySelector(".brx-hero");
if (stickyBar && heroAnchor) {
  const syncSticky = () => {
    const rect = heroAnchor.getBoundingClientRect();
    stickyBar.classList.toggle("is-shown", rect.bottom < 80);
  };
  syncSticky();
  window.addEventListener("scroll", syncSticky, { passive: true });
}

// 7. Direct Order & Inquiry Calculator (/shop) — No Virtual POS
const orderRoot = document.querySelector("[data-direct-order]");
if (orderRoot) {
  const UNIT_PRICE = inventory.find(p=>p.id==="brx-100").priceKurus/100;
  const qtyInput = orderRoot.querySelector("#order-qty");
  const decBtn = orderRoot.querySelector("#order-dec");
  const incBtn = orderRoot.querySelector("#order-inc");
  const nameInput = orderRoot.querySelector("#order-name");
  const cityInput = orderRoot.querySelector("#order-city");
  const noteInput = orderRoot.querySelector("#order-note");
  const totalOut = orderRoot.querySelector("#order-total");
  const previewOut = orderRoot.querySelector("#order-preview");
  const mailLink = orderRoot.querySelector("#order-mailto");
  const copyOrderBtn = orderRoot.querySelector("#order-copy");

  const fmt = amount =>
    new Intl.NumberFormat(isEn ? "en-GB" : "tr-TR", {
      style: "currency",
      currency: "TRY",
      maximumFractionDigits: 0,
    }).format(amount);

  const params = new URLSearchParams(location.search);
  qtyInput.value=params.get("qty")??String(savedQuantity()||1);
  const bulk=document.createElement("a"), error=document.createElement("div");
  error.id="quantityHelp";error.setAttribute("role","alert");error.className="qty-error";
  qtyInput.setAttribute("aria-describedby",error.id);
  bulk.className="bulk";bulk.textContent=isEn?"Request a volume quote →":"Toplu teklif iste →";
  qtyInput.closest(".order-qty-row").after(error,bulk);
  const updateOrder = () => {
    const raw=qtyInput.value,qty=Number(raw);
    const valid=/^[0-9]+$/.test(raw)&&qty>=1&&qty<=99;
    const big=Number.isSafeInteger(qty)&&qty>99;
    bulk.href="mailto:info@bozkurtrobotik.com?subject="+encodeURIComponent("BRX-100 · "+(isEn?"Volume quote":"Toplu teklif")+(big?" · "+qty:""));
    qtyInput.setAttribute("aria-invalid",String(!valid));
    error.textContent=valid?"":(isEn?"Enter 1–99 whole units. For 100+ use the volume quote link.":"1–99 arasında tam sayı girin. 100 ve üzeri için toplu teklif bağlantısını kullanın.");
    copyOrderBtn.disabled=!valid;mailLink.setAttribute("aria-disabled",String(!valid));
    decBtn.disabled=!valid||qty<=1;incBtn.disabled=!valid||qty>=99;
    if(!valid){totalOut.textContent="—";previewOut.textContent=error.textContent;mailLink.removeAttribute("href");return}
    const total = qty * UNIT_PRICE;
    if (totalOut) totalOut.textContent = fmt(total);

    const customerName = nameInput?.value.trim() || "";
    const city = cityInput?.value.trim() || "";
    const note = noteInput?.value.trim() || "";

    const lines = isEn
      ? [
          "Hello Bozkurt Robotik,",
          "",
          `Product: BRX-100 (9-Axis IMU)`,
          `Quantity: ${qty} pcs`,
          `Estimated total: ${fmt(total)}`,
          customerName ? `Name / Organization: ${customerName}` : null,
          city ? `City: ${city}` : null,
          note ? `Notes: ${note}` : null,
          "",
          "Could you share availability and delivery details?",
        ].filter(x => x !== null)
      : [
          "Merhaba Bozkurt Robotik,",
          "",
          `Ürün: BRX-100 (9 Eksenli IMU)`,
          `Adet: ${qty}`,
          `Tahmini tutar: ${fmt(total)}`,
          customerName ? `Ad Soyad / Kurum: ${customerName}` : null,
          city ? `Şehir: ${city}` : null,
          note ? `Not: ${note}` : null,
          "",
          "Sipariş, stok ve teslimat bilgisi paylaşabilir misiniz?",
        ].filter(x => x !== null);

    const message = lines.join("\n");
    if (previewOut) previewOut.textContent = message;

    const subject = isEn
      ? `BRX-100 Order Inquiry (${qty} pcs)`
      : `BRX-100 Sipariş Talebi (${qty} adet)`;
    if (mailLink) {
      mailLink.href =
        "mailto:info@bozkurtrobotik.com?subject=" +
        encodeURIComponent(subject) +
        "&body=" +
        encodeURIComponent(message);
    }
  };

  decBtn?.addEventListener("click", () => {
    qtyInput.value = String(Number(qtyInput.value) - 1);
    updateOrder();
  });
  incBtn?.addEventListener("click", () => {
    qtyInput.value = String(Number(qtyInput.value) + 1);
    updateOrder();
  });
  [qtyInput, nameInput, cityInput, noteInput].forEach(el =>
    el?.addEventListener("input", updateOrder)
  );
  copyOrderBtn?.addEventListener("click", async () => {
    const text = previewOut?.textContent || "";
    try {
      await navigator.clipboard.writeText(text);
      copyOrderBtn.textContent = t("Sipariş metni kopyalandı ✓", "Order summary copied ✓");
      copyOrderBtn.classList.add("copied");
      setTimeout(() => {
        copyOrderBtn.textContent = t("Sipariş metnini kopyala", "Copy order summary");
        copyOrderBtn.classList.remove("copied");
      }, 2200);
    } catch {
      copyOrderBtn.textContent = t("Metni seçip kopyalayın", "Select & copy text");
    }
  });
  updateOrder();
}


/* ==========================================================================
   V2 VIBRANCY: SCROLL BAR, AURORA/PCB TRACES, 3D TILT, LIVE 9-DOF HUD, SYNTAX
   ========================================================================== */

// A. Top Scroll-Progress Gradient Bar
{
  const bar = document.createElement("div");
  bar.className = "br-scroll-progress";
  bar.setAttribute("aria-hidden", "true");
  document.body.prepend(bar);
  const updateBar = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    bar.style.transform = `scaleX(${ratio})`;
  };
  updateBar();
  window.addEventListener("scroll", updateBar, { passive: true });
}

// B. Dynamic Atmospheric Aurora Orbs + Animated SVG PCB Traces in Hero & Page Bands
{
  const pcbSvgMarkup = `
    <div class="br-aurora-layer" aria-hidden="true">
      <div class="br-aurora-orb orb-cyan"></div>
      <div class="br-aurora-orb orb-crimson"></div>
      <div class="br-aurora-orb orb-indigo"></div>
      <svg class="br-pcb-svg" viewBox="0 0 1440 520" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="pcb-grad-cyan" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#0ea5e9" stop-opacity="0"/>
            <stop offset="50%" stop-color="#38bdf8" stop-opacity="1"/>
            <stop offset="100%" stop-color="#7dd3fc" stop-opacity="0"/>
          </linearGradient>
          <linearGradient id="pcb-grad-red" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#e11d48" stop-opacity="0"/>
            <stop offset="50%" stop-color="#fb7185" stop-opacity="1"/>
            <stop offset="100%" stop-color="#fda4af" stop-opacity="0"/>
          </linearGradient>
          <linearGradient id="pcb-grad-emerald" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#10b981" stop-opacity="0"/>
            <stop offset="50%" stop-color="#34d399" stop-opacity="1"/>
            <stop offset="100%" stop-color="#6ee7b7" stop-opacity="0"/>
          </linearGradient>
        </defs>
        <path class="br-pcb-base" d="M-20 96 H220 L264 140 H540 L584 96 H980 L1030 146 H1460"/>
        <path class="br-pcb-pulse" d="M-20 96 H220 L264 140 H540 L584 96 H980 L1030 146 H1460"/>
        <path class="br-pcb-base" d="M-20 390 H310 L356 344 H710 L754 388 H1140 L1186 342 H1460"/>
        <path class="br-pcb-pulse pulse-2" d="M-20 390 H310 L356 344 H710 L754 388 H1140 L1186 342 H1460"/>
        <path class="br-pcb-base" d="M120 520 V310 L166 264 H440 L486 218 H880 L926 264 H1340"/>
        <path class="br-pcb-pulse pulse-3" d="M120 520 V310 L166 264 H440 L486 218 H880 L926 264 H1340"/>
        <g fill="#38bdf8" opacity="0.45">
          <circle cx="264" cy="140" r="3.5"/><circle cx="584" cy="96" r="3.5"/><circle cx="1030" cy="146" r="3.5"/>
          <circle cx="356" cy="344" r="3.5"/><circle cx="754" cy="388" r="3.5"/><circle cx="1186" cy="342" r="3.5"/>
        </g>
      </svg>
    </div>`;
  for (const host of document.querySelectorAll(".precision-hero, .page-band")) {
    if (!host.querySelector(".br-aurora-layer")) {
      host.insertAdjacentHTML("afterbegin", pcbSvgMarkup);
    }
  }
}

// C. Interactive 3D Perspective Tilt + Specular Glare on Featured Cards & Hardware Stages
if (!prefersReduced && window.matchMedia("(pointer: fine)").matches) {
  const tiltTargets = document.querySelectorAll(
    ".precision-stage, .brx-art, .catalog-card-featured, .catalog-card-upcoming, .direct-order-card"
  );
  for (const el of tiltTargets) {
    el.setAttribute("data-tilt", "");
    el.addEventListener("pointermove", e => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      const y = (e.clientY - r.top) / r.height;
      const rotY = (x - 0.5) * 7;
      const rotX = (0.5 - y) * 6;
      el.style.setProperty("--mx", `${Math.round(x * 100)}%`);
      el.style.setProperty("--my", `${Math.round(y * 100)}%`);
      el.style.transform = `perspective(1000px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translateY(-2px)`;
    });
    el.addEventListener("pointerleave", () => {
      el.style.transform = "";
    });
  }
}

// D. Live Animated 9-DoF Telemetry Waveform & Orientation HUD (Home Quick-Start + BRX-100 Page)
{
  const mountHud = (container, beforeNode) => {
    if (!container || container.querySelector(".br-telemetry-hud")) return;
    const hud = document.createElement("div");
    hud.className = "br-telemetry-hud";
    hud.setAttribute("aria-label", t("Canlı 9 eksenli yönelim telemetri önizlemesi", "Live 9-axis orientation telemetry preview"));
    hud.innerHTML = `
      <div class="hud-header">
        <span class="hud-title"><span class="live-dot cyan" aria-hidden="true"></span>BRX-100 · AHRS 9-DOF · 1000 Hz</span>
        <div class="hud-readouts">
          <span class="hud-readout r-roll"><i></i>Roll <strong data-hud="roll">+0.0°</strong></span>
          <span class="hud-readout r-pitch"><i></i>Pitch <strong data-hud="pitch">+0.0°</strong></span>
          <span class="hud-readout r-yaw"><i></i>Yaw <strong data-hud="yaw">180.0°</strong></span>
        </div>
      </div>
      <canvas class="hud-canvas" width="520" height="82"></canvas>`;
    if (beforeNode) container.insertBefore(hud, beforeNode);
    else container.appendChild(hud);

    const canvas = hud.querySelector("canvas");
    const ctx = canvas.getContext("2d");
    const rollEl = hud.querySelector('[data-hud="roll"]');
    const pitchEl = hud.querySelector('[data-hud="pitch"]');
    const yawEl = hud.querySelector('[data-hud="yaw"]');
    let phase = 1.4;

    const drawFrame = () => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      // Subtle oscilloscope grid
      ctx.strokeStyle = "rgba(125, 211, 252, 0.08)";
      ctx.lineWidth = 1;
      for (let gx = 40; gx < w; gx += 52) {
        ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, h); ctx.stroke();
      }
      ctx.beginPath(); ctx.moveTo(0, h / 2); ctx.lineTo(w, h / 2); ctx.stroke();

      const drawWave = (color, amp, freq, shift, offset) => {
        ctx.beginPath();
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        for (let x = 0; x <= w; x += 4) {
          const tVal = (x / w) * Math.PI * 4 * freq + phase + shift;
          const y = h / 2 + Math.sin(tVal) * amp + Math.cos(tVal * 0.45) * (amp * 0.32) + offset;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      };

      drawWave("#fb7185", 16, 1.0, 0, -4);
      drawWave("#38bdf8", 13, 1.35, 1.8, 3);
      drawWave("#34d399", 18, 0.72, 3.1, 0);

      const rollVal = Math.sin(phase) * 14.2 + Math.cos(phase * 0.5) * 3.1;
      const pitchVal = Math.sin(phase * 1.3 + 1.8) * 9.6;
      const yawVal = (180 + Math.sin(phase * 0.65 + 3.1) * 28.4 + 360) % 360;
      rollEl.textContent = (rollVal >= 0 ? "+" : "") + rollVal.toFixed(1) + "°";
      pitchEl.textContent = (pitchVal >= 0 ? "+" : "") + pitchVal.toFixed(1) + "°";
      yawEl.textContent = yawVal.toFixed(1) + "°";
    };

    drawFrame();
    if (!prefersReduced) {
      let rafId;
      const tick = () => {
        phase += 0.028;
        drawFrame();
        rafId = requestAnimationFrame(tick);
      };
      // Only animate while visible in viewport to stay ultra-lightweight
      if ("IntersectionObserver" in window) {
        const io = new IntersectionObserver(entries => {
          if (entries[0].isIntersecting) {
            if (!rafId) rafId = requestAnimationFrame(tick);
          } else if (rafId) {
            cancelAnimationFrame(rafId);
            rafId = null;
          }
        }, { threshold: 0.05 });
        io.observe(hud);
      } else {
        rafId = requestAnimationFrame(tick);
      }
    }
  };

  // Mount on Home quickstart left column (above buttons)
  const homeQsLeft = document.querySelector(".home-quickstart-grid > div:first-child");
  if (homeQsLeft) {
    mountHud(homeQsLeft, homeQsLeft.lastElementChild);
  }
  // Mount on BRX-100 product page right above the Quick-Start code tabs
  const brxPinout = document.querySelector("[data-pinout-explorer]");
  if (brxPinout && brxPinout.parentElement) {
    mountHud(brxPinout.parentElement, brxPinout.nextElementSibling);
  }
}

// E. Safe C++ Syntax Highlighting in Code Tabs
{
  const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const highlightCpp = src => {
    const tokenRe = /\/\/.*$|"[^"]*"|^\s*#\w+|\b(?:BRX100(?:AHRS|Stability|SPI)?|CubeI2C|Sample9|Sample6|MeasurementMode|Serial|SPI)\b|\b(?:void|bool|float|auto|const|if|return)\b|\b\d+(?:\.\d+)?\b/gm;
    return src.split("\n").map(line => {
      let out = "", last = 0;
      for (const m of line.matchAll(tokenRe)) {
        out += esc(line.slice(last, m.index));
        const tok = m[0];
        let cls = "tok-num";
        if (tok.startsWith("//")) cls = "tok-com";
        else if (tok.startsWith('"')) cls = "tok-str";
        else if (tok.trimStart().startsWith("#")) cls = "tok-pre";
        else if (/^(void|bool|float|auto|const|if|return)$/.test(tok)) cls = "tok-kw";
        else if (/^[A-Za-z]/.test(tok)) cls = "tok-typ";
        out += `<span class="${cls}">${esc(tok)}</span>`;
        last = m.index + tok.length;
      }
      return out + esc(line.slice(last));
    }).join("\n");
  };

  for (const codeEl of document.querySelectorAll(".br-code-tabs code")) {
    if (!codeEl.dataset.highlighted) {
      codeEl.innerHTML = highlightCpp(codeEl.textContent || "");
      codeEl.dataset.highlighted = "1";
    }
  }
}
