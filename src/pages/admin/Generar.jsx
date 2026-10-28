import { useEffect, useState } from "react";
import supabaseCliente from "../../supabase/supabase";
import { processSpecificGeneration } from "../../utils/generadorDePreguntas";

// Configuración visual estática (Iconos y colores) para mapear con los datos de BD
const UI_CONFIG = {
  Biología: { icon: "🧬", color: "blue", desc: "Ciencia de la vida" },
  Física: { icon: "⚡", color: "red", desc: "Mecánica y energía" },
  Geografía: { icon: "🌍", color: "teal", desc: "El mundo y su entorno" },
  Historia: { icon: "📜", color: "orange", desc: "Eventos del pasado" },
  Lenguaje: { icon: "📖", color: "pink", desc: "Letras y comunicación" },
  Matemáticas: { icon: "📐", color: "blue", desc: "Números y lógica" },
  Química: { icon: "🧪", color: "green", desc: "Composición de la materia" },
  // Default por si llega una materia nueva en BD
  DEFAULT: { icon: "📚", color: "gray", desc: "Materia académica" },
};

const GenerarAdmin = () => {
  const [materiasData, setMateriasData] = useState([]);
  const [loading, setLoading] = useState(true);

  // 1. Cargar Materias y Submaterias REALES de la BD
  useEffect(() => {
    const fetchData = async () => {
      try {
        const { data, error } = await supabaseCliente
          .from("materias")
          .select(
            `
            id_materia,
            nombre,
            sub_materias (
              id_sub_materia,
              nombre
            )
          `,
          )
          .order("nombre");

        if (error) throw error;
        setMateriasData(data || []);
      } catch (err) {
        console.error("Error cargando materias:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="container mx-auto px-4 py-8">
      <div>
        <h2 className="text-2xl font-bold mb-4 flex items-center text-gray-800">
          <span className="text-2xl mr-2">🎯</span> Generación Individual
        </h2>
        <p className="text-gray-600 mb-6">
          Selecciona parámetros específicos para generar preguntas por materia.
        </p>

        {loading ? (
          <div className="text-center py-10">Cargando materias...</div>
        ) : (
          <div className="space-y-4">
            {materiasData.map((materia) => (
              <MateriaCard key={materia.id_materia} materia={materia} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// ----------------------------------------------------------------------
// SUB-COMPONENTE: Tarjeta Individual (Maneja su propio estado)
// ----------------------------------------------------------------------
const MateriaCard = ({ materia }) => {
  // Estado local de ESTA tarjeta
  const [subMateriaId, setSubMateriaId] = useState("");
  const [nivel, setNivel] = useState("");
  const [cantidad, setCantidad] = useState(0);
  const [isGenerating, setIsGenerating] = useState(false);
  const [statusMsg, setStatusMsg] = useState(""); // Para mostrar logs pequeños

  // Obtener estilos visuales basados en el nombre
  const ui = UI_CONFIG[materia.nombre] || UI_CONFIG.DEFAULT;

  const handleGenerar = async () => {
    // Validaciones
    if (!subMateriaId) {
      alert("⚠️ Por favor selecciona una Sub-materia.");
      return;
    }
    if (cantidad < 1 || cantidad > 100) {
      alert("⚠️ La cantidad debe ser entre 1 y 100.");
      return;
    }

    setIsGenerating(true);
    setStatusMsg("Iniciando...");

    // Llamada al Backend
    const result = await processSpecificGeneration(
      subMateriaId,
      nivel,
      parseInt(cantidad),
      (msg) => setStatusMsg(msg), // Callback simple para actualizar el texto de estado
    );

    setIsGenerating(false);
    if (result.success) {
      setStatusMsg(`✅ ¡Listo! ${result.count} preguntas.`);
      setCantidad(0);
      setNivel("");
      setSubMateriaId("");
      // Borrar mensaje de éxito después de 5 seg
      setTimeout(() => setStatusMsg(""), 5000);
    } else {
      setStatusMsg("❌ Error al generar");
    }
  };

  return (
    <div className="bg-white p-5 rounded-lg shadow-md border border-gray-100 transition-all hover:shadow-lg">
      <div className="flex flex-col lg:flex-row items-start lg:items-center gap-4">
        {/* 1. Icono y Título */}
        <div className="flex items-center min-w-[200px]">
          <div className={`bg-${ui.color}-100 p-3 rounded-lg mr-4`}>
            <span className="text-2xl">{ui.icon}</span>
          </div>
          <div>
            <h3 className="font-bold text-gray-800">{materia.nombre}</h3>
            <p className="text-xs text-gray-500">{ui.desc}</p>
          </div>
        </div>

        {/* 2. Controles (Selects e Inputs) */}
        <div className="flex-grow grid grid-cols-1 md:grid-cols-3 gap-3 w-full lg:w-auto">
          {/* Selector de Sub-Materia */}
          <div className="flex flex-col">
            <label className="text-xs font-semibold text-gray-500 mb-1">
              Tema (Submateria)
            </label>
            <select
              className="border border-gray-300 rounded px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              value={subMateriaId}
              onChange={(e) => setSubMateriaId(e.target.value)}
              disabled={isGenerating}
            >
              <option value="">-- Seleccionar Tema --</option>
              {materia.sub_materias?.map((sub) => (
                <option key={sub.id_sub_materia} value={sub.id_sub_materia}>
                  {sub.nombre}
                </option>
              ))}
            </select>
          </div>

          {/* Selector de Nivel */}
          <div className="flex flex-col">
            <label className="text-xs font-semibold text-gray-500 mb-1">
              Dificultad
            </label>
            <select
              className="border border-gray-300 rounded px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              value={nivel}
              onChange={(e) => setNivel(e.target.value)}
              disabled={isGenerating}
            >
              <option value="">Seleccionar</option>
              <option value="Facil">Fácil</option>
              <option value="Intermedio">Intermedio</option>
              <option value="Avanzado">Avanzado</option>
            </select>
          </div>

          {/* Input de Cantidad */}
          <div className="flex flex-col">
            <label className="text-xs font-semibold text-gray-500 mb-1">
              Cantidad (Máx 100)
            </label>
            <input
              type="number"
              min="1"
              max="100"
              className="border border-gray-300 rounded px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              value={cantidad}
              onChange={(e) => setCantidad(e.target.value)}
              disabled={isGenerating}
            />
          </div>
        </div>

        {/* 3. Botón de Acción y Estado */}
        <div className="flex flex-col items-end min-w-[140px]">
          <button
            onClick={handleGenerar}
            disabled={isGenerating || !subMateriaId || !nivel || !cantidad}
            className={`w-full px-4 py-2 rounded-md font-medium text-white transition-colors text-sm
              ${
                isGenerating || !subMateriaId || !nivel || !cantidad
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-blue-600 hover:bg-blue-700 shadow-sm"
              } cursor-pointer`}
          >
            {isGenerating ? "Generando..." : "Generar IA"}
          </button>

          {/* Mensaje de estado pequeño debajo del botón */}
          {statusMsg && (
            <span
              className={`text-xs mt-2 font-medium ${
                statusMsg.includes("Error") ? "text-red-500" : "text-green-600"
              }`}
            >
              {statusMsg.length > 25
                ? statusMsg.substring(0, 25) + "..."
                : statusMsg}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default GenerarAdmin;
