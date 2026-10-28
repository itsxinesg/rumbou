import { useLocation, useNavigate } from "react-router-dom";
import TrophySVG from "../../assets/TrophySVG";
import CircleCheckBigSVG from "../../assets/CircleCheckBigSVG";
import { obtenerFormatoDeTiempoUtilizado } from "../../utils/formatoDeTiempoUtilizado";
import useResultadoExamen from "../../hooks/useResultadoExamen";
import { obtenerColorDeDificultad } from "../../utils/obtenerColorDeDificultad";
import CircleXSVG from "../../assets/CircleXSVG";

const ResultadosExamen = () => {
  localStorage.removeItem("preguntas-submateria");
  const {
    respuestas,
    datosExamen,
    correctas,
    incorrectas,
    noRespondidas,
    limpiarResultados,
    limpiarResultadosLocalStorage,
  } = useResultadoExamen();

  const score = Math.round(
    (correctas / datosExamen.numeroTotalPreguntas) * 100
  );

  const tiempoEmpleado = datosExamen.duracion * 60 - datosExamen.tiempoRestante;
  const respuestasIncorrectas = respuestas.filter(
    (result) => !result.opcion_seleccionada_es_correcta
  );

  const navigate = useNavigate();

  const handleVolverAlInicio = () => {
    limpiarResultados();
    limpiarResultadosLocalStorage();
    navigate("/", { replace: true });
  };

  const handleVerResultadosExamen = () => {
    navigate("/examen/visualizarintento");
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-4">
            <TrophySVG color="#3b82f6" alto="32" ancho="32" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Resultados del Examen
          </h1>
          <p className="text-gray-600">
            {datosExamen.materia} - {datosExamen.submateria} (
            {datosExamen.dificultad})
          </p>
        </div>

        {/* Estadísticas principales */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {/* Correctas */}
          <div className="bg-white rounded-2xl shadow-lg p-6 text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 bg-green-100 rounded-full mb-4">
              <CircleCheckBigSVG ancho="32" alto="32" color="#4caf50" />
            </div>
            <h3 className="text-sm font-medium text-gray-600 mb-2">
              Correctas
            </h3>
            <div className="text-3xl font-bold text-green-600">{correctas}</div>
          </div>

          {/* Incorrectas */}
          <div className="bg-white rounded-2xl shadow-lg p-6 text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 bg-red-100 rounded-full mb-4">
              <CircleXSVG
                ancho={24}
                alto={24}
                color="red"
                classes="text-red-600"
              />
            </div>
            <h3 className="text-sm font-medium text-gray-600 mb-2">
              Incorrectas
            </h3>
            <div className="text-3xl font-bold text-red-600">{incorrectas}</div>
          </div>

          {/* Puntaje */}
          <div className="bg-white rounded-2xl shadow-lg p-6 text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 bg-blue-100 rounded-full mb-4">
              <TrophySVG color="#2563EB" alto="24" ancho="24" />
            </div>
            <h3 className="text-sm font-medium text-gray-600 mb-2">Puntaje</h3>
            <div className="text-3xl font-bold">{score}%</div>
          </div>
        </div>

        {/* Información adicional */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Detalles del Examen
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <span className="text-gray-600">Total de preguntas:</span>
              <div className="font-semibold">
                {datosExamen.numeroTotalPreguntas}
              </div>
            </div>
            <div>
              <span className="text-gray-600">Tiempo empleado:</span>
              <div className="font-semibold">
                {obtenerFormatoDeTiempoUtilizado(tiempoEmpleado)}
              </div>
            </div>
            <div>
              <span className="text-gray-600">Respondidas:</span>
              <div className="font-semibold">{respuestas.length}</div>
            </div>
            <div>
              <span className="text-gray-600">Sin responder:</span>
              <div className="font-semibold">{noRespondidas}</div>
            </div>
          </div>
        </div>

        {/* Revisión de Preguntas Incorrectas */}
        {respuestasIncorrectas.length > 0 && (
          <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-6">
              Revisión de Preguntas Incorrectas
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 font-medium text-gray-600 text-sm">
                      PREGUNTA
                    </th>
                    <th className="text-left py-3 px-4 font-medium text-gray-600 text-sm">
                      TU RESPUESTA
                    </th>
                    <th className="text-left py-3 px-4 font-medium text-gray-600 text-sm">
                      RESULTADO
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {respuestasIncorrectas.map((question, index) => {
                    // Para tu estructura actual, la respuesta del usuario está en opcion_seleccionada_texto
                    return (
                      <tr
                        key={question.id_pregunta || index}
                        className="border-b border-gray-100"
                      >
                        <td className="py-4 px-4 text-sm">
                          <div className="text-gray-900 font-medium mb-1">
                            {question.enunciado || "Pregunta sin enunciado"}
                          </div>
                        </td>
                        <td className="py-4 px-4 text-sm">
                          <span className="text-red-600 font-medium">
                            {question.opcion_seleccionada_texto ||
                              "Sin respuesta"}
                          </span>
                        </td>
                        <td className="py-4 px-4 text-sm">
                          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
                            Incorrecta
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Botones de acción */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button
            onClick={handleVerResultadosExamen}
            className="inline-flex items-center justify-center bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-medium transition-colors cursor-pointer"
          >
            Ver Revisión Completa
          </button>

          <button
            onClick={handleVolverAlInicio}
            className="inline-flex items-center justify-center bg-gray-600 hover:bg-gray-700 text-white px-6 py-3 rounded-xl font-medium transition-colors cursor-pointer"
          >
            Volver al Inicio
          </button>
        </div>

        {/* Mensaje motivacional */}
        <div className="text-center mt-8">
          <div className="bg-blue-50 rounded-xl p-6 max-w-2xl mx-auto">
            <h4 className="font-semibold text-blue-900 mb-2">
              {score >= 80
                ? "¡Excelente trabajo!"
                : score >= 60
                ? "¡Buen esfuerzo!"
                : "¡Sigue practicando!"}
            </h4>
            <p className="text-blue-800 text-sm">
              {score >= 80
                ? "Has demostrado un dominio sólido de la materia. ¡Continúa así!"
                : score >= 60
                ? "Tienes una buena base. Revisa las preguntas incorrectas para mejorar."
                : "Cada intento es una oportunidad de aprender. Revisa el material y vuelve a intentarlo."}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResultadosExamen;
