import { useSimulacroStore } from "../store/simulacro.store";

const useSimulacroExamen = () => {
  const preguntasSimulacro = useSimulacroStore(
    (state) => state.preguntasSimulacro
  );
  const indiceDeLaPreguntaActual = useSimulacroStore(
    (state) => state.indiceDeLaPreguntaActual
  );
  const respuestasUsuario = useSimulacroStore(
    (state) => state.respuestasUsuario
  );
  const cargarPreguntasSimulacro = useSimulacroStore(
    (state) => state.cargarPreguntasSimulacro
  );
  const irAPregunta = useSimulacroStore((state) => state.irAPregunta);
  const marcarRespuestaUsuario = useSimulacroStore(
    (state) => state.marcarRespuestaUsuario
  );
  const avanzarALaSiguientePregunta = useSimulacroStore(
    (state) => state.avanzarALaSiguientePregunta
  );
  const retrocederPregunta = useSimulacroStore(
    (state) => state.retrocederPregunta
  );

  const reiniciarExamen = useSimulacroStore((state) => state.reiniciarExamen);
  const limpiarPreguntasLocalStorage = () =>
    localStorage.removeItem("simulacro-examen");
  return {
    preguntasSimulacro,
    indiceDeLaPreguntaActual,
    respuestasUsuario,
    cargarPreguntasSimulacro,
    irAPregunta,
    marcarRespuestaUsuario,
    avanzarALaSiguientePregunta,
    retrocederPregunta,
    reiniciarExamen,
    limpiarPreguntasLocalStorage,
  };
};

export default useSimulacroExamen;
