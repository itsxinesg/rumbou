// Validaciones y formateo del formulario de pago (solo lógica pura, sin efectos).

export const soloDigitos = (valor = "") => String(valor).replace(/\D/g, "");

/* ---------- Número de tarjeta ---------- */
// Elimina todo lo que no sea número y limita a 16 dígitos.
export const normalizarTarjeta = (valor = "") => soloDigitos(valor).slice(0, 16);

// 0000 0000 0000 0000 (solo visual; para procesar se usa normalizarTarjeta).
export const formatearTarjeta = (valor = "") =>
  normalizarTarjeta(valor).replace(/(\d{4})(?=\d)/g, "$1 ");

export const cumpleLuhn = (numero = "") => {
  const digitos = soloDigitos(numero);
  if (digitos.length < 2) return false;
  let suma = 0;
  let duplicar = false;
  for (let i = digitos.length - 1; i >= 0; i--) {
    let d = Number(digitos[i]);
    if (duplicar) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    suma += d;
    duplicar = !duplicar;
  }
  return suma % 10 === 0;
};

export const validarTarjeta = (valor) => {
  const raw = String(valor ?? "");
  if (!raw.trim()) return "Ingresa el número de tarjeta.";
  if (/[^\d\s]/.test(raw)) return "Solo se permiten números.";
  const n = normalizarTarjeta(raw);
  if (n.length !== 16) return "La tarjeta Visa debe tener 16 dígitos.";
  if (!n.startsWith("4")) return "Solo se aceptan tarjetas Visa (empiezan con 4).";
  if (!cumpleLuhn(n)) return "El número de tarjeta no es válido.";
  return "";
};

/* ---------- Titular ---------- */
// Letras (con tildes/ñ/ü), espacios, apóstrofo, guion y punto. Sin números.
const REGEX_CARACTERES_NOMBRE = /[^\p{L}\p{M}\s'’.-]/gu;
export const limpiarNombre = (valor = "") =>
  String(valor).replace(REGEX_CARACTERES_NOMBRE, "").replace(/\s{2,}/g, " ").slice(0, 60);

export const validarNombre = (valor) => {
  const v = String(valor ?? "").trim();
  if (!v) return "Ingresa el nombre del titular.";
  if (/\d/.test(v)) return "El nombre no puede contener números.";
  if (/[^\p{L}\p{M}\s'’.-]/u.test(v)) return "El nombre contiene caracteres no permitidos.";
  const palabras = v.split(/\s+/).filter((p) => p.replace(/[^\p{L}]/gu, "").length >= 1);
  if (palabras.length < 2) return "Ingresa nombre y apellido tal como figura en la tarjeta.";
  return "";
};

/* ---------- Vencimiento MM/AA ---------- */
export const formatearVencimiento = (valor = "") => {
  const d = soloDigitos(valor).slice(0, 4);
  if (d.length === 0) return "";
  // "5" -> "05/" para no obligar a escribir el cero
  if (d.length === 1 && Number(d) > 1) return `0${d}/`;
  if (d.length <= 2) return d;
  return `${d.slice(0, 2)}/${d.slice(2)}`;
};

export const validarVencimiento = (valor, ahora = new Date()) => {
  const v = String(valor ?? "").trim();
  if (!v) return "Ingresa la fecha de vencimiento.";
  const m = /^(\d{2})\/(\d{2})$/.exec(v);
  if (!m) return "Usa el formato MM/AA.";
  const mes = Number(m[1]);
  const anio = 2000 + Number(m[2]);
  if (mes < 1 || mes > 12) return "El mes debe estar entre 01 y 12.";
  // La tarjeta vence el último día del mes indicado.
  const primerDiaMesSiguiente = new Date(anio, mes, 1);
  if (primerDiaMesSiguiente <= ahora) return "La tarjeta está vencida.";
  if (anio > ahora.getFullYear() + 20) return "El año de vencimiento no es válido.";
  return "";
};

/* ---------- CVV (Visa: 3 dígitos) ---------- */
export const limpiarCvv = (valor = "") => soloDigitos(valor).slice(0, 3);

export const validarCvv = (valor) => {
  const raw = String(valor ?? "");
  if (!raw) return "Ingresa el CVV.";
  if (/\D/.test(raw)) return "El CVV solo admite números.";
  if (raw.length !== 3) return "El CVV debe tener 3 dígitos.";
  return "";
};

/* ---------- Correo ---------- */
const REGEX_CORREO =
  /^[A-Za-z0-9._%+-]+@[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?)*\.[A-Za-z]{2,}$/;

export const validarCorreo = (valor) => {
  const v = String(valor ?? "").trim();
  if (!v) return "Ingresa tu correo electrónico.";
  if (v.length > 254 || !REGEX_CORREO.test(v) || v.includes("..")) {
    return "Ingresa un correo válido, por ejemplo usuario@correo.com.";
  }
  return "";
};

/* ---------- Número de operación (Yape / Plin) ---------- */
export const validarOperacion = (valor) => {
  const v = String(valor ?? "");
  if (!v) return "Ingresa el número de operación.";
  if (/\D/.test(v)) return "Solo se permiten números.";
  if (v.length < 6 || v.length > 12) return "Debe tener entre 6 y 12 dígitos.";
  return "";
};

/* ---------- Seguridad ---------- */
export const ultimosCuatro = (numero = "") => soloDigitos(numero).slice(-4);
export const enmascararTarjeta = (ultimos4) => `•••• •••• •••• ${ultimos4}`;
