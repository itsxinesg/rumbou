import yapeQr from "../assets/pagos/yape-qr.jpeg";
import plinQr from "../assets/pagos/plin-qr.jpeg";

export const PAYMENT_METHODS = [
  { id: "yape", name: "Yape", detail: "Escanea el QR desde tu app", qr: yapeQr, titular: "María Inés Gómez Carmen" },
  { id: "plin", name: "Plin", detail: "Escanea el QR desde tu app", qr: plinQr },
  { id: "card", name: "Tarjeta Visa", detail: "Tarjeta de débito o crédito Visa" },
];
