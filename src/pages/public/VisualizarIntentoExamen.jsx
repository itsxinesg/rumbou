import { useState } from "react";
import { useNavigate } from "react-router-dom";
import ArrowLeftSVG from "../../assets/ArrowLeftSVG";
import useResultadoExamen from "../../hooks/useResultadoExamen";
import CircleXSVG from "../../assets/CircleXSVG";
import CircleCheckBigSVG from "../../assets/CircleCheckBigSVG";
import GeminiFeedback from "../../components/GeminiFeedback";
import { requestGeminiFeedback } from "../../utils/ai";
import { urlToGenerativePart } from "../../utils/convertirImagen";

const VisualizarIntentoExamen = () => {
  const navigate = useNavigate();
  const { respuestas, datosExamen } = useResultadoExamen();

  const [preguntaActual, setPreguntaActual] = useState(0);
  const [feedback, setFeedback] = useState(null);
  const [isLoadingFeedback, setIsLoadingFeedback] = useState(false);
  const [error, setError] = useState(null);
  const [showFeedbackButton, setShowFeedbackButton] = useState(true); // Nuevo estado

  const currentQuestionData = respuestas[preguntaActual];

  const getCorrectAnswer = (pregunta) => {
    const opcionCorrecta = pregunta.opciones.find(
      (opcion) => opcion.es_correcta,
    );
    return opcionCorrecta ? opcionCorrecta.texto_opcion : "No disponible";
  };

  const handlePreviousQuestion = () => {
    setPreguntaActual(preguntaActual - 1);
    setFeedback(null);
    setError(null);
    setShowFeedbackButton(true); // Resetear el botón al cambiar pregunta
  };

  const handleNextQuestion = () => {
    setPreguntaActual(preguntaActual + 1);
    setFeedback(null);
    setError(null);
    setShowFeedbackButton(true); // Resetear el botón al cambiar pregunta
  };

  const handleBackToResults = () => {
    navigate(-1);
  };

  const getFeedbackFromGemini = async () => {
    setIsLoadingFeedback(true);
    setError(null);
    setFeedback(null);
    setShowFeedbackButton(false);

    try {
      let imagePart = null;
      let imageFailed = false;

      if (currentQuestionData.grafico_pregunta) {
        imagePart = await urlToGenerativePart(
          currentQuestionData.grafico_pregunta,
        );
        if (!imagePart) {
          console.warn("⚠️ La imagen no se pudo cargar.");
          imageFailed = true;
        }
      }

      const parsedFeedback = await requestGeminiFeedback({
        enunciado: currentQuestionData.enunciado,
        opciones: currentQuestionData.opciones.map((op) => op.texto_opcion),
        respuestaCorrecta: getCorrectAnswer(currentQuestionData),
        respuestaUsuario:
          currentQuestionData.opcion_seleccionada_texto || "No respondida",
        imagePart,
        imageFailed,
      });

      setFeedback(parsedFeedback);
    } catch (error) {
      console.error("Error getting feedback from Gemini:", error);
      setError("Hubo un error al obtener la retroalimentación.");
      setShowFeedbackButton(true);
    } finally {
      setIsLoadingFeedback(false);
    }
  };

  const getQuestionStatusIcon = (isCorrect, userAnswer) => {
    if (!userAnswer) {
      return <CircleXSVG color="#9CA3AF" ancho={24} alto={24} />;
    }
    return isCorrect ? (
      <CircleCheckBigSVG color="#16A34A" alto="24" ancho="24" />
    ) : (
      <CircleXSVG ancho={24} alto={24} color="red" classes="text-red-600" />
    );
  };

  const getQuestionStatusText = (isCorrect, userAnswer) => {
    if (!userAnswer) return "Sin responder";
    return isCorrect ? "Correcta" : "Incorrecta";
  };

  const getQuestionStatusColor = (isCorrect, userAnswer) => {
    if (!userAnswer) return "text-gray-600 bg-gray-100";
    return isCorrect
      ? "text-green-800 bg-green-100"
      : "text-red-800 bg-red-100";
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center mb-8">
          <button
            onClick={handleBackToResults}
            className="flex items-center text-gray-600 hover:text-gray-900 transition-colors mr-4 cursor-pointer"
          >
            <ArrowLeftSVG />
            Volver a Resultados
          </button>
        </div>

        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Revisión del Examen
          </h1>
          <p className="text-gray-600">
            {datosExamen.materia} - {datosExamen.submateria} (
            {datosExamen.dificultad})
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900">
              Pregunta {preguntaActual + 1} de {respuestas.length}
            </h2>
            <div className="flex items-center">
              {getQuestionStatusIcon(
                currentQuestionData.opcion_seleccionada_es_correcta,
                currentQuestionData.opcion_seleccionada_id,
              )}
              <span
                className={`ml-2 px-3 py-1 rounded-full text-sm font-medium ${getQuestionStatusColor(
                  currentQuestionData.opcion_seleccionada_es_correcta,
                  currentQuestionData.opcion_seleccionada_id,
                )}`}
              >
                {getQuestionStatusText(
                  currentQuestionData.opcion_seleccionada_es_correcta,
                  currentQuestionData.opcion_seleccionada_id,
                )}
              </span>
            </div>
          </div>

          <div className="mb-8">
            <h3 className="text-lg font-medium text-gray-900 mb-6">
              {currentQuestionData.enunciado}
            </h3>

            {currentQuestionData.grafico_pregunta && (
              <div className="mb-6">
                <img
                  className="max-w-full h-auto rounded-lg border"
                  src={currentQuestionData.grafico_pregunta}
                  alt="Gráfico de la pregunta"
                />
              </div>
            )}

            <div className="space-y-3">
              {currentQuestionData.opciones.map((option) => {
                const isUserAnswer =
                  currentQuestionData.opcion_seleccionada_id ===
                  option.id_opcion;
                const isCorrectAnswer = option.es_correcta;

                let optionStyle = "border-gray-200 bg-white";
                let iconElement = null;

                if (isCorrectAnswer && isUserAnswer) {
                  optionStyle = "border-green-500 bg-green-50";
                  iconElement = (
                    <CircleCheckBigSVG ancho="20" alto="20" color="#16A34A" />
                  );
                } else if (isCorrectAnswer && !isUserAnswer) {
                  optionStyle = "border-green-500 bg-green-50";
                  iconElement = (
                    <CircleCheckBigSVG color="#16A34A" alto="24" ancho="24" />
                  );
                } else if (isUserAnswer && !isCorrectAnswer) {
                  optionStyle = "border-red-500 bg-red-50";
                  iconElement = (
                    <CircleXSVG alto={20} ancho={20} color="#EF4444" />
                  );
                }

                return (
                  <div
                    key={option.id_opcion}
                    className={`w-full text-left p-4 rounded-xl border-2 ${optionStyle}`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <span className="text-gray-900">
                          {option.texto_opcion}
                        </span>
                      </div>
                      <div className="flex items-center space-x-2">
                        {isUserAnswer && !isCorrectAnswer && (
                          <span className="text-xs text-red-600 font-medium">
                            Tu respuesta
                          </span>
                        )}
                        {isCorrectAnswer && (
                          <span className="text-xs text-green-600 font-medium">
                            Respuesta correcta
                          </span>
                        )}
                        {iconElement}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {!currentQuestionData.opcion_seleccionada_id && (
              <div className="mt-6 p-4 bg-gray-50 rounded-xl">
                <div className="flex items-center">
                  <CircleXSVG color="#9CA3AF" ancho={20} alto={20} />
                  <span className="text-gray-600 text-sm">
                    No respondiste esta pregunta. La respuesta correcta es:{" "}
                    <strong>{getCorrectAnswer(currentQuestionData)}</strong>
                  </span>
                </div>
              </div>
            )}

            {currentQuestionData.opcion_seleccionada_id &&
              !currentQuestionData.opcion_seleccionada_es_correcta && (
                <div className="mt-6 p-4 bg-red-50 rounded-xl">
                  <div className="flex items-center">
                    <CircleXSVG color="#EF4444" ancho={20} alto={20} />
                    <span className="text-red-800 text-sm">
                      {" "}
                      Tu respuesta fue incorrecta. La respuesta correcta es:{" "}
                      <strong>{getCorrectAnswer(currentQuestionData)}</strong>
                    </span>
                  </div>
                </div>
              )}

            {currentQuestionData.opcion_seleccionada_es_correcta && (
              <div className="mt-6 p-4 bg-green-50 rounded-xl">
                <div className="flex items-center">
                  <CircleCheckBigSVG color="#16A34A" alto="24" ancho="24" />
                  <span className="text-green-800 text-sm">
                    ¡Correcto! Seleccionaste la respuesta correcta.
                  </span>
                </div>
              </div>
            )}

            {/* Botón de Retroalimentación - Solo se muestra si es necesario y no hay feedback */}
            {showFeedbackButton &&
              (!currentQuestionData.opcion_seleccionada_id ||
                !currentQuestionData.opcion_seleccionada_es_correcta) && (
                <div className="mt-6">
                  <button
                    onClick={getFeedbackFromGemini}
                    disabled={isLoadingFeedback}
                    className="flex items-center justify-center space-x-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 disabled:cursor-not-allowed text-white px-6 py-3 rounded-xl font-medium transition-colors cursor-pointer w-full sm:w-auto"
                  >
                    {isLoadingFeedback ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                        <span>Obteniendo retroalimentación...</span>
                      </>
                    ) : (
                      <>
                        <svg
                          className="w-5 h-5"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                          />
                        </svg>
                        <span>Obtener retroalimentación de IA</span>
                      </>
                    )}
                  </button>
                </div>
              )}

            {/* Mensaje de carga mejorado */}
            {isLoadingFeedback && (
              <div className="mt-6 p-6 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl">
                <div className="flex items-center justify-center space-x-4">
                  <div className="relative">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                    <div className="absolute inset-0 rounded-full border-2 border-blue-200 animate-ping"></div>
                  </div>
                  <div className="text-center">
                    <p className="text-blue-800 font-semibold text-lg">
                      💡 Generando retroalimentación inteligente
                    </p>
                    <p className="text-blue-600 text-sm mt-1">
                      Nuestra IA está analizando tu respuesta para darte una
                      explicación personalizada.
                    </p>
                  </div>
                </div>
              </div>
            )}

            <GeminiFeedback feedback={feedback} isLoading={isLoadingFeedback} />

            {error && (
              <div className="mt-6 p-4 bg-red-50 rounded-xl">
                <div className="flex items-center">
                  <CircleXSVG color="#EF4444" ancho={20} alto={20} />
                  <span className="text-red-800 text-sm">{error}</span>
                </div>
              </div>
            )}
          </div>

          <div className="flex justify-between items-center">
            <button
              onClick={handlePreviousQuestion}
              disabled={preguntaActual === 0}
              className="flex items-center bg-gray-100 hover:bg-gray-200 disabled:bg-gray-50 disabled:text-gray-400 disabled:cursor-not-allowed text-gray-700 px-6 py-3 rounded-xl font-medium transition-colors cursor-pointer"
            >
              Pregunta Anterior
            </button>

            <div className="text-center">
              <div className="text-sm text-gray-600">
                Pregunta {preguntaActual + 1} de {respuestas.length}
              </div>
            </div>

            <button
              onClick={handleNextQuestion}
              disabled={preguntaActual === respuestas.length - 1}
              className="flex items-center bg-blue-600 hover:bg-blue-700 disabled:bg-gray-50 disabled:text-gray-400 disabled:cursor-not-allowed text-white px-6 py-3 rounded-xl font-medium transition-colors cursor-pointer"
            >
              Siguiente Pregunta
            </button>
          </div>
        </div>

        <div className="mt-8 bg-white rounded-2xl shadow-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Navegación Rápida
          </h3>
          <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
            {respuestas.map((result, index) => (
              <button
                key={result.id_pregunta}
                onClick={() => {
                  setPreguntaActual(index);
                  setFeedback(null);
                  setError(null);
                  setShowFeedbackButton(true); // Resetear botón al navegar
                }}
                className={`w-10 h-10 rounded-lg text-sm font-medium transition-colors ${
                  index === preguntaActual
                    ? "bg-blue-600 text-white"
                    : result.opcion_seleccionada_es_correcta
                      ? "bg-green-100 text-green-800 hover:bg-green-200"
                      : result.opcion_seleccionada_id
                        ? "bg-red-100 text-red-800 hover:bg-red-200"
                        : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                {index + 1}
              </button>
            ))}
          </div>
          <div className="flex items-center justify-center space-x-6 mt-4 text-xs text-gray-600">
            <div className="flex items-center">
              <div className="w-3 h-3 bg-green-100 rounded mr-2"></div>
              Correcta
            </div>
            <div className="flex items-center">
              <div className="w-3 h-3 bg-red-100 rounded mr-2"></div>
              Incorrecta
            </div>
            <div className="flex items-center">
              <div className="w-3 h-3 bg-gray-100 rounded mr-2"></div>
              Sin responder
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VisualizarIntentoExamen;
