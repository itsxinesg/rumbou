import { useConfiguracionExamenStore } from "../store/configuracionExamen.store";

const useConfiguracionExamen = () => {
  const configuracionExamen = useConfiguracionExamenStore(
    (state) => state.configuracionExamen
  );

  const tiempoRestante = useConfiguracionExamenStore(
    (state) => state.tiempoRestante
  );

  const cargarConfiguracionExamen = useConfiguracionExamenStore(
    (state) => state.cargarConfiguracionExamen
  );

  const cargarTiempoRestante = useConfiguracionExamenStore(
    (state) => state.cargarTiempoRestante
  );

  const eliminarConfiguracion = useConfiguracionExamenStore(
    (state) => state.eliminarConfiguracion
  );

  const eliminarConfiguracionLocalStorage = () =>
    localStorage.removeItem("configuracion-examen");

  const verSiExisteConfiguracionExamen = () =>
    localStorage.getItem("configuracion-examen");

  return {
    configuracionExamen,
    tiempoRestante,
    cargarConfiguracionExamen,
    cargarTiempoRestante,
    eliminarConfiguracion,
    eliminarConfiguracionLocalStorage,
    verSiExisteConfiguracionExamen,
  };
};

export default useConfiguracionExamen;
