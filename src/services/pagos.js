// Servicio de pagos de Rumbo U.
//
// IMPORTANTE: el cobro real y la activación de Premium deben hacerse en el servidor
// (pasarela como Culqi / Niubiz / Izipay + verificación en backend o Supabase Edge Function).
// `procesarPagoTarjeta` es el único punto a reemplazar: debe enviar un token de la tarjeta
// a la pasarela y NUNCA el número completo ni el CVV a tu propia base de datos.

export const PLANES = {
  mensual: { id: "mensual", nombre: "Premium mensual", monto: 9.99, periodo: "/mes" },
  anual: { id: "anual", nombre: "Premium anual", monto: 99.99, periodo: "/año" },
};

export const MAX_INTENTOS = 3; // intentos fallidos permitidos (política: 3 a 5)
export const MINUTOS_BLOQUEO = 5;

const CLAVE_INTENTOS = "rumbou:pago:intentos";
const CLAVE_HISTORIAL = "rumbou:pago:historial";

const leer = (clave, defecto) => {
  try {
    const v = localStorage.getItem(clave);
    return v ? JSON.parse(v) : defecto;
  } catch {
    return defecto;
  }
};
const escribir = (clave, valor) => {
  try {
    localStorage.setItem(clave, JSON.stringify(valor));
  } catch {
    /* almacenamiento no disponible */
  }
};

/* ---------- Intentos fallidos y bloqueo temporal ---------- */
export const obtenerEstadoIntentos = () => {
  const estado = leer(CLAVE_INTENTOS, { fallidos: 0, bloqueadoHasta: 0 });
  if (estado.bloqueadoHasta && estado.bloqueadoHasta <= Date.now()) {
    const limpio = { fallidos: 0, bloqueadoHasta: 0 };
    escribir(CLAVE_INTENTOS, limpio);
    return limpio;
  }
  return estado;
};

export const registrarIntentoFallido = () => {
  const estado = obtenerEstadoIntentos();
  const fallidos = estado.fallidos + 1;
  const nuevo =
    fallidos >= MAX_INTENTOS
      ? { fallidos, bloqueadoHasta: Date.now() + MINUTOS_BLOQUEO * 60 * 1000 }
      : { fallidos, bloqueadoHasta: 0 };
  escribir(CLAVE_INTENTOS, nuevo);
  return nuevo;
};

export const reiniciarIntentos = () =>
  escribir(CLAVE_INTENTOS, { fallidos: 0, bloqueadoHasta: 0 });

/* ---------- Historial (solo datos no sensibles) ---------- */
export const obtenerHistorial = () => leer(CLAVE_HISTORIAL, []);

// Acepta únicamente campos seguros: nunca número completo ni CVV.
export const guardarEnHistorial = ({ plan, metodo, ultimos4, referencia, estado }) => {
  const registro = {
    id: crypto.randomUUID?.() ?? String(Date.now()),
    fecha: new Date().toISOString(),
    plan: plan.nombre,
    monto: plan.monto,
    metodo,
    ultimos4: ultimos4 ?? null,
    referencia: referencia ?? null,
    estado,
  };
  escribir(CLAVE_HISTORIAL, [registro, ...obtenerHistorial()].slice(0, 20));
  return registro;
};

/* ---------- Procesamiento (simulado) ---------- */
// Tarjeta de prueba que simula rechazo: 4000 0000 0000 0002 (pasa Luhn).
export const procesarPagoTarjeta = async ({ numero, plan }) => {
  await new Promise((r) => setTimeout(r, 1200));
  if (numero.endsWith("0002")) {
    return { ok: false, mensaje: "La tarjeta fue rechazada por el banco emisor." };
  }
  return { ok: true, referencia: `SIM-${Date.now().toString(36).toUpperCase()}`, plan };
};
