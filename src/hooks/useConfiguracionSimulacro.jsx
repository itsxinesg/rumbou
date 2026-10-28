import { useConfiguracionSimulacroStore } from "../store/configuracionSimulacro.store";

const useConfiguracionSimulacro = () => {
  const configuracionSimulacro = useConfiguracionSimulacroStore(
    (state) => state.configuracionSimulacro
  );

  const tiempoRestante = useConfiguracionSimulacroStore(
    (state) => state.tiempoRestante
  );

  const cargarConfiguracionSimulacro = useConfiguracionSimulacroStore(
    (state) => state.cargarConfiguracionSimulacro
  );

  const cargarTiempoRestante = useConfiguracionSimulacroStore(
    (state) => state.cargarTiempoRestante
  );

  const eliminarConfiguracion = useConfiguracionSimulacroStore(
    (state) => state.eliminarConfiguracion
  );

  const eliminarConfiguracionLocalStorage = () => {
    localStorage.removeItem("configuracion-simulacro");
  };

  return {
    configuracionSimulacro,
    tiempoRestante,
    cargarConfiguracionSimulacro,
    cargarTiempoRestante,
    eliminarConfiguracion,
    eliminarConfiguracionLocalStorage,
  };
};

export default useConfiguracionSimulacro;
