import AtomSVG from "../assets/AtomSVG";

const GeminiFeedback = ({ feedback, isLoading }) => {
  if (isLoading) {
    return <div></div>;
  }

  if (!feedback) {
    return null;
  }

  const {
    respuesta_correcta_summary,
    analisis_oracion_terminos,
    evaluacion_opciones,
    resumen_final,
  } = feedback;

  return (
    <div className="mt-6 bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
      {/* Header con gradiente azul */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-4">
        <div className="flex items-center">
          <AtomSVG color="#FFFFFF" />
          <h3 className="text-xl font-bold text-white ml-3">
            Retroalimentación detallada
          </h3>
        </div>
      </div>

      {/* Contenido */}
      <div className="p-6 space-y-6">
        {respuesta_correcta_summary && (
          <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
            <div className="flex items-center mb-2">
              <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center mr-2">
                <svg
                  className="w-3 h-3 text-white"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={3}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>
              <h4 className="text-green-800 font-semibold">
                Respuesta Correcta
              </h4>
            </div>
            <p className="text-gray-700 text-base">
              {respuesta_correcta_summary}
            </p>
          </div>
        )}

        {analisis_oracion_terminos && (
          <div className="border border-gray-200 rounded-lg p-4">
            <h4 className="text-lg font-semibold text-gray-800 mb-3 flex items-center">
              <svg
                className="w-5 h-5 text-blue-600 mr-2"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
              Análisis de la Oración y Términos
            </h4>
            <div className="space-y-3">
              {analisis_oracion_terminos.map((item, index) => (
                <div key={index} className="flex items-start">
                  <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                  <div>
                    <span className="font-medium text-blue-700">
                      {item.termino}:
                    </span>
                    <span className="text-gray-600 ml-1">
                      {item.descripcion}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {evaluacion_opciones && (
          <div className="border border-gray-200 rounded-lg p-4">
            <h4 className="text-lg font-semibold text-gray-800 mb-3 flex items-center">
              <svg
                className="w-5 h-5 text-blue-600 mr-2"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                />
              </svg>
              Evaluación de las Opciones
            </h4>
            <div className="space-y-3">
              {evaluacion_opciones.map((item, index) => (
                <div
                  key={index}
                  className={`p-4 rounded-lg border ${
                    item.es_correcta
                      ? "bg-green-50 border-green-200"
                      : "bg-gray-50 border-gray-200"
                  }`}
                >
                  <div className="flex items-center mb-2">
                    <span
                      className={`font-semibold ${
                        item.es_correcta ? "text-green-700" : "text-gray-700"
                      }`}
                    >
                      Opción {item.opcion} {item.es_correcta && "(Correcta)"}
                    </span>
                  </div>
                  <p className="text-gray-600 text-sm">{item.evaluacion}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {resumen_final && (
          <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-center mb-2">
              <svg
                className="w-5 h-5 text-blue-600 mr-2"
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
              <h4 className="text-blue-800 font-semibold">En Resumen</h4>
            </div>
            <p className="text-gray-700">{resumen_final}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default GeminiFeedback;
