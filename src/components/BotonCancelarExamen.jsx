import { useState } from "react";
import ModalCancelarExamen from "./ModalCancelarExamen";
import useConfiguracionExamen from "../hooks/useConfiguracionExamen";
import usePreguntasSubmateria from "../hooks/usePreguntasSubmateria";
import { useNavigate } from "react-router-dom";

const BotonCancelarExamen = () => {
  const navigate = useNavigate();
  const [mostrarModalCancelar, setMostrarModalCancelar] = useState(false);
  const { eliminarConfiguracion, eliminarConfiguracionLocalStorage } =
    useConfiguracionExamen();

  const { limpiarPreguntasLocalStorage, reiniciarExamen } =
    usePreguntasSubmateria();

  const abrirModalCancelar = () => setMostrarModalCancelar(true);

  const handleCancelarExamen = () => {
    // Lógica para cancelar el examen
    setMostrarModalCancelar(false);
    eliminarConfiguracion();
    reiniciarExamen();
    eliminarConfiguracionLocalStorage();
    limpiarPreguntasLocalStorage();
    navigate("/", { replace: true });
  };

  return (
    <>
      <button
        onClick={abrirModalCancelar}
        className="bg-red-600 hover:bg-red-700 text-white py-2 px-4 rounded-md cursor-pointer"
      >
        Cancelar Examen
      </button>
      {mostrarModalCancelar && (
        <ModalCancelarExamen
          isOpen={mostrarModalCancelar}
          onClose={() => setMostrarModalCancelar(false)}
          onConfirm={handleCancelarExamen}
        />
      )}
    </>
  );
};

export default BotonCancelarExamen;
