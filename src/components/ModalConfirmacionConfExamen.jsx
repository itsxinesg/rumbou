import { useEffect } from "react";
import XSVG from "../assets/XSVG";
import { getDifficultyLabel } from "../domain/exams/difficultyLabels";

const ModalConfirmacionConfExamen = ({
  isOpen,
  onClose,
  onConfirm,
  examConfig,
}) => {
  // Efecto para prevenir el scroll del body cuando el modal está abierto
  useEffect(() => {
    if (isOpen) {
      // Guardar el valor actual del overflow
      const originalStyle = window.getComputedStyle(document.body).overflow;
      // Deshabilitar el scroll
      document.body.style.overflow = "hidden";

      // Cleanup: restaurar el scroll cuando el componente se desmonte o se cierre el modal
      return () => {
        document.body.style.overflow = originalStyle;
      };
    }
  }, [isOpen]);

  if (!isOpen) {
    return null;
  }
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">
              Confirmar Examen
            </h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <XSVG className="w-6 h-6 cursor-pointer" />
            </button>
          </div>

          {/* Configuración del examen */}
          <div className="space-y-4 mb-6 grid grid-cols-1 md:grid-cols-2 gap-2 md:gap-5">
            <div className="bg-blue-50 rounded-xl p-4 m-0">
              <div className="flex items-center mb-2">
                {/* <BookOpen className="w-5 h-5 text-blue-600 mr-2" /> */}
                <span className="font-medium text-blue-900">
                  Materia y Submateria
                </span>
              </div>
              <p className="text-blue-800">
                {examConfig.nombre} - {examConfig.submateria}
              </p>
            </div>

            <div className="bg-green-50 rounded-xl p-4 m-0">
              <div className="flex items-center mb-2">
                {/* <BarChart3 className="w-5 h-5 text-green-600 mr-2" /> */}
                <span className="font-medium text-green-900">Dificultad</span>
              </div>
              <p className="text-green-800">{getDifficultyLabel(examConfig.dificultad)}</p>
            </div>

            <div className="bg-orange-50 rounded-xl p-4 m-0">
              <div className="flex items-center mb-2">
                {/* <Clock className="w-5 h-5 text-orange-600 mr-2" /> */}
                <span className="font-medium text-orange-900">Duración</span>
              </div>
              <p className="text-orange-800">25 minutos</p>
            </div>
            {/* Instrucciones */}
            <div className="bg-gray-50 rounded-xl p-4 m-0">
              <h3 className="font-medium text-gray-900 mb-2">Instrucciones:</h3>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• El examen contiene 10 preguntas</li>
                <li>• Tienes 25 minutos para completarlo</li>
                <li>• Responde a la pregunta para pasar a la siguiente</li>
                <li>• Debes responder todas las preguntas</li>
              </ul>
            </div>
          </div>

          {/* Botones */}
          <div className="flex flex-wrap gap-3">
            <button
              onClick={onConfirm}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-3 px-4 rounded-xl font-medium transition-colors inline-flex items-center justify-center cursor-pointer"
            >
              {/* <Play className="w-4 h-4 mr-2" /> */}
              Empezar
            </button>
            <button
              onClick={onClose}
              className="flex-1 bg-red-500 hover:bg-red-600 text-white py-3 px-4 rounded-xl font-medium transition-colors cursor-pointer"
            >
              Cancelar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ModalConfirmacionConfExamen;
