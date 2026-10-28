import { useState, useRef, useEffect } from "react";
import { processGlobalGeneration } from "../../utils/generadorDePreguntas";

const GeneradorMasivo = () => {
  const [dificultad, setDificultad] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [logs, setLogs] = useState([]);
  const logsEndRef = useRef(null);

  // Auto-scroll para los logs
  useEffect(() => {
    logsEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs]);

  const handleLog = (message) => {
    setLogs((prev) => [
      ...prev,
      `${new Date().toLocaleTimeString()} - ${message}`,
    ]);
  };

  const handleGenerarTodo = async () => {
    if (!dificultad) {
      alert("Por favor selecciona una dificultad primero.");
      return;
    }

    setIsGenerating(true);
    setLogs([]); // Limpiar logs anteriores
    handleLog(`Iniciando generación masiva. Dificultad: ${dificultad}`);

    try {
      const result = await processGlobalGeneration(dificultad, handleLog);

      if (result.success) {
        handleLog("✅ PROCESO COMPLETADO EXITOSAMENTE.");
      } else {
        handleLog("❌ Hubo errores durante el proceso.");
      }
    } catch (error) {
      handleLog(`❌ Error en frontend: ${error.message}`);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">
          Generador de Preguntas
        </h1>
        <p className="text-gray-600">
          Genera preguntas específicas para exámenes de admisión de Piura usando
          IA (Gemini 2.5)
        </p>
      </div>

      <div className="bg-white p-6 rounded-lg shadow-md mb-8 border border-gray-100">
        <h2 className="text-2xl font-bold mb-4 flex items-center text-gray-800">
          <span className="text-2xl mr-2">⚙️</span> Generación Masiva Total
        </h2>
        <p className="text-gray-600 mb-6">
          Esta acción recorrerá{" "}
          <strong>todas las materias y sub-materias</strong> de la base de datos
          y generará <strong>100 preguntas</strong> para cada una.
        </p>

        <div className="flex flex-col md:flex-row items-start md:items-center gap-4 mb-6">
          <div className="flex items-center w-full md:w-auto">
            <label
              htmlFor="dificultad"
              className="mr-4 font-medium text-gray-700"
            >
              Dificultad:
            </label>
            <select
              id="dificultad"
              value={dificultad}
              onChange={(e) => setDificultad(e.target.value)}
              disabled={isGenerating}
              className="border border-gray-300 rounded-md px-3 py-2 w-full md:w-48 focus:ring-2 focus:ring-blue-500 outline-none"
            >
              <option value="" disabled>
                Seleccionar
              </option>
              <option value="Facil">Fácil</option>
              <option value="Intermedio">Intermedio</option>
              <option value="Avanzado">Avanzado</option>
            </select>
          </div>

          <button
            onClick={handleGenerarTodo}
            disabled={isGenerating || !dificultad}
            className={`w-full md:w-auto px-6 py-2 rounded-md font-medium text-white transition-colors
              ${
                isGenerating || !dificultad
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-blue-600 hover:bg-blue-700 shadow-lg"
              } cursor-pointer`}
          >
            {isGenerating
              ? "Generando (Espere...)"
              : "⚡ Generar Todo (Masivo)"}
          </button>
        </div>

        {/* Panel de Logs / Progreso */}
        <div className="bg-slate-900 text-green-400 font-mono text-sm p-4 rounded-md h-64 overflow-y-auto shadow-inner border border-slate-700">
          {logs.length === 0 ? (
            <p className="text-gray-500 italic">
              Esperando inicio del proceso...
            </p>
          ) : (
            logs.map((log, idx) => (
              <div
                key={idx}
                className="mb-1 border-b border-slate-800 pb-1 last:border-0"
              >
                {log}
              </div>
            ))
          )}
          <div ref={logsEndRef} />
        </div>

        <div className="mt-4 bg-blue-50 border border-blue-200 text-blue-800 px-4 py-3 rounded-md text-sm">
          <p>
            <strong>Nota:</strong> La generación puede tardar bastante tiempo
            dependiendo de cuántas sub-materias tengas. Se generan imágenes
            automáticamente si el tema lo requiere. Por favor no cierres esta
            pestaña.
          </p>
        </div>
      </div>
    </div>
  );
};

export default GeneradorMasivo;
