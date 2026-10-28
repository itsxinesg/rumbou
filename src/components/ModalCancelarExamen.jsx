import { useEffect } from "react";
import XSVG from "../assets/XSVG";

const ModalCancelarExamen = ({ isOpen, onClose, onConfirm }) => {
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

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full">
        <div className="p-6">
          <div className="flex items-center justify-center w-16 h-16 bg-red-100 rounded-full mx-auto mb-4">
            <XSVG className="w-8 h-8 text-red-600" />
          </div>

          <h3 className="text-xl font-bold text-gray-900 text-center mb-2">
            ¿Cancelar Examen?
          </h3>

          <p className="text-gray-600 text-center mb-6">
            Si cancelas ahora, perderás todo el progreso del examen actual. Esta
            acción no se puede deshacer.
          </p>

          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 py-3 px-4 rounded-xl font-medium transition-colors cursor-pointer"
            >
              Continuar Examen
            </button>
            <button
              onClick={onConfirm}
              className="flex-1 bg-red-600 hover:bg-red-700 text-white py-3 px-4 rounded-xl font-medium transition-colors cursor-pointer"
            >
              Sí, Cancelar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ModalCancelarExamen;
