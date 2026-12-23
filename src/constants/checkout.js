export const COURIERS = [
  {
    id: "jne",
    name: "JNE REG",
    price: 15000,
    estimate: "2–3 hari",
  },
  {
    id: "jnt",
    name: "J&T Express",
    price: 16000,
    estimate: "2–3 hari",
  },
  {
    id: "sicepat",
    name: "SiCepat BEST",
    price: 25000,
    estimate: "1–2 hari",
  },
  {
    id: "gosend",
    name: "GoSend Instant",
    price: 35000,
    estimate: "1–3 jam",
  },
  {
    id: "pickup",
    name: "Ambil di toko",
    price: 0,
    estimate: "Hari yang sama",
  },
];

export const PAYMENT_METHODS = [
  { id: "bca_va", name: "BCA Virtual Account" },
  { id: "bri_va", name: "BRI Virtual Account" },
  { id: "bni_va", name: "BNI Virtual Account" },
  { id: "mandiri_va", name: "Mandiri Virtual Account" },
  { id: "gopay", name: "GoPay" },
  { id: "ovo", name: "OVO" },
  { id: "dana", name: "DANA" },
  { id: "shopeepay", name: "ShopeePay" },
  { id: "qris", name: "QRIS" },
  { id: "cod", name: "Bayar di Tempat (COD)" },
];

export const PAYMENT_STATUS = {
  pending: "Menunggu Pembayaran",
  paid: "Lunas (Simulasi)",
  cod: "Bayar di Tempat",
};