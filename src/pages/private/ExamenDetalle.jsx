import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { obtenerExamenPorId } from "../../supabase/examenes";
import ArrowLeftSVG from "../../assets/ArrowLeftSVG";
import CircleXSVG from "../../assets/CircleXSVG";
import CircleCheckBigSVG from "../../assets/CircleCheckBigSVG";
import GeminiFeedback from "../../components/GeminiFeedback";
import { GoogleGenerativeAI } from "@google/generative-ai";

const ExamenDetalle = () => {
  const { id } = useParams();
  const examenId = parseInt(id);
  const navigate = useNavigate();
  const [preguntaActual, setPreguntaActual] = useState(0);
  const [feedback, setFeedback] = useState(null);
  const [isLoadingFeedback, setIsLoadingFeedback] = useState(false);
  const [geminiError, setGeminiError] = useState(null);
  const [showFeedbackButton, setShowFeedbackButton] = useState(true);

  const genAI = new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY);

  const {
    data: examen,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["examenDetalle", examenId],
    // Asegúrate de que `id` sea tratado como un número si es necesario
    queryFn: () => obtenerExamenPorId(examenId),
    enabled: !!examenId && examenId > 0, // Asegura que solo se ejecute si es un número válido

    // Agregar persistencia y reintentos (opcional pero recomendado)
    gcTime: 1000 * 60 * 30, // Mantener en caché por 30 minutos
    retry: 1, // Intentar una vez más si falla
  });

  // 2. 💡 Reemplazar la condición de carga
  if (isLoading) {
    // isLoading ya cubre el estado de carga inicial y re-fetch
    return <div>Cargando...</div>;
  }

  if (isError) {
    // Manejo de errores (por ejemplo, 401 o 404)
    return (
      <div className="text-center p-10 text-red-600">
        Error al cargar el examen.
        <p className="text-sm text-gray-500">{error?.message}</p>
      </div>
    );
  }
  // Si la query es exitosa pero la data es null (examen no encontrado)
  if (!examen) {
    return (
      <div className="text-center p-10">
        Examen no encontrado o no autorizado.
      </div>
    );
  }

  const currentQuestionData = examen.detalle_examenes[preguntaActual];
  const currentPregunta = currentQuestionData.preguntas;

  const getCorrectAnswer = (pregunta) => {
    const opcionCorrecta = pregunta.opciones.find(
      (opcion) => opcion.es_correcta
    );
    return opcionCorrecta ? opcionCorrecta.texto_opcion : "No disponible";
  };

  const handlePreviousQuestion = () => {
    setPreguntaActual(preguntaActual - 1);
    setFeedback(null);
    setShowFeedbackButton(true);
  };

  const handleNextQuestion = () => {
    setPreguntaActual(preguntaActual + 1);
    setFeedback(null);
    setShowFeedbackButton(true);
  };

  const handleBackToResults = () => {
    navigate(-1);
  };

  const getFeedbackFromGemini = async () => {
    setIsLoadingFeedback(true);
    setGeminiError(null);
    setFeedback(null);
    setShowFeedbackButton(false);

    try {
      const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
      const prompt = `
      Analiza la siguiente pregunta de examen que fue respondida incorrectamente y proporciona una explicación detallada en formato JSON.

      Pregunta:
      - Enunciado: "${currentPregunta.enunciado}"
      - Opciones: ${JSON.stringify(
        currentPregunta.opciones.map((op) => `"${op.texto_opcion}"`)
      )}
      - Respuesta Correcta: "${getCorrectAnswer(currentPregunta)}"
      - Respuesta del Usuario: "${
        currentPregunta.opciones.find(
          (op) => op.id_opcion === currentQuestionData.id_opcion_marcada
        )?.texto_opcion || "No respondida"
      }"

      El JSON de salida debe tener la siguiente estructura:
      {
        "respuesta_correcta_summary": "Un resumen conciso de por qué la opción correcta es la mejor.",
        "analisis_oracion_terminos": [
          {
            "termino": "Término 1",
            "descripcion": "Análisis del primer término o parte de la oración."
          }
        ],
        "evaluacion_opciones": [
          {
            "opcion": "Texto de la Opción A",
            "evaluacion": "Análisis detallado de por qué esta opción es correcta o incorrecta.",
            "es_correcta": true
          }
        ],
        "resumen_final": "Un párrafo final que resume el concepto clave y refuerza el aprendizaje."
      }

      Asegúrate de que el JSON sea válido y no contenga caracteres extraños ni saltos de línea dentro de los strings.
      `;

      const result = await model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();

      const jsonMatch = text.match(/\{.*\}/s);
      if (!jsonMatch) {
        throw new Error("No se encontró un JSON válido en la respuesta.");
      }

      const parsedFeedback = JSON.parse(jsonMatch[0]);
      setFeedback(parsedFeedback);
    } catch (queryError) {
      console.error("Error getting feedback from Gemini:", queryError);
      setGeminiError("Hubo un error al obtener la retroalimentación.");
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
            Volver a Mi Progreso
          </button>
        </div>

        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Revisión del Examen
          </h1>
          <p className="text-gray-600">
            {currentPregunta.sub_materias.materias.nombre} -{" "}
            {currentPregunta.sub_materias.nombre} ({currentPregunta.nivel})
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900">
              Pregunta {preguntaActual + 1} de {examen.detalle_examenes.length}
            </h2>
            <div className="flex items-center">
              {getQuestionStatusIcon(
                currentQuestionData.es_correcta,
                currentQuestionData.id_opcion_marcada
              )}
              <span
                className={`ml-2 px-3 py-1 rounded-full text-sm font-medium ${getQuestionStatusColor(
                  currentQuestionData.es_correcta,
                  currentQuestionData.id_opcion_marcada
                )}`}
              >
                {getQuestionStatusText(
                  currentQuestionData.es_correcta,
                  currentQuestionData.id_opcion_marcada
                )}
              </span>
            </div>
          </div>

          <div className="mb-8">
            <h3 className="text-lg font-medium text-gray-900 mb-6">
              {currentPregunta.enunciado}
            </h3>

            <div className="space-y-3">
              {currentPregunta.opciones.map((option) => {
                const isUserAnswer =
                  currentQuestionData.id_opcion_marcada === option.id_opcion;
                const isCorrectAnswer = option.es_correcta;

                let optionStyle = "border-gray-200 bg-white";
                let iconElement = null;

                if (isCorrectAnswer) {
                  optionStyle = "border-green-500 bg-green-50";
                  iconElement = (
                    <CircleCheckBigSVG color="#16A34A" alto="24" ancho="24" />
                  );
                }
                if (isUserAnswer && !isCorrectAnswer) {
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

            {/* Feedback and navigation buttons */}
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
                Pregunta {preguntaActual + 1} de{" "}
                {examen.detalle_examenes.length}
              </div>
            </div>

            <button
              onClick={handleNextQuestion}
              disabled={preguntaActual === examen.detalle_examenes.length - 1}
              className="flex items-center bg-blue-600 hover:bg-blue-700 disabled:bg-gray-50 disabled:text-gray-400 disabled:cursor-not-allowed text-white px-6 py-3 rounded-xl font-medium transition-colors cursor-pointer"
            >
              Siguiente Pregunta
            </button>
          </div>
        </div>

        {/* INICIO DE NAVEGACIÓN RÁPIDA */}
        <div className="mt-8 bg-white rounded-2xl shadow-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Navegación Rápida
          </h3>
          <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
            {examen.detalle_examenes.map((detalle, index) => (
              <button
                key={index}
                onClick={() => {
                  setPreguntaActual(index);
                  setFeedback(null); // Limpiar feedback de Gemini al cambiar
                  setGeminiError(null); // Limpiar errores
                  setShowFeedbackButton(true); // Mostrar botón nuevamente
                  window.scrollTo({ top: 0, behavior: "smooth" }); // Opcional: subir al inicio
                }}
                className={`w-10 h-10 rounded-lg text-sm font-medium transition-colors ${
                  index === preguntaActual
                    ? "bg-blue-600 text-white"
                    : detalle.es_correcta
                    ? "bg-green-100 text-green-800 hover:bg-green-200"
                    : detalle.id_opcion_marcada
                    ? "bg-red-100 text-red-800 hover:bg-red-200"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                } cursor-pointer`}
              >
                {index + 1}
              </button>
            ))}
          </div>

          {/* Leyenda de colores */}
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
        {/* FIN DE NAVEGACIÓN RÁPIDA */}
      </div>
    </div>
  );
};

export default ExamenDetalle;
