/* Bozkurt Robotik v2. No libraries, no network requests, no tracking. */
(() => {
  "use strict";
  const moved = { "#technology": "teknoloji", "#software": "yazilim", "#motor-control": "" };
  const target = moved[location.hash];
  if (target !== undefined) {
    const en = document.documentElement.lang === "en";
    const anchor = en ? { teknoloji: "technology", yazilim: "software" }[target] ?? "" : target;
    location.replace((en ? "/en/brm-100" : "/brm-100") + (anchor ? "#" + anchor : ""));
    return;
  }
  const TEXT = {
    tr: {
      modes: ["Konum", "Hız", "Akım"],
      modeValues: ["45°", "1200 dev/dk", "Iₕₑdₑf"],
      tabs: ["Tanılama", "Kontrol tasarımı", "Telemetri"],
      tabTitles: [
        "Motor davranışını karakterize edin.",
        "Uygulamaya uygun kontrolü oluşturun.",
        "Tepkiyi ve durumu birlikte izleyin.",
      ],
      tabNotes: [
        "Kontrollü test, modelleme ve parametre kestirimi için hedeflenen iş akışı.",
        "Konum, hız ve akım kontrolü için geliştirilen mimariler.",
        "Telemetri görünümü, örnek sinyal üzerinden tepkiyi ve durum bilgisini birlikte gösterir.",
      ],
      chartLabels: ["Örnek uyarım", "Hedef / tepki", "Örnek sinyal"],
      motion: "Animasyonları durdur",
      resume: "Animasyonları oynat",
      openMenu: "Menüyü aç",
      closeMenu: "Menüyü kapat",
      copy: "Adresi kopyala",
      copied: "Adres kopyalandı",
      copyError: "Adresi seçip kopyalayın",
      productNames: [
        "BRM-100 · Akıllı Motor Kontrolcü",
        "BRX-100 · 9 eksenli IMU",
        "BRX-500 · Gelişmiş IMU",
      ],
      productStates: [
        "Prototip / doğrulama",
        "Stokta",
        "Ar-Ge aşamasında",
      ],
      productDescriptions: [
        "BRM-100, enkoderli fırçalı DC motorlar için karakterizasyon, kontrolcü tasarımı ve konum, hız, akım kontrolünü birleştirmeyi hedefleyen platform.",
        "Genel robotik, gömülü sistem ve araştırma uygulamaları için ivmeölçer, jiroskop ve manyetometreyi bir araya getiren modül.",
        "Robotik ve hareket kestirimi araştırmalarına yönelik, ayrı bir performans seviyesinde geliştirilen ikinci IMU ailesi.",
      ],
      modalStatus: "Geliştirme durumu",
      modalArchitecture: "Ürün yaklaşımı",
      modalInquiry: "Bu ürün hakkında yazın",
      subject: "Bozkurt Robotik — Ürün ve iş birliği talebi",
      algoValues: [
        "Konum · Hız · Akım",
        "PI / PD / PID · LQR / LQI · MRAC",
        "Bozucu gözlemcisi · Genişletilmiş durum gözlemcisi",
      ],
      algoNote: "Bu mimariler geliştirme ve doğrulama kapsamındadır.",
      sensorAxes: "İvme / Açısal hız / Manyetik alan",
      motorModes: "Konum / Hız / Akım",
      architecture: "Sensör mimarisi",
    },
    en: {
      modes: ["Position", "Velocity", "Current"],
      modeValues: ["45°", "1200 rpm", "Iₜₐᵣɡₑₜ"],
      tabs: ["Identification", "Control design", "Telemetry"],
      tabTitles: [
        "Characterize motor behavior.",
        "Create application-oriented control.",
        "Monitor response and status together.",
      ],
      tabNotes: [
        "A target workflow for controlled testing, modeling and parameter estimation.",
        "Architectures under development for position, velocity and current control.",
        "The telemetry view shows response and status together using a sample signal.",
      ],
      chartLabels: ["Sample excitation", "Target / response", "Sample signal"],
      motion: "Pause animations",
      resume: "Play animations",
      openMenu: "Open menu",
      closeMenu: "Close menu",
      copy: "Copy address",
      copied: "Address copied",
      copyError: "Select and copy the address",
      productNames: [
        "BRM-100 · Smart Motor Controller",
        "BRX-100 · 9-axis IMU",
        "BRX-500 · Advanced IMU",
      ],
      productStates: [
        "Prototype / validation",
        "In stock",
        "Research & development",
      ],
      productDescriptions: [
        "BRM-100 is a platform under development to combine characterization, controller design and position, velocity and current control for brushed DC motors with encoders.",
        "An accelerometer, gyroscope and magnetometer in one module for general robotics, embedded systems and research applications.",
        "A second IMU family being developed at a higher performance tier for robotics and motion estimation research.",
      ],
      modalStatus: "Development status",
      modalArchitecture: "Product approach",
      modalInquiry: "Ask about this product",
      subject: "Bozkurt Robotik — Product and partnership inquiry",
      algoValues: [
        "Position · Velocity · Current",
        "PI / PD / PID · LQR / LQI · MRAC",
        "Disturbance observer · Extended state observer",
      ],
      algoNote: "These architectures are in development and validation.",
      sensorAxes: "Acceleration / Angular velocity / Magnetic field",
      motorModes: "Position / Velocity / Current",
      architecture: "Sensor architecture",
    },
  };
  const language = document.documentElement.lang === "en" ? "en" : "tr";
  const t = TEXT[language];
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const storage = {
    get(key) {
      try {
        return localStorage.getItem(key);
      } catch {
        return null;
      }
    },
    set(key, value) {
      try {
        localStorage.setItem(key, value);
      } catch {}
    },
  };
  let preference = storage.get("br-motion-v2");
  let paused = preference ? preference === "paused" : motionQuery.matches;
  let requestSceneRender = () => {};

  // The locale is part of the URL, so every page is readable without JavaScript.
  $$(".lang-link").forEach((link) => {
    link.addEventListener("click", () => {
      const hash = window.location.hash;
      if (hash) link.href = link.href.split("#")[0] + hash;
    });
  });
  $$("[data-year]").forEach((el) => {
    el.textContent = String(new Date().getFullYear());
  });

  // Manual pause also works when the system has not requested reduced motion.
  function applyMotion() {
    document.body.classList.toggle("motion-paused", paused);
    document.documentElement.style.scrollBehavior = paused ? "auto" : "";
    const button = $(".motion-button");
    if (button) {
      const label = paused ? t.resume : t.motion;
      button.setAttribute("aria-label", label);
      button.setAttribute("title", label);
      button.setAttribute("aria-pressed", String(paused));
      $(".sr-only", button).textContent = label;
      $("svg", button).innerHTML = paused
        ? '<path d="m8 5 11 7-11 7Z"/>'
        : '<path d="M8 5v14M16 5v14"/>';
    }
    requestSceneRender();
  }
  $(".motion-button")?.addEventListener("click", () => {
    paused = !paused;
    preference = paused ? "paused" : "running";
    storage.set("br-motion-v2", preference);
    applyMotion();
  });
  motionQuery.addEventListener?.("change", () => {
    if (!preference) {
      paused = motionQuery.matches;
      applyMotion();
    }
  });
  applyMotion();

  // V3.3 — Shared standard-IMU product render and pointer tilt.
  // Turkish HTML includes this markup statically; the English page receives
  // the same art here without modifying the rest of its product copy.
  function initializeImuVisual() {
    const art = $(".product-1 .product-art");
    if (!art) return;
    art.classList.add("product-art-render");
    if (!$(".imu-visual", art)) {
      const prefix = language === "en" ? "../" : "";
      const image = document.createElement("div");
      image.className = "imu-visual";
      image.setAttribute("role", "img");
      image.setAttribute(
        "aria-label",
        language === "en"
          ? "BRX-100 product photograph"
          : "BRX-100 ürün fotoğrafı",
      );
      image.innerHTML = `
        <span class="imu-glow" aria-hidden="true"></span>
        <span class="imu-orbit imu-orbit-1" aria-hidden="true"></span>
        <span class="imu-orbit imu-orbit-2" aria-hidden="true"></span>
        <span class="imu-shadow" aria-hidden="true"></span>
        <span class="imu-tilt"><span class="imu-float"><picture>
          <source srcset="${prefix}assets/brx-100-angle-clean.png" type="image/png">
          <img class="imu-board" src="${prefix}assets/brx-100-angle-live.webp" alt="" width="900" height="600" loading="lazy" decoding="async">
        </picture></span></span>
        <span class="imu-spark imu-spark-1" aria-hidden="true"></span>
        <span class="imu-spark imu-spark-2" aria-hidden="true"></span>`;
      art.replaceChildren(image);
      const caption = document.createElement("span");
      caption.className = "art-caption";
      caption.textContent =
        language === "en"
          ? "BRX-100 product photograph"
          : "BRX-100 ürün fotoğrafı";
      art.appendChild(caption);
    }
    const stage = $(".imu-visual", art);
    if (
      !stage ||
      !window.matchMedia("(hover:hover) and (pointer:fine)").matches
    )
      return;
    const reset = () => {
      stage.style.setProperty("--imu-rx", "0deg");
      stage.style.setProperty("--imu-ry", "0deg");
    };
    stage.addEventListener(
      "pointermove",
      (e) => {
        if (paused || e.pointerType !== "mouse") return;
        const rect = stage.getBoundingClientRect();
        const dx = (e.clientX - rect.left) / rect.width - 0.5;
        const dy = (e.clientY - rect.top) / rect.height - 0.5;
        stage.style.setProperty(
          "--imu-rx",
          `${Math.max(-5, Math.min(5, -dy * 10)).toFixed(2)}deg`,
        );
        stage.style.setProperty(
          "--imu-ry",
          `${Math.max(-8, Math.min(8, dx * 16)).toFixed(2)}deg`,
        );
      },
      { passive: true },
    );
    stage.addEventListener("pointerleave", reset, { passive: true });
    $(".motion-button")?.addEventListener("click", reset);
  }
  initializeImuVisual();

  // V3.5 — Motor PCB render is part of HTML (also works without JavaScript).
  // JavaScript is only needed for the optional, subtle mouse-angle response.
  function initializeMotorVisual() {
    const visual = $(".product-0 .motor-product-visual");
    if (!visual) return;
    if (!window.matchMedia("(hover:hover) and (pointer:fine)").matches) return;
    const reset = () => {
      visual.style.setProperty("--motor-tilt-x", "0deg");
      visual.style.setProperty("--motor-tilt-y", "0deg");
    };
    visual.addEventListener(
      "pointermove",
      (event) => {
        if (paused || event.pointerType !== "mouse") return;
        const bounds = visual.getBoundingClientRect();
        const x = (event.clientX - bounds.left) / bounds.width - 0.5;
        const y = (event.clientY - bounds.top) / bounds.height - 0.5;
        visual.style.setProperty(
          "--motor-tilt-x",
          `${Math.max(-4, Math.min(4, -y * 8)).toFixed(2)}deg`,
        );
        visual.style.setProperty(
          "--motor-tilt-y",
          `${Math.max(-7, Math.min(7, x * 14)).toFixed(2)}deg`,
        );
      },
      { passive: true },
    );
    visual.addEventListener("pointerleave", reset, { passive: true });
    $(".motion-button")?.addEventListener("click", reset);
  }
  initializeMotorVisual();

  // Mobile navigation. Menu, Escape and all anchor links use the same close path.
  const menuButton = $(".menu-toggle");
  const menu = $("#mobile-nav");
  function setMenu(open, returnFocus = false) {
    if (!menuButton || !menu) return;
    menu.hidden = !open;
    menuButton.setAttribute("aria-expanded", String(open));
    menuButton.setAttribute("aria-label", open ? t.closeMenu : t.openMenu);
    if (returnFocus) menuButton.focus();
  }
  menuButton?.addEventListener("click", () => setMenu(menu.hidden));
  $$("#mobile-nav a").forEach((a) =>
    a.addEventListener("click", () => setMenu(false)),
  );
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && menu && !menu.hidden) setMenu(false, true);
  });
  document.addEventListener("pointerdown", (event) => {
    if (menu && !menu.hidden && !event.target.closest(".site-header"))
      setMenu(false);
  });
  document.addEventListener("focusin", (event) => {
    if (menu && !menu.hidden && !event.target.closest(".site-header"))
      setMenu(false);
  });
  window.addEventListener(
    "resize",
    () => {
      if (window.innerWidth > 960) setMenu(false);
    },
    { passive: true },
  );

  // Progressive enhancement: content is never hidden unless observers exist.
  if ("IntersectionObserver" in window) {
    const reveal = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            reveal.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -20px 0px" },
    );
    $$("[data-reveal]").forEach((el) => reveal.observe(el));
    document.body.classList.add("motion-ready");
  }

  let scrollTick = false;
  function updateScroll() {
    const max = Math.max(
      1,
      document.documentElement.scrollHeight - window.innerHeight,
    );
    $(".reading-progress")?.style.setProperty(
      "transform",
      `scaleX(${Math.min(1, window.scrollY / max)})`,
    );
    document.body.classList.toggle("is-scrolled", window.scrollY > 15);
    const current = [...document.querySelectorAll("main > section[id]")].find(
      (section) => {
        const bounds = section.getBoundingClientRect();
        const header =
          document.querySelector(".site-header")?.offsetHeight || 0;
        return bounds.top <= header + 32 && bounds.bottom > header + 32;
      },
    );
    $$(".desktop-nav a, #mobile-nav a").forEach((link) => {
      if (current && link.getAttribute("href") === "#" + current.id)
        link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
    scrollTick = false;
  }
  window.addEventListener(
    "scroll",
    () => {
      if (!scrollTick) {
        scrollTick = true;
        requestAnimationFrame(updateScroll);
      }
    },
    { passive: true },
  );
  updateScroll();
  window.addEventListener("resize", updateScroll, { passive: true });

  // Desktop UI is explicitly illustrative. These traces are not measurements.
  const traces = [
    [
      "M0 147H95V49H320V128H540V76H700",
      "M0 147H95C105 145 119 62 140 49S173 49 203 49H320C340 49 350 132 383 128H540C565 128 577 71 604 76H700",
    ],
    [
      "M0 155H115V59H700",
      "M0 155H115C142 154 157 45 185 38S230 69 273 60S348 59 396 59H700",
    ],
    [
      "M0 103H700",
      "M0 110C25 109 30 74 57 74S84 123 113 118S147 66 173 76S202 128 232 107S259 66 288 86S322 130 352 100S382 69 410 91S445 122 476 92S510 72 541 96S572 122 603 94S639 77 668 99L700 101",
    ],
  ];
  const tabs = $$("[data-tab]");
  const tabLayout = window.matchMedia("(max-width: 700px)");
  const setTabOrientation = () =>
    $(".studio-tabs")?.setAttribute(
      "aria-orientation",
      tabLayout.matches ? "horizontal" : "vertical",
    );
  setTabOrientation();
  tabLayout.addEventListener("change", setTabOrientation);
  function setTab(index, focus = false) {
    tabs.forEach((tab, i) => {
      tab.setAttribute("aria-selected", String(i === index));
      tab.tabIndex = i === index ? 0 : -1;
    });
    $("#studio-panel")?.setAttribute("aria-labelledby", `tab-${index}`);
    if (focus) tabs[index]?.focus();
    $("#studio-label").textContent = t.tabs[index];
    $("#studio-title").textContent = t.tabTitles[index];
    $("#studio-note").textContent = t.tabNotes[index];
    $("#chart-label").textContent = t.chartLabels[index];
    $("#chart-reference").setAttribute("d", traces[index][0]);
    const signal = $("#chart-signal");
    signal.setAttribute("d", traces[index][1]);
    if (!paused && signal.animate) {
      const length = signal.getTotalLength();
      signal.getAnimations().forEach((a) => a.cancel());
      signal.animate(
        [
          { strokeDasharray: String(length), strokeDashoffset: String(length) },
          { strokeDasharray: String(length), strokeDashoffset: "0" },
        ],
        { duration: 1100, easing: "cubic-bezier(.22,1,.36,1)" },
      );
    }
  }
  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => setTab(index));
    tab.addEventListener("keydown", (e) => {
      let next = index;
      if (e.key === "ArrowRight" || e.key === "ArrowDown")
        next = (index + 1) % tabs.length;
      else if (e.key === "ArrowLeft" || e.key === "ArrowUp")
        next = (index + tabs.length - 1) % tabs.length;
      else if (e.key === "Home") next = 0;
      else if (e.key === "End") next = tabs.length - 1;
      else return;
      e.preventDefault();
      setTab(next, true);
    });
  });

  // Product details use native dialog keyboard support and restore trigger focus.
  const dialog = $(".product-dialog");
  let lastTrigger = null;
  const specific =
    language === "tr"
      ? [
          [
            "<p><b>Motor:</b> Enkoderli fırçalı DC</p><p><b>Kontrol:</b> Konum, hız ve akım</p><p><b>Yapılar:</b> PI / PD / PID, LQR / LQI, MRAC</p><p><b>Kestirim:</b> Bozucu ve genişletilmiş durum gözlemcileri</p>",
            "BRM-100’ün ilk prototipi tamamlandı. Donanım ve kontrol yazılımı geliştiriliyor. Teknik bilgi ve pilot uygulamalar için bize ulaşın.",
          ],
          [
            "<p><b>İvmeölçer + jiroskop:</b> LSM6DSOXTR</p><p><b>Üç eksenli manyetometre:</b> MMC5603NJ</p><p><b>Ürün ailesi:</b> BRX-100</p>",
            "Teknik özellikler ve entegrasyon bilgileri BRX-100 ürün sayfasında yer alır.",
          ],
          [
            "<p><b>İvmeölçer + jiroskop:</b> ICM-42688</p><p><b>Üç eksenli manyetometre:</b> MMC5983MA</p><p><b>Ürün ailesi:</b> BRX-500 · Gelişmiş IMU</p>",
            "Hareket kestirimi ve robotik araştırmalarına yönelik ayrı bir sensör platformudur. Ar-Ge çalışmaları sürüyor.",
          ],
        ]
      : [
          [
            "<p><b>Motor:</b> Brushed DC with encoder</p><p><b>Control:</b> Position, velocity and current</p><p><b>Methods:</b> PI / PD / PID, LQR / LQI, MRAC</p><p><b>Estimation:</b> Disturbance and extended state observers</p>",
            "The first BRM-100 prototype is complete, and hardware and control software development continues. Contact us for technical details and pilot applications.",
          ],
          [
            "<p><b>Accelerometer + gyroscope:</b> LSM6DSOXTR</p><p><b>Three-axis magnetometer:</b> MMC5603NJ</p><p><b>Product family:</b> BRX-100</p>",
            "See the BRX-100 product page for specifications and integration resources.",
          ],
          [
            "<p><b>Accelerometer + gyroscope:</b> ICM-42688</p><p><b>Three-axis magnetometer:</b> MMC5983MA</p><p><b>Product family:</b> BRX-500 · Advanced IMU</p>",
            "A sensor platform under development for motion estimation and robotics research.",
          ],
        ];
  $$("[data-product]").forEach((button) => {
    button.addEventListener("click", (event) => {
      const i = Number(button.dataset.product);
      if (!dialog || !Number.isInteger(i) || !specific[i]) return;
      event.preventDefault();
      lastTrigger = button;
      $("#dialog-label").hidden = true;
      $("#dialog-title").textContent = t.productNames[i];
      $(".dialog-status").textContent =
        t.modalStatus + ": " + t.productStates[i];
      $(".dialog-description").textContent = t.productDescriptions[i];
      $(".dialog-spec").innerHTML = specific[i][0]; // Static, authored local content only.
      $(".dialog-caveat").textContent = specific[i][1];
      const inquiry = $(".dialog-inquiry");
      inquiry.dataset.defaultLabel ??= inquiry.firstChild.textContent;
      inquiry.firstChild.textContent = i === 0
        ? (language === "en" ? "Ask about BRM-100" : "BRM-100 için yazın")
        : i === 2
          ? (language === "en" ? "Ask about BRX-500" : "BRX-500 için bilgi iste")
          : inquiry.dataset.defaultLabel;
      inquiry.href =
        "mailto:info@bozkurtrobotik.com?subject=" +
        encodeURIComponent("Bozkurt Robotik — " + t.productNames[i]);
      document.body.classList.add("dialog-open");
      if (typeof dialog.showModal === "function") dialog.showModal();
      else dialog.setAttribute("open", "");
      $(".dialog-close").focus();
    });
  });
  function closeDialog() {
    if (!dialog) return;
    if (typeof dialog.close === "function") dialog.close();
    else {
      dialog.removeAttribute("open");
      document.body.classList.remove("dialog-open");
      lastTrigger?.focus();
    }
  }
  $(".dialog-close")?.addEventListener("click", closeDialog);
  dialog?.addEventListener("cancel", (event) => {
    event.preventDefault();
    closeDialog();
  });
  dialog?.addEventListener("close", () => {
    document.body.classList.remove("dialog-open");
    lastTrigger?.focus();
  });
  dialog?.addEventListener("click", (e) => {
    if (e.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (
      e.clientX < rect.left ||
      e.clientX > rect.right ||
      e.clientY < rect.top ||
      e.clientY > rect.bottom
    )
      closeDialog();
  });

  // Copying an address is not a message submission. Never report "sent".
  $("[data-copy]")?.addEventListener("click", async () => {
    const feedback = $(".copy-feedback");
    try {
      if (!navigator.clipboard?.writeText)
        throw new Error("Clipboard unavailable");
      await navigator.clipboard.writeText("info@bozkurtrobotik.com");
      feedback.textContent = t.copied;
    } catch {
      const range = document.createRange();
      range.selectNodeContents($(".email-address"));
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      feedback.textContent = t.copyError;
    }
  });

  // The hero is a mathematical motion illustration, not a product model or test.
  // A capped DPR, frame rate, visibility observer and reduced-motion control keep
  // rendering bounded. Only the visible hero uses requestAnimationFrame.
  const canvas = $("#motion-canvas");
  const stage = $(".orbital-stage");
  const scene = $("[data-scene]");
  if (!canvas || !stage || !scene) return;
  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx) return;
  let width = 0,
    height = 0,
    dpr = 1,
    projectionScale = 0;
  let frameId = 0,
    visible = true,
    lastTime = 0,
    animationTime = 0;
  let mode = 0,
    px = 0,
    py = 0,
    targetX = 0,
    targetY = 0;
  const points = [];
  const U = 100,
    V = 20;
  for (let i = 0; i < U; i++) {
    const u = (i / U) * Math.PI * 2;
    for (let j = 0; j < V; j++) {
      const v = (j / V) * Math.PI * 2;
      points.push({ u, v, i, j });
    }
  }
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  function project(x, y, z, rx, ry, rz) {
    const y1 = y * Math.cos(rx) - z * Math.sin(rx),
      z1 = y * Math.sin(rx) + z * Math.cos(rx);
    const x2 = x * Math.cos(ry) + z1 * Math.sin(ry),
      z2 = -x * Math.sin(ry) + z1 * Math.cos(ry);
    const x3 = x2 * Math.cos(rz) - y1 * Math.sin(rz),
      y3 = x2 * Math.sin(rz) + y1 * Math.cos(rz);
    const perspective = 8 / (8 - z2);
    return {
      x: width * 0.5 + x3 * projectionScale * perspective,
      y: height * 0.5 + y3 * projectionScale * perspective,
      z: z2,
      p: perspective,
    };
  }
  function paint(time) {
    if (width < 1 || height < 1) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    const seconds = time * 0.001;
    px += (targetX - px) * 0.075;
    py += (targetY - py) * 0.075;
    const rx = 0.68 + py * 0.12 + Math.sin(seconds * 0.16) * 0.025;
    const ry = -0.34 + px * 0.16;
    const rz = -0.36 + Math.sin(seconds * 0.13) * 0.04;
    const phase = seconds * (mode === 1 ? 0.55 : 0.13);
    const tube = mode === 2 ? 0.55 + Math.sin(seconds * 1.9) * 0.045 : 0.55;

    // Fine orbital guide rings in the same projected coordinate system.
    [3.18, 3.5].forEach((r, k) => {
      ctx.beginPath();
      for (let a = 0; a <= 128; a++) {
        const angle = (a / 128) * Math.PI * 2;
        const p = project(
          r * Math.cos(angle),
          r * Math.sin(angle),
          0,
          rx,
          ry,
          rz,
        );
        if (a === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      }
      ctx.strokeStyle = k ? "rgba(75,105,124,.10)" : "rgba(75,105,124,.19)";
      ctx.lineWidth = 0.7;
      ctx.setLineDash(k ? [1, 7] : []);
      ctx.stroke();
    });
    ctx.setLineDash([]);

    const drawn = points
      .map((p) => {
        const u = p.u + phase;
        const r = 2.19 + tube * Math.cos(p.v);
        const z = tube * Math.sin(p.v);
        const pos = project(r * Math.cos(u), r * Math.sin(u), z, rx, ry, rz);
        const red = p.i > 10 && p.i < 19 && p.j < 11;
        return { ...pos, red, j: p.j };
      })
      .sort((a, b) => a.z - b.z);
    for (const p of drawn) {
      const shade = clamp((p.z + 2.7) / 5.4, 0, 1);
      const alpha = 0.2 + shade * 0.72;
      const radius = (0.48 + shade * 0.8) * p.p * (width / 570);
      ctx.beginPath();
      ctx.arc(p.x, p.y, Math.max(0.4, radius), 0, Math.PI * 2);
      ctx.fillStyle = p.red
        ? `rgba(208,44,31,${alpha})`
        : `rgba(26,58,78,${alpha})`;
      ctx.fill();
    }
    // Longitudinal filaments make the orbital form legible even while paused.
    for (let j = 0; j < 10; j++) {
      const v = (j / 10) * Math.PI * 2,
        r = 2.19 + tube * Math.cos(v),
        z = tube * Math.sin(v);
      ctx.beginPath();
      for (let i = 0; i <= 100; i++) {
        const u = (i / 100) * Math.PI * 2 + phase;
        const p = project(r * Math.cos(u), r * Math.sin(u), z, rx, ry, rz);
        if (i === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      }
      ctx.strokeStyle = "rgba(41,78,101,.10)";
      ctx.lineWidth = 0.65;
      ctx.stroke();
    }
    // A deliberate red arc and three moving markers, not random decoration.
    ctx.beginPath();
    for (let i = 0; i <= 28; i++) {
      const u = phase * 0.6 + 3.45 + (i / 28) * 0.75;
      const p = project(3.18 * Math.cos(u), 3.18 * Math.sin(u), 0, rx, ry, rz);
      if (i === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    }
    ctx.strokeStyle = "#d52b20";
    ctx.lineWidth = 1.6;
    ctx.stroke();
    for (let k = 0; k < 3; k++) {
      const u = phase * 0.42 + (k * Math.PI * 2) / 3 + 0.3;
      const p = project(3.18 * Math.cos(u), 3.18 * Math.sin(u), 0, rx, ry, rz);
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
      ctx.fillStyle = k === 0 ? "#d52b20" : "#7893a3";
      ctx.fill();
      ctx.beginPath();
      ctx.arc(p.x, p.y, 7, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(105,137,155,.20)";
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }
  function loop(now) {
    frameId = 0;
    if (paused || !visible || document.hidden) {
      lastTime = 0;
      return;
    }
    const interval = window.innerWidth < 700 ? 1000 / 30 : 1000 / 45;
    if (!lastTime || now - lastTime >= interval) {
      const delta = lastTime ? Math.min(now - lastTime, 70) : 0;
      animationTime += delta;
      lastTime = now;
      paint(animationTime);
    }
    frameId = requestAnimationFrame(loop);
  }
  function renderState() {
    if (frameId) {
      cancelAnimationFrame(frameId);
      frameId = 0;
    }
    lastTime = 0;
    paint(animationTime);
    if (!paused && visible && !document.hidden)
      frameId = requestAnimationFrame(loop);
  }
  requestSceneRender = renderState;
  function resize() {
    const rect = stage.getBoundingClientRect();
    width = Math.round(rect.width);
    height = Math.round(rect.height);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    // A radius of 3.5 projects to at most 3.90 units with this camera.
    // Keep the guides and markers inside the canvas at every view angle.
    projectionScale = Math.min(
      width * 0.136,
      Math.max(0, Math.min(width, height) - 34) / 7.8,
    );
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    renderState();
  }
  if ("ResizeObserver" in window) new ResizeObserver(resize).observe(stage);
  else window.addEventListener("resize", resize, { passive: true });
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(
      (entries) => {
        visible = entries[0].isIntersecting;
        renderState();
      },
      { rootMargin: "80px" },
    ).observe(stage);
  }
  document.addEventListener("visibilitychange", renderState);
  scene.addEventListener(
    "pointermove",
    (e) => {
      if (paused || e.pointerType !== "mouse") return;
      const rect = stage.getBoundingClientRect();
      targetX = clamp((e.clientX - rect.left) / rect.width - 0.5, -0.5, 0.5);
      targetY = clamp((e.clientY - rect.top) / rect.height - 0.5, -0.5, 0.5);
    },
    { passive: true },
  );
  scene.addEventListener(
    "pointerleave",
    () => {
      targetX = 0;
      targetY = 0;
    },
    { passive: true },
  );
  $$("[data-mode]").forEach((button) => {
    button.addEventListener("click", () => {
      mode = Number(button.dataset.mode);
      $$("[data-mode]").forEach((b) => {
        const active = b === button;
        b.classList.toggle("active", active);
        b.setAttribute("aria-pressed", String(active));
      });
      $("#mode-value").textContent = t.modeValues[mode];
      renderState();
    });
  });
  document.body.classList.add("has-canvas");
  resize();
})();
