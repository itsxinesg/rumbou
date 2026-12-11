import { useState } from "react";
import ModalConfirmacionConfExamen from "./ModalConfirmacionConfExamen";
import { Navigate } from "react-router-dom";
import { DIFFICULTY_OPTIONS } from "../domain/exams/difficultyLabels";
import usePreguntasSubmateria from "../hooks/usePreguntasSubmateria";
import useConfiguracionExamen from "../hooks/useConfiguracionExamen";
import useResultadoExamen from "../hooks/useResultadoExamen";
import useAuth from "../hooks/useAuth";

const ConfiguracionExamen = ({ materia }) => {
  const { user } = useAuth();
  const { cargarSubmaterias } = usePreguntasSubmateria();
  const { cargarConfiguracionExamen, cargarTiempoRestante } =
    useConfiguracionExamen();
  const { opcionesSubMaterias } = materia;
  const [subMateriaSeleccionada, setSubMateriaSeleccionada] = useState("");
  const [dificultadSeleccionada, setDificultadSeleccionada] = useState(
    () => user?.id ? localStorage.getItem(`rumbou-diagnostic-level-${user.id}`) || "" : ""
  );
  const [mostrarModal, setMostrarModal] = useState(false);
  const [redirigir, setRedirigir] = useState(false);
  const { limpiarResultados, limpiarResultadosLocalStorage } =
    useResultadoExamen();

  const handleEmpezarExamen = () => {
    if (!subMateriaSeleccionada || !dificultadSeleccionada) {
      alert(
        "Por favor selecciona un subtema y una dificultad antes de empezar."
      );
      return;
    }

    setMostrarModal(true);
  };

  const handleConfirmarExamen = () => {
    const examConfig = {
      idMateria: materia.id,
      materia: materia.nombre,
      submateria: subMateriaSeleccionada,
      dificultad: dificultadSeleccionada,
      numeroTotalPreguntas: 10,
      modo: materia.modo,
      duracion: 25, // en minutos
    };

    cargarSubmaterias(examConfig);
    cargarConfiguracionExamen(examConfig);
    cargarTiempoRestante(examConfig.duracion * 60);
    limpiarResultados();
    limpiarResultadosLocalStorage();
    setRedirigir(true);
  };

  if (redirigir) {
    return <Navigate to="/examen" replace />;
  }

  return (
    <div className="mt-8">
      <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">
        Configura tu Examen
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {/* Selector de subtemas */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Selecciona una submateria:
          </label>
          <select
            value={subMateriaSeleccionada}
            onChange={(e) => setSubMateriaSeleccionada(e.target.value)}
            className="w-full p-4 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors bg-white"
          >
            <option value="" disabled>
              Seleccionar
            </option>
            {opcionesSubMaterias.map((subMateria) => (
              <option key={subMateria} value={subMateria}>
                {subMateria}
              </option>
            ))}
          </select>
        </div>

        {/* Selector de dificultad */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Selecciona la dificultad:
          </label>
          <select
            value={dificultadSeleccionada}
            onChange={(e) => setDificultadSeleccionada(e.target.value)}
            className="w-full p-4 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors bg-white"
          >
            <option value="" disabled>
              Selecciona
            </option>
            {DIFFICULTY_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label} — {option.description}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Botón para empezar */}
      <div className="text-center">
        <button
          onClick={handleEmpezarExamen}
          disabled={!subMateriaSeleccionada || !dificultadSeleccionada}
          className="inline-flex items-center bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white px-8 py-4 rounded-xl font-medium text-lg transition-colors duration-200"
        >
          Empezar Examen
        </button>

        {(!subMateriaSeleccionada || !dificultadSeleccionada) && (
          <p className="text-sm text-gray-500 mt-4">
            Selecciona una submateria y dificultad para empezar
          </p>
        )}
      </div>

      {/* Modal de confirmación */}
      <ModalConfirmacionConfExamen
        isOpen={mostrarModal}
        onClose={() => setMostrarModal(false)}
        onConfirm={handleConfirmarExamen}
        examConfig={{
          nombre: materia.nombre,
          submateria: subMateriaSeleccionada,
          dificultad: dificultadSeleccionada,
        }}
      />
    </div>
  );
};

export default ConfiguracionExamen;
