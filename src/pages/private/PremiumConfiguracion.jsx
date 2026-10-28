import { Link, Navigate } from "react-router-dom";
import ArrowLeftSVG from "../../assets/ArrowLeftSVG";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getAllUniversidades } from "../../supabase/universidades";
import { X } from "lucide-react";
import useSimulacroExamen from "../../hooks/useSimulacroExamen";
import useConfiguracionSimulacro from "../../hooks/useConfiguracionSimulacro";
import useSimulacroResultado from "../../hooks/useSimulacroResultado";

const PremiumConfiguracion = () => {
  const [universidadSeleccionada, setUniversidadSeleccionada] = useState("");
  const [periodoSeleccionado, setPeriodoSeleccionado] = useState("");
  const [anioSeleccionado, setAnioSeleccionado] = useState("");
  const [mostrarModal, setMostrarModal] = useState(false);
  const [redirigir, setRedirigir] = useState(false);

  const { cargarPreguntasSimulacro } = useSimulacroExamen();
  const { cargarConfiguracionSimulacro, cargarTiempoRestante } =
    useConfiguracionSimulacro();

  const { limpiarResultados, limpiarResultadosLocalStorage } =
    useSimulacroResultado();

  const handleEmpezarExamen = () => {
    setMostrarModal(true);
  };

  const {
    data: universidades,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["universidades"],
    queryFn: async () => {
      return await getAllUniversidades();
    },
    staleTime: 1000 * 60 * 5, // Cuanto tiempo se considera "fresco" la data (5 minutos)
  });

  const universidadObj = universidades?.find(
    (uni) => String(uni.id_universidad) === String(universidadSeleccionada)
  );

  const handleConfirmarExamen = () => {
    const examConfig = {
      universidadId: universidadSeleccionada,
      universidadNombre: universidadObj ? universidadObj.nombre : "",
      anio: anioSeleccionado,
      periodo: periodoSeleccionado,
      numeroTotalPreguntas: 100,
      duracion: 120, // en minutos
      modo: "Virtual", // Modo simulacro
    };

    cargarPreguntasSimulacro(examConfig);
    console.log(examConfig);

    cargarConfiguracionSimulacro(examConfig);
    cargarTiempoRestante(examConfig.duracion * 60);
    limpiarResultados();
    limpiarResultadosLocalStorage();
    setMostrarModal(false);
    setRedirigir(true);
  };

  if (redirigir) {
    return <Navigate to="/simulacro/examen" replace />;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center mb-8">
        <Link
          to="/"
          className="flex items-center text-gray-600 hover:text-gray-900 transition-colors mr-4"
        >
          <ArrowLeftSVG />
          Volver al inicio
        </Link>
      </div>
      <div className="mt-8">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Examen Completo Premium (Simulacro)
          </h1>
          <p className="text-lg text-gray-600 leading-relaxed max-w-3xl mx-auto">
            Configura tu examen completo premium. Selecciona la universidad y el
            periodo para simular un examen real con 100 preguntas para
            desarrollar.
          </p>
        </div>

        <div className="flex justify-center">
          <div className="bg-blue-50 rounded-xl p-6 text-center">
            <div className="text-3xl font-bold text-blue-600 mb-2">2</div>
            <div className="text-sm font-medium text-blue-800">
              Examenes Disponibles
            </div>
          </div>
        </div>
      </div>
      <div className="mt-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">
          Configura tu Examen
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {/* Selector de universidad */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Selecciona la universidad:
            </label>
            <select
              value={universidadSeleccionada}
              onChange={(e) => setUniversidadSeleccionada(e.target.value)}
              className="w-full p-4 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors bg-white"
            >
              <option value="" disabled>
                Seleccionar
              </option>
              {universidades?.map((universidad) => (
                <option
                  key={universidad.id_universidad}
                  value={universidad.id_universidad}
                >
                  {universidad.nombre}
                </option>
              ))}
            </select>
          </div>

          {/* Selector de dificultad */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Selecciona el periodo de examen:
            </label>
            <select
              value={periodoSeleccionado}
              onChange={(e) => setPeriodoSeleccionado(e.target.value)}
              className="w-full p-4 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors bg-white"
            >
              <option value="" disabled>
                Selecciona
              </option>
              <option value="Marzo">Marzo</option>
              <option value="Agosto">Agosto</option>
            </select>
          </div>

          {/* Selector de año */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Selecciona el año del examen:
            </label>
            <select
              value={anioSeleccionado}
              onChange={(e) => setAnioSeleccionado(e.target.value)}
              className="w-full p-4 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors bg-white"
            >
              <option value="" disabled>
                Selecciona
              </option>
              {/* <option value="2024">2024</option> */}
              <option value="2025">2025</option>
            </select>
          </div>
        </div>

        {/* Botón para empezar */}
        <div className="text-center">
          <button
            onClick={handleEmpezarExamen}
            disabled={
              !universidadSeleccionada ||
              !periodoSeleccionado ||
              !anioSeleccionado
            }
            className="inline-flex items-center bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white px-8 py-4 rounded-xl font-medium text-lg transition-colors duration-200 cursor-pointer"
          >
            Empezar Examen
          </button>

          {(!universidadSeleccionada ||
            !periodoSeleccionado ||
            !anioSeleccionado) && (
            <p className="text-sm text-gray-500 mt-4">
              Selecciona una universidad, periodo y año para empezar
            </p>
          )}
        </div>

        {/* Modal de confirmación simulacro */}
        {mostrarModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-gray-900">
                    Confirmar Simulacro
                  </h2>
                  <button
                    onClick={() => setMostrarModal(false)}
                    className="text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    <X className="w-6 h-6 cursor-pointer" />
                  </button>
                </div>

                {/* Configuración del examen */}
                <div className="space-y-4 mb-6 grid grid-cols-1 md:grid-cols-2 gap-2 md:gap-5">
                  <div className="bg-blue-50 rounded-xl p-4 m-0">
                    <div className="flex items-center mb-2">
                      <span className="font-medium text-blue-900">
                        Universidad
                      </span>
                    </div>
                    <p className="text-blue-800">
                      {universidadObj ? universidadObj.nombre : ""}
                    </p>
                  </div>

                  <div className="bg-green-50 rounded-xl p-4 m-0">
                    <div className="flex items-center mb-2">
                      {/* <BarChart3 className="w-5 h-5 text-green-600 mr-2" /> */}
                      <span className="font-medium text-green-900">
                        Periodo
                      </span>
                    </div>
                    <p className="text-green-800">
                      {periodoSeleccionado} - {anioSeleccionado}
                    </p>
                  </div>

                  <div className="bg-orange-50 rounded-xl p-4 m-0">
                    <div className="flex items-center mb-2">
                      <span className="font-medium text-orange-900">
                        Duración
                      </span>
                    </div>
                    <p className="text-orange-800">120 minutos</p>
                  </div>
                  {/* Instrucciones */}
                  <div className="bg-gray-50 rounded-xl p-4 m-0">
                    <h3 className="font-medium text-gray-900 mb-2">
                      Instrucciones:
                    </h3>
                    <ul className="text-sm text-gray-600 space-y-1">
                      <li>• El examen contiene 100 preguntas</li>
                      <li>• Tienes 120 minutos para completarlo</li>
                    </ul>
                  </div>
                </div>

                {/* Botones */}
                <div className="flex flex-wrap gap-3">
                  <button
                    onClick={handleConfirmarExamen}
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-3 px-4 rounded-xl font-medium transition-colors inline-flex items-center justify-center cursor-pointer"
                  >
                    Empezar
                  </button>
                  <button
                    onClick={() => setMostrarModal(false)}
                    className="flex-1 bg-red-500 hover:bg-red-600 text-white py-3 px-4 rounded-xl font-medium transition-colors cursor-pointer"
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PremiumConfiguracion;
