import { useCallback, useEffect, useState } from "react";
import ClockSVG from "../../assets/ClockSVG";
import BotonCancelarExamen from "../../components/BotonCancelarExamen";
import useConfiguracionExamen from "../../hooks/useConfiguracionExamen";
import usePreguntasSubmateria from "../../hooks/usePreguntasSubmateria";
import { formatoDeTiempoRestante } from "../../utils/formatoDeTiempoRestante";
import { obtenerColorDeDificultad } from "../../utils/obtenerColorDeDificultad";
import { useNavigate } from "react-router-dom";
import useResultadoExamen from "../../hooks/useResultadoExamen";

const preguntasDelExamen = [];

const PaginaExamen = () => {
  const navigate = useNavigate();
  const {
    configuracionExamen,
    tiempoRestante,
    cargarTiempoRestante,
    eliminarConfiguracion,
    eliminarConfiguracionLocalStorage,
  } = useConfiguracionExamen();
  const { materia, submateria, dificultad, modo } = configuracionExamen;

  const {
    preguntasSubmaterias,
    indiceDeLaPreguntaActual,
    avanzarALaSiguientePregunta,
    reiniciarExamen,
    limpiarPreguntasLocalStorage,
  } = usePreguntasSubmateria();
  const {
    guardarRespuesta,
    guardarCorrectas,
    guardarIncorrectas,
    guardarNoRespondidas,
    guardarDatosExamen,
  } = useResultadoExamen();
  const [respuestaSeleccionada, setRespuestaSeleccionada] = useState(null);
  const [mostrarError, setMostrarError] = useState(false);
  const [examenFinalizado, setExamenFinalizado] = useState(false);

  const preguntaActualData = preguntasSubmaterias[indiceDeLaPreguntaActual];
  const opcionesDeLaPregunta = preguntaActualData?.pregunta_json?.options || [];
  const cantidadDePreguntas = preguntasSubmaterias.length;

  // Resetear respuesta seleccionada cuando cambia la pregunta
  useEffect(() => {
    setRespuestaSeleccionada(null);
    setMostrarError(false);
  }, [indiceDeLaPreguntaActual]);

  const procesarPreguntaActual = useCallback(() => {
    if (preguntaActualData && preguntaActualData.pregunta_json) {
      // Si hay una respuesta seleccionada, procesarla normalmente
      if (respuestaSeleccionada !== null) {
        const opcionSeleccionada = opcionesDeLaPregunta.find(
          (opcion) => opcion.id_opcion === respuestaSeleccionada
        );

        if (opcionSeleccionada) {
          const respuesta = {
            id_pregunta: preguntaActualData.pregunta_json.id_pregunta,
            enunciado: preguntaActualData.pregunta_json.enunciado,
            grafico_pregunta: preguntaActualData.pregunta_json.grafico_url,
            materia: preguntaActualData.pregunta_json.materia,
            submateria: preguntaActualData.pregunta_json.sub_materia,
            nivel: preguntaActualData.pregunta_json.nivel,
            opcion_seleccionada_id: respuestaSeleccionada,
            opcion_seleccionada_texto: opcionSeleccionada.texto_opcion,
            opcion_seleccionada_es_correcta: opcionSeleccionada.es_correcta,
            opciones: preguntaActualData.pregunta_json.options,
          };
          preguntasDelExamen.push(respuesta);
          guardarRespuesta(respuesta);

          if (opcionSeleccionada.es_correcta) {
            guardarCorrectas();
          } else {
            guardarIncorrectas();
          }
        }
      } else {
        // Si no hay respuesta seleccionada, registrar como no respondida
        const preguntaNoRespondida = {
          id_pregunta: preguntaActualData.pregunta_json.id_pregunta,
          enunciado: preguntaActualData.pregunta_json.enunciado,
          grafico_pregunta: preguntaActualData.pregunta_json.grafico_url,
          materia: preguntaActualData.pregunta_json.materia,
          submateria: preguntaActualData.pregunta_json.sub_materia,
          nivel: preguntaActualData.pregunta_json.nivel,
          opcion_seleccionada_id: null,
          opcion_seleccionada_texto: null,
          opcion_seleccionada_es_correcta: false,
          opciones: preguntaActualData.pregunta_json.options,
          no_respondida: true,
        };
        preguntasDelExamen.push(preguntaNoRespondida);
        guardarRespuesta(preguntaNoRespondida);
        guardarNoRespondidas();
      }
    }
  }, [
    respuestaSeleccionada,
    opcionesDeLaPregunta,
    preguntaActualData,
    guardarRespuesta,
    guardarCorrectas,
    guardarIncorrectas,
    guardarNoRespondidas,
  ]);

  const procesarPreguntasRestantes = useCallback(() => {
    // Procesar todas las preguntas restantes como no respondidas
    // Comenzar desde la siguiente pregunta (indiceDeLaPreguntaActual + 1)
    for (let i = indiceDeLaPreguntaActual + 1; i < cantidadDePreguntas; i++) {
      const pregunta = preguntasSubmaterias[i];
      if (pregunta && pregunta.pregunta_json) {
        const preguntaNoRespondida = {
          id_pregunta: pregunta.pregunta_json.id_pregunta,
          enunciado: pregunta.pregunta_json.enunciado,
          grafico_pregunta: pregunta.pregunta_json.grafico_url,
          materia: pregunta.pregunta_json.materia,
          submateria: pregunta.pregunta_json.sub_materia,
          nivel: pregunta.pregunta_json.nivel,
          opcion_seleccionada_id: null,
          opcion_seleccionada_texto: null,
          opcion_seleccionada_es_correcta: false,
          opciones: pregunta.pregunta_json.options,
          no_respondida: true,
        };
        preguntasDelExamen.push(preguntaNoRespondida);
        guardarRespuesta(preguntaNoRespondida);
        guardarNoRespondidas();
      }
    }
  }, [
    indiceDeLaPreguntaActual,
    cantidadDePreguntas,
    preguntasSubmaterias,
    guardarRespuesta,
    guardarNoRespondidas,
  ]);

  const handleSeleccionarRespuesta = useCallback(
    (idOpcion) => {
      setRespuestaSeleccionada(idOpcion);

      // Ocultar error inmediatamente si el usuario selecciona una opción
      if (mostrarError) {
        setMostrarError(false);
      }
    },
    [mostrarError]
  );

  const handleSiguientePregunta = useCallback(() => {
    // Verificación temprana para evitar procesamiento innecesario
    if (respuestaSeleccionada === null && tiempoRestante > 0) {
      setMostrarError(true);
      return;
    }

    // Procesar la pregunta actual
    procesarPreguntaActual();

    // Resetear estados
    setRespuestaSeleccionada(null);
    setMostrarError(false);

    // Avanzar a la siguiente pregunta
    avanzarALaSiguientePregunta();
  }, [
    respuestaSeleccionada,
    tiempoRestante,
    procesarPreguntaActual,
    avanzarALaSiguientePregunta,
  ]);

  const handleFinalizarExamen = useCallback(
    (esPorTiempo = false) => {
      // Si no es por tiempo y no hay respuesta seleccionada, mostrar error
      if (
        !esPorTiempo &&
        respuestaSeleccionada === null &&
        tiempoRestante > 0
      ) {
        setMostrarError(true);
        return;
      }

      // Procesar la pregunta actual
      procesarPreguntaActual();

      // Si es por tiempo, procesar todas las preguntas restantes como no respondidas
      if (esPorTiempo && indiceDeLaPreguntaActual < cantidadDePreguntas - 1) {
        procesarPreguntasRestantes();
      }

      // Guardar datos del examen
      guardarDatosExamen({
        materia,
        submateria,
        dificultad,
        numeroTotalPreguntas: cantidadDePreguntas,
        duracion: configuracionExamen.duracion,
        tiempoRestante: tiempoRestante,
        finalizadoPorTiempo: esPorTiempo,
        modo: modo,
      });

      // Limpiar estados y almacenamiento
      reiniciarExamen();
      eliminarConfiguracion();
      eliminarConfiguracionLocalStorage();
      limpiarPreguntasLocalStorage();

      setExamenFinalizado(true);
    },
    [
      respuestaSeleccionada,
      tiempoRestante,
      procesarPreguntaActual,
      procesarPreguntasRestantes,
      indiceDeLaPreguntaActual,
      cantidadDePreguntas,
      guardarDatosExamen,
      materia,
      submateria,
      dificultad,
      configuracionExamen.duracion,
      reiniciarExamen,
      eliminarConfiguracion,
      eliminarConfiguracionLocalStorage,
      limpiarPreguntasLocalStorage,
    ]
  );

  useEffect(() => {
    if (examenFinalizado) {
      navigate("/examen/procesar-resultado", { replace: true });
    }
  }, [examenFinalizado, navigate]);

  // Calcular el tiempo restante y se actualizar cada segundo el tiempo
  useEffect(() => {
    if (tiempoRestante > 0) {
      const minutero = setTimeout(() => {
        cargarTiempoRestante(tiempoRestante - 1);
      }, 1000);
      return () => clearTimeout(minutero);
    } else {
      // Tiempo agotado - enviar examen automáticamente incluyendo preguntas no respondidas
      if (preguntasSubmaterias.length > 0 && !examenFinalizado) {
        handleFinalizarExamen(true);
      }
    }
  }, [
    tiempoRestante,
    preguntasSubmaterias.length,
    handleFinalizarExamen,
    cargarTiempoRestante,
    examenFinalizado,
  ]);

  // Si el examen está finalizado, mostrar loading o null mientras redirige
  if (examenFinalizado) {
    return (
      <div className="container mx-auto px-4 py-8">
        <p className="text-center mt-8 text-gray-600">
          Redirigiendo a resultados...
        </p>
      </div>
    );
  }

  // Verificar si hay preguntas cargadas
  if (preguntasSubmaterias.length === 0) {
    return (
      <div className="container mx-auto px-4 py-8">
        <p className="text-center mt-8 text-gray-600">Cargando preguntas...</p>
      </div>
    );
  }

  // Verificar si la pregunta actual existe
  if (!preguntaActualData) {
    return (
      <div className="container mx-auto px-4 py-8">
        <p className="text-center mt-8 text-red-600">
          Error: No se pudo cargar la pregunta actual.
        </p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-4 md:text-center">
        Examen de {materia} - {submateria ? submateria : ""} ({dificultad})
      </h1>
      <BotonCancelarExamen />
      <div className="flex items-center justify-center mt-6 md:mt-8 text-gray-600">
        <ClockSVG className="w-5 h-5 mr-2" />
        <span className="font-medium">
          {formatoDeTiempoRestante(tiempoRestante)}
        </span>
      </div>

      <div className="max-w-[1000px] mx-auto bg-white rounded-2xl shadow-lg p-8 mt-4">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-900">
            Pregunta {indiceDeLaPreguntaActual + 1} de {cantidadDePreguntas}
          </h2>
          <span
            className={`px-3 py-1 rounded-full text-sm font-medium ${obtenerColorDeDificultad(
              dificultad
            )}`}
          >
            {dificultad}
          </span>
        </div>

        {/* Pregunta */}
        <div className="mb-8">
          <h3 className="text-lg font-medium text-gray-900 mb-6">
            {preguntaActualData.pregunta_json.enunciado}
          </h3>

          {preguntaActualData.pregunta_json.grafico_url && (
            <div className="mb-6">
              <img
                className="max-w-full h-auto rounded-lg border"
                src={preguntaActualData.pregunta_json.grafico_url}
                alt="Gráfico de la pregunta"
              />
            </div>
          )}

          {/* Opciones */}
          <div className="space-y-3">
            {opcionesDeLaPregunta.map((option) => {
              const isSelected = respuestaSeleccionada === option.id_opcion;
              return (
                <button
                  key={option.id_opcion}
                  onClick={() => handleSeleccionarRespuesta(option.id_opcion)}
                  className={`w-full text-left p-4 rounded-xl border-2 transition-all duration-200 ${
                    isSelected
                      ? "border-blue-500 bg-green-50"
                      : "border-gray-200 hover:border-blue-300 bg-white hover:bg-blue-50 cursor-pointer"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <span className="text-gray-900">
                        {option.texto_opcion}
                      </span>
                    </div>
                    {isSelected && (
                      <span className="w-5 h-5 text-blue-600"></span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Mensaje de error */}
        {mostrarError && (
          <div className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg flex items-center">
            <span className="font-medium">
              Por favor, selecciona una opción.
            </span>
          </div>
        )}

        {/* Boton de siguiente */}
        {indiceDeLaPreguntaActual === cantidadDePreguntas - 1 ? (
          <button
            onClick={() => handleFinalizarExamen(false)}
            className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-xl font-medium transition-colors cursor-pointer"
          >
            Finalizar Examen
          </button>
        ) : (
          <button
            onClick={handleSiguientePregunta}
            className="flex items-center bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-medium transition-colors cursor-pointer"
          >
            Siguiente Pregunta
          </button>
        )}
      </div>
    </div>
  );
};

export default PaginaExamen;
