import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import {
  ETIQUETA_ESTADO,
  obtenerPagosAdmin,
  aprobarPago,
  rechazarPago,
} from "../../supabase/pagos";

const FILTROS = [
  { id: "pendiente", texto: "Pendientes" },
  { id: "aprobado", texto: "Aprobados" },
  { id: "rechazado", texto: "Rechazados" },
  { id: "", texto: "Todos" },
];

const colorEstado = {
  pendiente: "bg-amber-100 text-amber-800",
  aprobado: "bg-green-100 text-green-800",
  rechazado: "bg-red-100 text-red-800",
};

const formatoFecha = (iso) =>
  new Date(iso).toLocaleString("es-PE", { dateStyle: "medium", timeStyle: "short" });

const PagosPendientes = () => {
  const [filtro, setFiltro] = useState("pendiente");
  const [pagos, setPagos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [procesandoId, setProcesandoId] = useState(null);

  const cargar = useCallback(async () => {
    setCargando(true);
    try {
      setPagos(await obtenerPagosAdmin(filtro));
    } catch (e) {
      toast.error(e.message || "No se pudieron cargar los pagos.");
    } finally {
      setCargando(false);
    }
  }, [filtro]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const aprobar = async (pago) => {
    if (!window.confirm(`¿Confirmas que recibiste S/${Number(pago.monto).toFixed(2)} con la operación ${pago.operacion}? Se activará Premium.`)) return;
    setProcesandoId(pago.id);
    try {
      await aprobarPago(pago.id);
      toast.success("Pago aprobado y Premium activado.");
      await cargar();
    } catch (e) {
      toast.error(e.message);
    } finally {
      setProcesandoId(null);
    }
  };

  const rechazar = async (pago) => {
    const motivo = window.prompt("Motivo del rechazo (opcional):", "No se encontró el pago");
    if (motivo === null) return;
    setProcesandoId(pago.id);
    try {
      await rechazarPago(pago.id, motivo);
      toast.success("Pago rechazado.");
      await cargar();
    } catch (e) {
      toast.error(e.message);
    } finally {
      setProcesandoId(null);
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900">Pagos de suscripción</h1>
      <p className="mt-1 text-sm text-gray-600">
        Revisa en tu app de Yape o Plin que exista el número de operación con el monto correcto y luego aprueba o rechaza el pago.
      </p>

      <div className="mt-5 flex flex-wrap gap-2">
        {FILTROS.map((f) => (
          <button
            key={f.texto}
            onClick={() => setFiltro(f.id)}
            className={`rounded-full px-4 py-1.5 text-sm font-semibold ${filtro === f.id ? "bg-blue-600 text-white" : "bg-white text-gray-700 border border-gray-300 hover:bg-gray-50"}`}
          >
            {f.texto}
          </button>
        ))}
      </div>

      <div className="mt-5 overflow-x-auto rounded-xl border border-gray-200 bg-white">
        {cargando ? (
          <p className="p-6 text-gray-500">Cargando pagos…</p>
        ) : pagos.length === 0 ? (
          <p className="p-6 text-gray-500">No hay pagos en esta lista.</p>
        ) : (
          <table className="min-w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <th className="px-4 py-3">Fecha</th>
                <th className="px-4 py-3">Correo</th>
                <th className="px-4 py-3">Plan</th>
                <th className="px-4 py-3">Monto</th>
                <th className="px-4 py-3">Método</th>
                <th className="px-4 py-3">N.º operación</th>
                <th className="px-4 py-3">Estado</th>
                <th className="px-4 py-3">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {pagos.map((p) => (
                <tr key={p.id}>
                  <td className="whitespace-nowrap px-4 py-3">{formatoFecha(p.creado_en)}</td>
                  <td className="px-4 py-3">{p.correo}</td>
                  <td className="px-4 py-3">{p.plan_nombre}</td>
                  <td className="px-4 py-3 font-semibold">S/{Number(p.monto).toFixed(2)}</td>
                  <td className="px-4 py-3">{p.metodo}</td>
                  <td className="px-4 py-3 font-mono">{p.operacion}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2 py-1 text-xs font-semibold ${colorEstado[p.estado]}`}>
                      {ETIQUETA_ESTADO[p.estado]}
                    </span>
                    {p.motivo_rechazo && <small className="block text-gray-500">{p.motivo_rechazo}</small>}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">
                    {p.estado === "pendiente" ? (
                      <div className="flex gap-2">
                        <button
                          onClick={() => aprobar(p)}
                          disabled={procesandoId === p.id}
                          className="rounded-lg bg-green-600 px-3 py-1.5 font-semibold text-white hover:bg-green-700 disabled:opacity-50"
                        >
                          Aprobar
                        </button>
                        <button
                          onClick={() => rechazar(p)}
                          disabled={procesandoId === p.id}
                          className="rounded-lg bg-red-600 px-3 py-1.5 font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                        >
                          Rechazar
                        </button>
                      </div>
                    ) : (
                      <span className="text-gray-400">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default PagosPendientes;
