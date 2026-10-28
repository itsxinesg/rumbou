import { useCallback, useEffect, useState } from "react";
import ClockSVG from "../../assets/ClockSVG";
import BotonCancelarExamen from "../../components/BotonCancelarExamen";
import useConfiguracionSimulacro from "../../hooks/useConfiguracionSimulacro";
import useSimulacroExamen from "../../hooks/useSimulacroExamen";
import { formatoDeTiempoRestante } from "../../utils/formatoDeTiempoRestante";
import { useNavigate } from "react-router-dom";
import useSimulacroResultado from "../../hooks/useSimulacroResultado";

const PremiumExamen = () => {
  const navigate = useNavigate();
  const {
    configuracionSimulacro,
    tiempoRestante,
    cargarTiempoRestante,
    eliminarConfiguracion,
    eliminarConfiguracionLocalStorage,
  } = useConfiguracionSimulacro();

  const {
    universidadNombre,
    anio,
    periodo,
    dificultad,
    modo,
    materia,
    submateria,
  } = configuracionSimulacro;

  // Obtenemos todas las funciones del Hook actualizado
  const {
    preguntasSimulacro,
    indiceDeLaPreguntaActual,
    avanzarALaSiguientePregunta,
    retrocederPregunta, // <--- Nuevo
    irAPregunta, // <--- Nuevo
    respuestasUsuario, // <--- Nuevo: Objeto con las respuestas { index: id_opcion }
    marcarRespuestaUsuario, // <--- Nuevo
    reiniciarExamen,
    limpiarPreguntasLocalStorage,
  } = useSimulacroExamen();

  const {
    guardarRespuesta,
    guardarCorrectas,
    guardarIncorrectas,
    guardarNoRespondidas,
    guardarDatosExamen,
  } = useSimulacroResultado();

  const [mostrarError, setMostrarError] = useState(false);
  const [examenFinalizado, setExamenFinalizado] = useState(false);

  const preguntaActualData = preguntasSimulacro[indiceDeLaPreguntaActual];
  const opcionesDeLaPregunta = preguntaActualData?.pregunta_json?.options || [];
  const cantidadDePreguntas = preguntasSimulacro.length;

  // 💡 LÓGICA CLAVE: La respuesta seleccionada viene del STORE, no de un estado local.
  // Si ya marcamos algo en esta pregunta (índice), lo recuperamos.
  const respuestaSeleccionada =
    respuestasUsuario[indiceDeLaPreguntaActual] || null;

  useEffect(() => {
    setMostrarError(false);
  }, [indiceDeLaPreguntaActual]);

  // Al hacer clic en una opción, guardamos en el Store inmediatamente
  const handleSeleccionarRespuesta = (idOpcion) => {
    marcarRespuestaUsuario(indiceDeLaPreguntaActual, idOpcion);
    if (mostrarError) setMostrarError(false);
  };

  // Función para los botones de la cuadrícula
  const handleNavegacionRapida = (index) => {
    irAPregunta(index);
  };

  // 💡 LÓGICA DE FINALIZACIÓN CORREGIDA
  // En lugar de procesar pregunta por pregunta al avanzar, procesamos TODO al final.
  // Esto evita errores al ir y volver.
  const procesarResultadosFinales = useCallback(
    (esPorTiempo = false) => {
      // Recorremos TODAS las preguntas del examen para ver qué respondió el usuario
      preguntasSimulacro.forEach((pregunta, index) => {
        const idOpcionMarcada = respuestasUsuario[index];
        const opciones = pregunta.pregunta_json.options;
        let respuestaObj = null;

        if (idOpcionMarcada) {
          const opcionSeleccionada = opciones.find(
            (op) => op.id_opcion === idOpcionMarcada
          );

          respuestaObj = {
            id_pregunta: pregunta.pregunta_json.id_pregunta,
            enunciado: pregunta.pregunta_json.enunciado,
            grafico_pregunta: pregunta.pregunta_json.grafico_url,
            materia: pregunta.pregunta_json.materia,
            submateria: pregunta.pregunta_json.sub_materia,
            nivel: pregunta.pregunta_json.nivel,
            opcion_seleccionada_id: idOpcionMarcada,
            opcion_seleccionada_texto: opcionSeleccionada?.texto_opcion,
            opcion_seleccionada_es_correcta: opcionSeleccionada?.es_correcta,
            opciones: opciones,
          };

          // Actualizamos contadores globales de resultados
          if (opcionSeleccionada?.es_correcta) guardarCorrectas();
          else guardarIncorrectas();
        } else {
          // El usuario no respondió esta pregunta
          respuestaObj = {
            id_pregunta: pregunta.pregunta_json.id_pregunta,
            enunciado: pregunta.pregunta_json.enunciado,
            grafico_pregunta: pregunta.pregunta_json.grafico_url,
            materia: pregunta.pregunta_json.materia,
            submateria: pregunta.pregunta_json.sub_materia,
            nivel: pregunta.pregunta_json.nivel,
            opcion_seleccionada_id: null,
            opcion_seleccionada_texto: null,
            opcion_seleccionada_es_correcta: false,
            opciones: opciones,
            no_respondida: true,
          };
          guardarNoRespondidas();
        }

        // Guardamos cada respuesta en el hook de resultados
        guardarRespuesta(respuestaObj);
      });

      // Guardamos la metadata del examen
      guardarDatosExamen({
        materia,
        submateria,
        dificultad,
        numeroTotalPreguntas: cantidadDePreguntas,
        duracion: configuracionSimulacro.duracion,
        tiempoRestante: tiempoRestante,
        finalizadoPorTiempo: esPorTiempo,
        modo: modo,
      });

      // Limpieza
      reiniciarExamen();
      eliminarConfiguracion();
      eliminarConfiguracionLocalStorage();
      limpiarPreguntasLocalStorage();

      setExamenFinalizado(true);
    },
    [
      preguntasSimulacro,
      respuestasUsuario,
      guardarRespuesta,
      guardarCorrectas,
      guardarIncorrectas,
      guardarNoRespondidas,
      guardarDatosExamen,
      materia,
      submateria,
      dificultad,
      cantidadDePreguntas,
      configuracionSimulacro,
      tiempoRestante,
      modo,
      reiniciarExamen,
      eliminarConfiguracion,
      eliminarConfiguracionLocalStorage,
      limpiarPreguntasLocalStorage,
    ]
  );

  const handleSiguientePregunta = () => {
    // Permitimos avanzar libremente
    avanzarALaSiguientePregunta();
  };

  const handleAnteriorPregunta = () => {
    // Permitimos retroceder libremente
    retrocederPregunta();
  };

  // Redirección al finalizar
  useEffect(() => {
    if (examenFinalizado) {
      navigate("/simulacro/procesar-resultado", { replace: true });
    }
  }, [examenFinalizado, navigate]);

  // Lógica del temporizador
  useEffect(() => {
    if (tiempoRestante > 0) {
      const minutero = setTimeout(() => {
        cargarTiempoRestante(tiempoRestante - 1);
      }, 1000);
      return () => clearTimeout(minutero);
    } else {
      // Si se acaba el tiempo y hay preguntas, finalizamos automáticamente
      if (preguntasSimulacro.length > 0 && !examenFinalizado) {
        procesarResultadosFinales(true);
      }
    }
  }, [
    tiempoRestante,
    preguntasSimulacro.length,
    examenFinalizado,
    cargarTiempoRestante,
    procesarResultadosFinales,
  ]);

  // Validaciones de carga
  if (examenFinalizado) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        Redirigiendo a resultados...
      </div>
    );
  }
  if (preguntasSimulacro.length === 0)
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        Cargando preguntas...
      </div>
    );
  if (!preguntaActualData)
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        Error cargando pregunta
      </div>
    );

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-4 md:text-center">
        Examen de {universidadNombre} - {periodo} {anio}
      </h1>
      <BotonCancelarExamen />

      <div className="flex items-center justify-center mt-6 md:mt-8 text-gray-600">
        <ClockSVG className="w-5 h-5 mr-2" />
        <span className="font-medium">
          {formatoDeTiempoRestante(tiempoRestante)}
        </span>
      </div>

      {/* --- INICIO: NAVEGACIÓN RÁPIDA (GRID) --- */}
      <div className="max-w-[1000px] mx-auto mt-6">
        <p className="text-sm font-semibold text-gray-700 mb-2">
          Navegación Rápida:
        </p>
        <div className="flex flex-wrap gap-2">
          {preguntasSimulacro.map((_, index) => {
            const esActual = index === indiceDeLaPreguntaActual;
            // Verificamos si hay una respuesta guardada en el store para este índice
            const estaRespondida =
              respuestasUsuario[index] !== undefined &&
              respuestasUsuario[index] !== null;

            let clases =
              "w-10 h-10 rounded-lg text-sm font-medium transition-all border cursor-pointer flex items-center justify-center ";

            if (esActual) {
              clases +=
                "bg-blue-600 text-white border-blue-600 scale-110 shadow-md";
            } else if (estaRespondida) {
              clases +=
                "bg-green-100 text-green-800 border-green-200 hover:bg-green-200";
            } else {
              clases +=
                "bg-white text-gray-600 border-gray-200 hover:bg-gray-50";
            }

            return (
              <button
                key={index}
                onClick={() => handleNavegacionRapida(index)}
                className={clases}
              >
                {index + 1}
              </button>
            );
          })}
        </div>
        <div className="flex gap-4 mt-2 text-xs text-gray-500">
          <span className="flex items-center">
            <div className="w-3 h-3 bg-blue-600 rounded mr-1"></div>Actual
          </span>
          <span className="flex items-center">
            <div className="w-3 h-3 bg-green-100 border border-green-200 rounded mr-1"></div>
            Respondida
          </span>
          <span className="flex items-center">
            <div className="w-3 h-3 bg-white border border-gray-200 rounded mr-1"></div>
            Pendiente
          </span>
        </div>
      </div>
      {/* --- FIN: NAVEGACIÓN RÁPIDA --- */}

      <div className="max-w-[1000px] mx-auto bg-white rounded-2xl shadow-lg p-8 mt-4">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-900">
            Pregunta {indiceDeLaPreguntaActual + 1} de {cantidadDePreguntas}
          </h2>
        </div>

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

          <div className="space-y-3">
            {opcionesDeLaPregunta.map((option) => {
              // Comparamos con la respuesta del STORE
              const isSelected = respuestaSeleccionada === option.id_opcion;
              return (
                <button
                  key={option.id_opcion}
                  onClick={() => handleSeleccionarRespuesta(option.id_opcion)}
                  className={`w-full text-left p-4 rounded-xl border-2 transition-all duration-200 ${
                    isSelected
                      ? "border-blue-500 bg-blue-50"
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
                      <span className="w-4 h-4 bg-blue-500 rounded-full"></span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {mostrarError && (
          <div className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg flex items-center">
            <span className="font-medium">
              Por favor, selecciona una opción o finaliza el examen.
            </span>
          </div>
        )}

        {/* --- BOTONES DE NAVEGACIÓN INFERIOR --- */}
        <div className="flex justify-between mt-8">
          <button
            onClick={handleAnteriorPregunta}
            disabled={indiceDeLaPreguntaActual === 0}
            className="px-6 py-3 rounded-xl font-medium transition-colors bg-gray-100 text-gray-700 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            Anterior
          </button>

          {indiceDeLaPreguntaActual === cantidadDePreguntas - 1 ? (
            <button
              onClick={() => procesarResultadosFinales(false)}
              className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-xl font-medium transition-colors cursor-pointer"
            >
              Finalizar Examen
            </button>
          ) : (
            <button
              onClick={handleSiguientePregunta}
              className="flex items-center bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-medium transition-colors cursor-pointer"
            >
              Siguiente
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default PremiumExamen;
