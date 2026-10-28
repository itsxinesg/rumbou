import { useResultadoExamenStore } from "../store/resultadoExamen.store";

const useSimulacroResultado = () => {
  const respuestas = useResultadoExamenStore((state) => state.respuestas);
  const datosExamen = useResultadoExamenStore((state) => state.datosExamen);
  const correctas = useResultadoExamenStore((state) => state.correctas);
  const incorrectas = useResultadoExamenStore((state) => state.incorrectas);
  const noRespondidas = useResultadoExamenStore((state) => state.noRespondidas);
  const guardando = useResultadoExamenStore((state) => state.guardando);
  const error = useResultadoExamenStore((state) => state.error);

  const guardarRespuesta = useResultadoExamenStore(
    (state) => state.guardarRespuesta
  );

  const guardarDatosExamen = useResultadoExamenStore(
    (state) => state.guardarDatosExamen
  );

  const guardarCorrectas = useResultadoExamenStore(
    (state) => state.guardarCorrectas
  );

  const guardarIncorrectas = useResultadoExamenStore(
    (state) => state.guardarIncorrectas
  );

  const guardarNoRespondidas = useResultadoExamenStore(
    (state) => state.guardarNoRespondidas
  );

  const guardarExamenEnSupabase = useResultadoExamenStore(
    (state) => state.guardarExamenEnSupabase
  );

  const limpiarResultados = useResultadoExamenStore(
    (state) => state.limpiarResultados
  );

  const limpiarResultadosLocalStorage = () =>
    localStorage.removeItem("resultado-simulacro");

  return {
    respuestas,
    datosExamen,
    correctas,
    incorrectas,
    noRespondidas,
    guardando,
    error,
    guardarRespuesta,
    guardarDatosExamen,
    guardarCorrectas,
    guardarIncorrectas,
    guardarNoRespondidas,
    guardarExamenEnSupabase,
    limpiarResultados,
    limpiarResultadosLocalStorage,
  };
};

export default useSimulacroResultado;
