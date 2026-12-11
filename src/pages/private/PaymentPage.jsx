import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Lock, CheckCircle2, AlertTriangle } from "lucide-react";
import { PAYMENT_METHODS } from "../../services/paymentMethods";
import { registrarPagoQR, obtenerMisPagos, ETIQUETA_ESTADO } from "../../supabase/pagos";
import {
  PLANES,
  MAX_INTENTOS,
  MINUTOS_BLOQUEO,
  obtenerEstadoIntentos,
  registrarIntentoFallido,
  reiniciarIntentos,
  obtenerHistorial,
  guardarEnHistorial,
  procesarPagoTarjeta,
} from "../../services/pagos";
import {
  formatearTarjeta,
  normalizarTarjeta,
  limpiarNombre,
  formatearVencimiento,
  limpiarCvv,
  soloDigitos,
  validarTarjeta,
  validarNombre,
  validarVencimiento,
  validarCvv,
  validarCorreo,
  validarOperacion,
  ultimosCuatro,
  enmascararTarjeta,
} from "../../utils/validacionesPago";

const inputBase =
  "mt-1 w-full rounded-lg border px-3 py-2.5 text-gray-900 outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100";

const Campo = ({ id, label, error, children }) => (
  <div>
    <label htmlFor={id} className="text-sm font-semibold text-gray-700">
      {label} <span className="text-red-500" aria-hidden="true">*</span>
    </label>
    {children}
    {error && (
      <p id={`${id}-error`} role="alert" className="mt-1 text-sm text-red-600">
        {error}
      </p>
    )}
  </div>
);

const claseInput = (error) => `${inputBase} ${error ? "border-red-500" : "border-gray-300"}`;
const formatoFecha = (iso) =>
  new Date(iso).toLocaleString("es-PE", { dateStyle: "medium", timeStyle: "short" });

/* ------------------------- Formulario de tarjeta ------------------------- */
const FormularioTarjeta = ({ plan, onPagado }) => {
  const [valores, setValores] = useState({ numero: "", titular: "", vencimiento: "", cvv: "", correo: "" });
  const [errores, setErrores] = useState({});
  const [procesando, setProcesando] = useState(false);
  const [mensaje, setMensaje] = useState("");
  const [estadoIntentos, setEstadoIntentos] = useState(obtenerEstadoIntentos);
  const [ahora, setAhora] = useState(Date.now());

  const bloqueado = estadoIntentos.bloqueadoHasta > ahora;
  const segundosRestantes = Math.max(0, Math.ceil((estadoIntentos.bloqueadoHasta - ahora) / 1000));

  useEffect(() => {
    if (!estadoIntentos.bloqueadoHasta) return undefined;
    const t = setInterval(() => {
      const ya = Date.now();
      setAhora(ya);
      if (ya >= estadoIntentos.bloqueadoHasta) setEstadoIntentos(obtenerEstadoIntentos());
    }, 1000);
    return () => clearInterval(t);
  }, [estadoIntentos.bloqueadoHasta]);

  const validadores = {
    numero: () => validarTarjeta(valores.numero),
    titular: () => validarNombre(valores.titular),
    vencimiento: () => validarVencimiento(valores.vencimiento),
    cvv: () => validarCvv(valores.cvv),
    correo: () => validarCorreo(valores.correo),
  };

  const cambiar = (campo, valor) => {
    setValores((v) => ({ ...v, [campo]: valor }));
    setErrores((e) => ({ ...e, [campo]: "" }));
    setMensaje("");
  };

  const validarTodo = () => {
    const resultado = {};
    Object.entries(validadores).forEach(([campo, fn]) => {
      resultado[campo] = fn();
    });
    return resultado;
  };

  const alEnviar = async (e) => {
    e.preventDefault();
    if (bloqueado || procesando) return;

    // 1) Campos obligatorios: si falta alguno no se envía (y no cuenta como intento).
    const vacios = {};
    if (!valores.numero.trim()) vacios.numero = "Ingresa el número de tarjeta.";
    if (!valores.titular.trim()) vacios.titular = "Ingresa el nombre del titular.";
    if (!valores.vencimiento.trim()) vacios.vencimiento = "Ingresa la fecha de vencimiento.";
    if (!valores.cvv) vacios.cvv = "Ingresa el CVV.";
    if (!valores.correo.trim()) vacios.correo = "Ingresa tu correo electrónico.";
    if (Object.keys(vacios).length) {
      setErrores(vacios);
      setMensaje("Completa todos los campos obligatorios para continuar.");
      return;
    }

    // 2) Formato inválido: se muestra el error y cuenta como intento fallido.
    const resultado = validarTodo();
    if (Object.values(resultado).some(Boolean)) {
      setErrores(resultado);
      fallar("Revisa los datos marcados en rojo.");
      return;
    }

    // 3) Procesar. Se trabaja con el número sin espacios.
    const numero = normalizarTarjeta(valores.numero);
    setProcesando(true);
    try {
      const respuesta = await procesarPagoTarjeta({ numero, plan });
      if (!respuesta.ok) {
        fallar(respuesta.mensaje);
        return;
      }
      reiniciarIntentos();
      setEstadoIntentos(obtenerEstadoIntentos());
      const registro = guardarEnHistorial({
        plan,
        metodo: "Visa",
        ultimos4: ultimosCuatro(numero), // solo últimos 4 dígitos
        referencia: respuesta.referencia,
        estado: "Pagado",
      });
      onPagado(registro);
    } catch {
      fallar("No pudimos procesar el pago. Inténtalo de nuevo.");
    } finally {
      // El CVV nunca se conserva después de procesar el pago.
      setValores((v) => ({ ...v, cvv: "", numero: "" }));
      setProcesando(false);
    }
  };

  function fallar(texto) {
    const nuevo = registrarIntentoFallido();
    setEstadoIntentos(nuevo);
    setAhora(Date.now());
    const restantes = MAX_INTENTOS - nuevo.fallidos;
    setMensaje(
      nuevo.bloqueadoHasta
        ? `${texto} Superaste ${MAX_INTENTOS} intentos fallidos.`
        : `${texto} Te quedan ${restantes} intento${restantes === 1 ? "" : "s"}.`
    );
  }

  const deshabilitado = bloqueado || procesando;

  return (
    <form onSubmit={alEnviar} noValidate className="mt-6 space-y-4" autoComplete="on">
      {bloqueado && (
        <div role="alert" className="flex gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          <AlertTriangle className="h-5 w-5 shrink-0" />
          <span>
            Por seguridad bloqueamos los pagos con tarjeta por {MINUTOS_BLOQUEO} minutos. Podrás intentarlo de nuevo en{" "}
            <strong>
              {Math.floor(segundosRestantes / 60)}:{String(segundosRestantes % 60).padStart(2, "0")}
            </strong>
            . También puedes pagar con Yape o Plin.
          </span>
        </div>
      )}
      {mensaje && !bloqueado && (
        <p role="alert" className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
          {mensaje}
        </p>
      )}

      <Campo id="numero" label="Número de tarjeta" error={errores.numero}>
        <input
          id="numero"
          type="text"
          inputMode="numeric"
          autoComplete="cc-number"
          placeholder="0000 0000 0000 0000"
          maxLength={19}
          value={formatearTarjeta(valores.numero)}
          onChange={(e) => cambiar("numero", normalizarTarjeta(e.target.value))}
          onBlur={() => valores.numero && setErrores((er) => ({ ...er, numero: validadores.numero() }))}
          aria-invalid={Boolean(errores.numero)}
          aria-describedby={errores.numero ? "numero-error" : undefined}
          className={claseInput(errores.numero)}
          disabled={deshabilitado}
        />
      </Campo>

      <Campo id="titular" label="Nombre del titular" error={errores.titular}>
        <input
          id="titular"
          type="text"
          autoComplete="cc-name"
          placeholder="Como aparece en la tarjeta"
          value={valores.titular}
          onChange={(e) => cambiar("titular", limpiarNombre(e.target.value))}
          onBlur={() => valores.titular && setErrores((er) => ({ ...er, titular: validadores.titular() }))}
          aria-invalid={Boolean(errores.titular)}
          aria-describedby={errores.titular ? "titular-error" : undefined}
          className={claseInput(errores.titular)}
          disabled={deshabilitado}
        />
      </Campo>

      <div className="grid grid-cols-2 gap-4">
        <Campo id="vencimiento" label="Vencimiento (MM/AA)" error={errores.vencimiento}>
          <input
            id="vencimiento"
            type="text"
            inputMode="numeric"
            autoComplete="cc-exp"
            placeholder="MM/AA"
            maxLength={5}
            value={valores.vencimiento}
            onChange={(e) => cambiar("vencimiento", formatearVencimiento(e.target.value))}
            onBlur={() => valores.vencimiento && setErrores((er) => ({ ...er, vencimiento: validadores.vencimiento() }))}
            aria-invalid={Boolean(errores.vencimiento)}
            aria-describedby={errores.vencimiento ? "vencimiento-error" : undefined}
            className={claseInput(errores.vencimiento)}
            disabled={deshabilitado}
          />
        </Campo>
        <Campo id="cvv" label="CVV" error={errores.cvv}>
          <input
            id="cvv"
            type="password"
            inputMode="numeric"
            autoComplete="off"
            placeholder="123"
            maxLength={3}
            value={valores.cvv}
            onChange={(e) => cambiar("cvv", limpiarCvv(e.target.value))}
            onBlur={() => valores.cvv && setErrores((er) => ({ ...er, cvv: validadores.cvv() }))}
            aria-invalid={Boolean(errores.cvv)}
            aria-describedby={errores.cvv ? "cvv-error" : undefined}
            className={claseInput(errores.cvv)}
            disabled={deshabilitado}
          />
        </Campo>
      </div>

      <Campo id="correo" label="Correo electrónico" error={errores.correo}>
        <input
          id="correo"
          type="email"
          autoComplete="email"
          placeholder="usuario@correo.com"
          value={valores.correo}
          onChange={(e) => cambiar("correo", e.target.value.replace(/\s/g, ""))}
          onBlur={() => valores.correo && setErrores((er) => ({ ...er, correo: validadores.correo() }))}
          aria-invalid={Boolean(errores.correo)}
          aria-describedby={errores.correo ? "correo-error" : undefined}
          className={claseInput(errores.correo)}
          disabled={deshabilitado}
        />
      </Campo>

      <button
        type="submit"
        disabled={deshabilitado}
        className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white shadow-md transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-400"
      >
        <Lock className="h-4 w-4" />
        {procesando ? "Procesando pago…" : `Pagar S/${plan.monto.toFixed(2)}`}
      </button>
      <p className="text-center text-xs text-gray-500">
        No guardamos tu CVV ni tu número completo. En tu historial solo verás los últimos 4 dígitos.
      </p>
    </form>
  );
};

/* ------------------------------ Yape / Plin ------------------------------ */
const PagoQR = ({ metodo, plan, onPagado }) => {
  const [operacion, setOperacion] = useState("");
  const [correo, setCorreo] = useState("");
  const [errores, setErrores] = useState({});
  const [enviando, setEnviando] = useState(false);
  const [errorServidor, setErrorServidor] = useState("");

  const alEnviar = async (e) => {
    e.preventDefault();
    if (enviando) return;
    const er = { operacion: validarOperacion(operacion), correo: validarCorreo(correo) };
    if (er.operacion || er.correo) {
      setErrores(er);
      return;
    }
    setEnviando(true);
    setErrorServidor("");
    try {
      // Se guarda en Supabase como "pendiente" para que el administrador lo verifique.
      const pago = await registrarPagoQR({ plan, metodo: metodo.name, operacion, correo });
      onPagado({
        id: pago.id,
        plan: pago.plan_nombre,
        monto: Number(pago.monto),
        metodo: pago.metodo,
        ultimos4: null,
        referencia: `Op. ${pago.operacion}`,
        estado: ETIQUETA_ESTADO[pago.estado],
      });
    } catch (err) {
      setErrorServidor(err.message);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="mt-6">
      <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
        <img
          src={metodo.qr}
          alt={`Código QR para pagar con ${metodo.name}`}
          className="w-56 rounded-xl border border-gray-200 object-contain"
        />
        <ol className="list-decimal space-y-2 pl-5 text-sm text-gray-700">
          <li>Abre tu app de {metodo.name} y escanea el código QR.</li>
          <li>
            Paga exactamente <strong>S/{plan.monto.toFixed(2)}</strong>
            {metodo.titular ? <> a nombre de <strong>{metodo.titular}</strong></> : null}.
          </li>
          <li>Copia el número de operación del comprobante y escríbelo abajo.</li>
        </ol>
      </div>

      <form onSubmit={alEnviar} noValidate className="mt-6 space-y-4">
        {errorServidor && (
          <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">
            {errorServidor}
          </p>
        )}
        <Campo id="operacion" label="Número de operación" error={errores.operacion}>
          <input
            id="operacion"
            type="text"
            inputMode="numeric"
            maxLength={12}
            placeholder="Ej. 12345678"
            value={operacion}
            onChange={(e) => {
              setOperacion(soloDigitos(e.target.value).slice(0, 12));
              setErrores((x) => ({ ...x, operacion: "" }));
            }}
            aria-invalid={Boolean(errores.operacion)}
            aria-describedby={errores.operacion ? "operacion-error" : undefined}
            className={claseInput(errores.operacion)}
          />
        </Campo>
        <Campo id="correo-qr" label="Correo electrónico" error={errores.correo}>
          <input
            id="correo-qr"
            type="email"
            autoComplete="email"
            placeholder="usuario@correo.com"
            value={correo}
            onChange={(e) => {
              setCorreo(e.target.value.replace(/\s/g, ""));
              setErrores((x) => ({ ...x, correo: "" }));
            }}
            aria-invalid={Boolean(errores.correo)}
            aria-describedby={errores.correo ? "correo-qr-error" : undefined}
            className={claseInput(errores.correo)}
          />
        </Campo>
        <button
          type="submit"
          disabled={enviando}
          className="w-full rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white shadow-md transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-400"
        >
          {enviando ? "Registrando pago…" : "Ya realicé el pago"}
        </button>
        <p className="text-center text-xs text-gray-500">
          Un administrador verificará tu número de operación y activará tu Premium. Verás el estado en tu historial.
        </p>
      </form>
    </div>
  );
};

/* --------------------------------- Página -------------------------------- */
const PaymentPage = () => {
  const [params, setParams] = useSearchParams();
  const plan = PLANES[params.get("plan")] ?? PLANES.mensual;
  const [selected, setSelected] = useState("yape");
  const [confirmacion, setConfirmacion] = useState(null);
  const [historialTarjeta, setHistorialTarjeta] = useState(obtenerHistorial);
  const [pagosQR, setPagosQR] = useState([]);
  const metodo = useMemo(() => PAYMENT_METHODS.find((m) => m.id === selected), [selected]);

  const cargarPagosQR = async () => setPagosQR(await obtenerMisPagos());
  useEffect(() => {
    cargarPagosQR();
  }, []);

  // Historial combinado: tarjeta (local, solo últimos 4) + Yape/Plin (Supabase, con su estado real).
  const historial = useMemo(() => {
    const deQR = pagosQR.map((p) => ({
      id: p.id,
      fecha: p.creado_en,
      plan: p.plan_nombre,
      monto: Number(p.monto),
      metodo: p.metodo,
      ultimos4: null,
      referencia: `Op. ${p.operacion}`,
      estado: ETIQUETA_ESTADO[p.estado],
    }));
    return [...deQR, ...historialTarjeta].sort((a, b) => new Date(b.fecha) - new Date(a.fecha));
  }, [pagosQR, historialTarjeta]);

  const alPagar = (registro) => {
    setConfirmacion(registro);
    setHistorialTarjeta(obtenerHistorial());
    cargarPagosQR();
  };

  return (
    <main className="min-h-[70vh] bg-slate-50 px-4 py-12">
      <section className="mx-auto max-w-2xl rounded-2xl bg-white p-6 shadow-lg sm:p-9">
        <Link to="/premium" className="text-sm font-semibold text-blue-600 hover:underline">← Volver a Premium</Link>
        <h1 className="mt-5 text-3xl font-extrabold text-gray-900">Medios de pago</h1>
        <p className="mt-2 text-gray-600">Selecciona cómo quieres pagar tu suscripción Rumbo U Premium.</p>

        <div className="mt-5 flex items-center justify-between rounded-xl bg-blue-50 p-4">
          <div>
            <strong className="block text-gray-900">{plan.nombre}</strong>
            <small className="text-gray-600">Plan seleccionado</small>
          </div>
          <div className="flex items-center gap-3">
            <select
              aria-label="Cambiar de plan"
              value={plan.id}
              onChange={(e) => setParams({ plan: e.target.value })}
              className="rounded-lg border border-gray-300 bg-white px-2 py-1 text-sm"
            >
              {Object.values(PLANES).map((p) => (
                <option key={p.id} value={p.id}>{p.id === "mensual" ? "Mensual" : "Anual"}</option>
              ))}
            </select>
            <span className="text-xl font-extrabold text-blue-700">S/{plan.monto.toFixed(2)}</span>
          </div>
        </div>

        {confirmacion ? (
          <div role="status" className="mt-6 rounded-xl border border-green-200 bg-green-50 p-5 text-green-900">
            <div className="flex items-center gap-2 font-bold">
              <CheckCircle2 className="h-5 w-5" />
              {confirmacion.estado === "Pagado" ? "¡Pago realizado!" : "Pago registrado"}
            </div>
            <p className="mt-2 text-sm">
              {confirmacion.plan} · S/{confirmacion.monto.toFixed(2)} ·{" "}
              {confirmacion.ultimos4 ? enmascararTarjeta(confirmacion.ultimos4) : confirmacion.metodo}
              {confirmacion.referencia ? ` · ${confirmacion.referencia}` : ""}
            </p>
            <p className="mt-1 text-sm">Estado: {confirmacion.estado}</p>
            <button onClick={() => setConfirmacion(null)} className="mt-3 text-sm font-semibold underline">
              Hacer otro pago
            </button>
          </div>
        ) : (
          <>
            <div role="radiogroup" aria-label="Medio de pago" className="mt-6 space-y-3">
              {PAYMENT_METHODS.map((m) => (
                <label
                  key={m.id}
                  className={`flex cursor-pointer items-center gap-4 rounded-xl border p-4 ${selected === m.id ? "border-blue-500 bg-blue-50" : "border-gray-200"}`}
                >
                  <input type="radio" name="payment-method" value={m.id} checked={selected === m.id} onChange={() => setSelected(m.id)} />
                  <span className="flex-1">
                    <strong className="block text-gray-900">{m.name}</strong>
                    <small className="text-gray-500">{m.detail}</small>
                  </span>
                </label>
              ))}
            </div>

            {selected === "card" ? (
              <FormularioTarjeta key="card" plan={plan} onPagado={alPagar} />
            ) : (
              <PagoQR key={selected} metodo={metodo} plan={plan} onPagado={alPagar} />
            )}
          </>
        )}

        {historial.length > 0 && (
          <div className="mt-10">
            <h2 className="text-lg font-bold text-gray-900">Historial de pagos</h2>
            <ul className="mt-3 divide-y divide-gray-100 rounded-xl border border-gray-200 text-sm">
              {historial.map((h) => (
                <li key={h.id} className="flex flex-wrap items-center justify-between gap-2 p-3">
                  <span>
                    <strong className="text-gray-900">{h.plan}</strong>
                    <span className="block text-gray-500">
                      {formatoFecha(h.fecha)} · {h.ultimos4 ? enmascararTarjeta(h.ultimos4) : `${h.metodo}${h.referencia ? ` · ${h.referencia}` : ""}`}
                    </span>
                  </span>
                  <span className="text-right">
                    <strong className="block text-gray-900">S/{h.monto.toFixed(2)}</strong>
                    <span className={h.estado === "Pagado" ? "text-green-700" : h.estado === "Rechazado" ? "text-red-700" : "text-amber-700"}>{h.estado}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
    </main>
  );
};
export default PaymentPage;
