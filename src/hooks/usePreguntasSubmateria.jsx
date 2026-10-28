import { usePreguntasSubmateriaStore } from "../store/preguntasSubmateria.store";

const usePreguntasSubmateria = () => {
  const preguntasSubmaterias = usePreguntasSubmateriaStore(
    (state) => state.preguntasSubmaterias
  );

  const indiceDeLaPreguntaActual = usePreguntasSubmateriaStore(
    (state) => state.indiceDeLaPreguntaActual
  );

  const cargarSubmaterias = usePreguntasSubmateriaStore(
    (state) => state.cargarSubmaterias
  );

  const avanzarALaSiguientePregunta = usePreguntasSubmateriaStore(
    (state) => state.avanzarALaSiguientePregunta
  );

  const reiniciarExamen = usePreguntasSubmateriaStore(
    (state) => state.reiniciarExamen
  );

  const limpiarPreguntasLocalStorage = () =>
    localStorage.removeItem("preguntas-submateria");

  return {
    preguntasSubmaterias,
    indiceDeLaPreguntaActual,
    cargarSubmaterias,
    avanzarALaSiguientePregunta,
    reiniciarExamen,
    limpiarPreguntasLocalStorage,
  };
};

export default usePreguntasSubmateria;
