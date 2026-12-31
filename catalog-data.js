export const products = [
  {
    id: "brx-100", family: "imu", axes: 9, priceKurus: 45000,
    name: { tr: "BRX-100", en: "BRX-100" },
    description: { tr: "İvme, açısal hız ve manyetik alan ölçümü için 9 eksenli IMU.", en: "9-axis IMU for acceleration, angular velocity and magnetic field measurements." },
    image: "/assets/brx-100-angle-live.webp", path: "brx-100",
    terms: "Arduino STM32Cube STM32 ESP32 Teensy 9 eksen 9 axis IMU LSM6DSOXTR MMC5603NJ I2C I²C SPI 3.3 5 VIN",
  },
  {
    id: "dc-controller", family: "dc",
    name: { tr: "BRM-100 · Akıllı Motor Kontrolcü", en: "BRM-100 · Smart Motor Controller" },
    description: { tr: "Motor karakterizasyonu, konum, hız ve akım kontrolü.", en: "Motor characterization, position, speed and current control." },
    image: "/assets/motor-controller-studio.webp", path: "#technology",
    terms: "BRM100 DC kontrolcüleri controllers encoder enkoder PID PI",
  },
  {
    id: "advanced-imu", family: "imu", axes: 9,
    name: { tr: "Gelişmiş IMU", en: "Advanced IMU" },
    description: { tr: "Hareket kestirimi ve robotik araştırmaları için geliştirilen sensör platformu.", en: "Sensor platform in development for motion estimation and robotics research." },
    path: "#products", terms: "ICM-42688 MMC5983MA IMU",
  },
  {
    id: "brv-100", family: "power",
    name: { tr: "BRV-100 · Voltaj Regülatörü", en: "BRV-100 · Voltage Regulator" },
    description: { tr: "12 V ve 24 V sistemler için 5 V çıkış · 3 A", en: "5 V output for 12 V and 24 V systems · 3 A" },
    image: "/assets/brv-100.png", path: "catalog?family=power",
    terms: "BRV100 regülatör gerilim güç modülü power 12V 24V 5V 3A",
  },
];
export const families = {
  power: { tr: "Voltaj regülatörleri", en: "Voltage regulators" },
  imu: { tr: "IMU ve hareket sensörleri", en: "IMUs and motion sensors" },
  dc: { tr: "BRM-100 · DC motor kontrolcüleri", en: "BRM-100 · DC motor controllers" },
};
export const language = document.documentElement.lang === "en" ? "en" : "tr";
export const tr = (turkish, english) => language === "en" ? english : turkish;
export const local = path => (language === "en" ? "/en/" : "/") + path;
export const money = kurus => new Intl.NumberFormat(tr("tr-TR", "en-GB"), {
  style: "currency", currency: "TRY", maximumFractionDigits: kurus % 100 ? 2 : 0,
}).format(kurus / 100);

const cartKey = "brx-cart-count";
export const readCount = () => {
  try {
    const count = Number(localStorage.getItem(cartKey));
    return Number.isInteger(count) && count >= 0 && count <= 99 ? count : 0;
  } catch { return 0; }
};
export function saveCount(count) {
  try { localStorage.setItem(cartKey, String(count)); } catch { return false; }
  window.dispatchEvent(new Event("brx-cart-change"));
  return true;
}

export function orderEnquiry(count) {
  const subject = tr("BRX-100 sipariş talebi", "BRX-100 order enquiry");
  const body = tr(
    "Merhaba, " + count + " adet BRX-100 için fiyat ve teslimat bilgisi alabilir miyim?",
    "Hello, could you send me pricing and delivery details for " + count + " × BRX-100?"
  );
  return "mailto:info@bozkurtrobotik.com?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
}
