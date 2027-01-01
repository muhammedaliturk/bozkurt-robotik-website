const form = document.querySelector("[data-distributor-form]");
if (form) {
  const language = document.documentElement.lang === "en" ? "en" : "tr";
  const t = (tr, en) => (language === "en" ? en : tr);
  const status = form.querySelector("[data-form-status]");
  const endpoint = form.getAttribute("data-endpoint");

  const required = [
    ["company", t("Firma unvanını yazın.", "Enter the company name.")],
    ["taxOffice", t("Vergi dairesini yazın.", "Enter the tax office.")],
    ["taxNumber", t("Vergi numarasını yazın.", "Enter the tax number.")],
    ["contactName", t("Yetkili adı ve görevini yazın.", "Enter the contact name and role.")],
    ["email", t("Geçerli bir e-posta yazın.", "Enter a valid email address.")],
    ["phone", t("Telefon numarasını yazın.", "Enter a phone number.")],
    ["city", t("Şehri yazın.", "Enter the city.")],
    ["kvkk", t("KVKK aydınlatma metnini onaylayın.", "Confirm the privacy notice.")],
  ];

  function field(name) {
    return form.elements.namedItem(name);
  }

  function setError(name, message) {
    const input = field(name);
    const box = form.querySelector('[data-error-for="' + name + '"]');
    if (input && "setAttribute" in input) input.setAttribute("aria-invalid", message ? "true" : "false");
    if (box) box.textContent = message || "";
  }

  function validate() {
    let first = null;
    for (const [name, message] of required) {
      const input = field(name);
      let ok = true;
      if (!input) continue;
      if (input.type === "checkbox") ok = input.checked;
      else ok = Boolean(String(input.value || "").trim());
      if (name === "email" && ok) ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim());
      setError(name, ok ? "" : message);
      if (!ok && !first) first = input;
    }
    return first;
  }

  function collect() {
    const data = new FormData(form);
    const channels = data.getAll("channel");
    const products = data.getAll("product");
    return {
      company: String(data.get("company") || "").trim(),
      taxOffice: String(data.get("taxOffice") || "").trim(),
      taxNumber: String(data.get("taxNumber") || "").trim(),
      contactName: String(data.get("contactName") || "").trim(),
      email: String(data.get("email") || "").trim(),
      phone: String(data.get("phone") || "").trim(),
      city: String(data.get("city") || "").trim(),
      country: String(data.get("country") || "").trim(),
      website: String(data.get("website") || "").trim(),
      channel: channels.join(", "),
      sector: String(data.get("sector") || "").trim(),
      product: products.join(", "),
      volume: String(data.get("volume") || "").trim(),
      brands: String(data.get("brands") || "").trim(),
      message: String(data.get("message") || "").trim(),
      trap: String(data.get("company_website") || "").trim(),
    };
  }

  function mailto(values) {
    const subject = t("Distribütörlük Başvurusu", "Distributor application");
    const lines = language === "en"
      ? [
          "Distributor application",
          "",
          "Company: " + values.company,
          "Tax office: " + values.taxOffice,
          "Tax number: " + values.taxNumber,
          "Contact: " + values.contactName,
          "Email: " + values.email,
          "Phone: " + values.phone,
          "City: " + values.city,
          "Country: " + values.country,
          "Website: " + values.website,
          "Sales channel: " + values.channel,
          "Sector: " + values.sector,
          "Products: " + values.product,
          "Estimated monthly volume: " + values.volume,
          "Other brands: " + values.brands,
          "",
          values.message,
        ]
      : [
          "Distribütörlük başvurusu",
          "",
          "Firma unvanı: " + values.company,
          "Vergi dairesi: " + values.taxOffice,
          "Vergi numarası: " + values.taxNumber,
          "Yetkili: " + values.contactName,
          "E-posta: " + values.email,
          "Telefon: " + values.phone,
          "Şehir: " + values.city,
          "Ülke: " + values.country,
          "Web sitesi: " + values.website,
          "Satış kanalı: " + values.channel,
          "Faaliyet alanı: " + values.sector,
          "Ürünler: " + values.product,
          "Tahmini aylık alım: " + values.volume,
          "Diğer markalar: " + values.brands,
          "",
          values.message,
        ];
    return "mailto:info@bozkurtrobotik.com?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(lines.join("\n"));
  }

  form.addEventListener("submit", async event => {
    event.preventDefault();
    const first = validate();
    if (first) {
      status.textContent = t("Lütfen zorunlu alanları doldurun.", "Please complete the required fields.");
      first.focus();
      return;
    }
    const values = collect();
    if (values.trap) {
      status.textContent = t("Başvurunuz alındı.", "Your application was received.");
      return;
    }
    if (endpoint) {
      try {
        const response = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(values),
        });
        if (!response.ok) throw new Error("submit-failed");
        location.href = language === "en" ? "/en/distributor?sent=1" : "/distributor?sent=1";
        return;
      } catch {
        status.textContent = t(
          "Form gönderilemedi. Başvurunuzu e-posta ile iletebilirsiniz.",
          "The form could not be sent. You can submit the application by email."
        );
      }
    }
    status.textContent = t(
      "E-posta uygulamanız açılıyor. Gönderimi oradan tamamlayın.",
      "Your email app is opening. Complete sending from there."
    );
    location.href = mailto(values);
  });

  if (new URLSearchParams(location.search).get("sent") === "1") {
    status.textContent = t("Başvurunuz alındı. En kısa sürede dönüş yapacağız.", "Your application was received. We will get back to you shortly.");
  }
}
