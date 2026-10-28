import { useCallback, useEffect, useState } from "react";
import { obtenerColorDeDificultad } from "../utils/obtenerColorDeDificultad";

const preguntasDelExamen = [];

const CardPreguntaExamen = ({
  preguntaActualExamen,
  numeroDePregunta,
  nivel,
  totalDePreguntas,
  avanzarALaSiguientePregunta,
  reiniciarExamen,
}) => {
  const [respuestaSeleccionada, setRespuestaSeleccionada] = useState(null);
  const [mostrarError, setMostrarError] = useState(false);
  const preguntaActual = preguntaActualExamen;
  const indiceDeLaPreguntaActual = numeroDePregunta;
  const dificultad = nivel;
  const cantidadDePreguntas = totalDePreguntas;
  // console.log("PREGUNTA ACTUAL");
  // console.log(preguntaActual);
  const { enunciado } = preguntaActual.pregunta_json;
  const opcionesDeLaPregunta = preguntaActual.pregunta_json.options;

  // useCallback para optimizar la función y evitar recreaciones innecesarias
  const handleSeleccionarRespuesta = useCallback(
    (idOpcion) => {
      console.log("Opcion seleccionada:", idOpcion);
      setRespuestaSeleccionada(idOpcion);

      // Ocultar error inmediatamente si el usuario selecciona una opción
      if (mostrarError) {
        setMostrarError(false);
      }
    },
    [mostrarError]
  );

  // useEffect para el timeout del error
  useEffect(() => {
    let timeoutId;

    if (mostrarError) {
      // Usar requestAnimationFrame para mejor rendimiento
      timeoutId = setTimeout(() => {
        setMostrarError(false);
      }, 5000);
    }

    return () => {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
    };
  }, [mostrarError]);

  const handleSiguientePregunta = useCallback(() => {
    // Verificación temprana para evitar procesamiento innecesario
    if (respuestaSeleccionada === null) {
      setMostrarError(true);
      return;
    }

    const opcionSeleccionada = opcionesDeLaPregunta.find(
      (opcion) => opcion.id_opcion === respuestaSeleccionada
    );

    if (opcionSeleccionada) {
      preguntasDelExamen.push({
        id_pregunta: preguntaActual.pregunta_json.id_pregunta,
        enunciado: preguntaActual.pregunta_json.enunciado,
        grafico_pregunta: preguntaActual.pregunta_json.grafico_pregunta,
        materia: preguntaActual.pregunta_json.materia,
        submateria: preguntaActual.pregunta_json.sub_materia,
        nivel: preguntaActual.nivel,
        opcion_seleccionada_id: respuestaSeleccionada,
        opcion_seleccionada_texto: opcionSeleccionada.texto_opcion,
        opcion_seleccionada_es_correcta: opcionSeleccionada.es_correcta,
      });
    }

    console.log("Preguntas examen:", preguntasDelExamen);

    // Resetear estados
    setRespuestaSeleccionada(null);
    setMostrarError(false);

    // Aquí deberías tener la lógica para avanzar a la siguiente pregunta
    avanzarALaSiguientePregunta();
  }, [respuestaSeleccionada, opcionesDeLaPregunta, preguntaActual]);

  const handleFinalizarExamen = () => {
    if (respuestaSeleccionada === null) {
      setMostrarError(true);
      return;
    }
    handleSiguientePregunta();
    console.log("Examen finalizado. Respuestas:", preguntasDelExamen);
    // Aquí puedes agregar la lógica para enviar las respuestas al servidor o procesarlas como necesites
    // Por ejemplo, podrías llamar a una función como enviarRespuestas(preguntasDelExamen);
    // Luego, reiniciar el examen si es necesario
    reiniciarExamen();
  };

  const opcionesRenderizadas = opcionesDeLaPregunta.map((option) => {
    const isSelected = respuestaSeleccionada === option.id_opcion;
    return (
      <button
        key={option.id_opcion}
        onClick={() => handleSeleccionarRespuesta(option.id_opcion)}
        className={`w-full text-left p-4 rounded-xl border-2 transition-all duration-200 ${
          isSelected
            ? "border-green-500 bg-green-50"
            : "border-gray-200 hover:border-blue-300 bg-white hover:bg-blue-50 cursor-pointer"
        }`}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <span className="text-gray-900">{option.texto_opcion}</span>
          </div>
          {isSelected && <span className="w-5 h-5 text-green-600">✓</span>}
        </div>
      </button>
    );
  });

  return (
    <div className="bg-white rounded-2xl shadow-lg p-8 mt-4">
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
        <h3 className="text-lg font-medium text-gray-900 mb-6">{enunciado}</h3>

        {/* Opciones */}
        <div className="space-y-3">{opcionesRenderizadas}</div>
      </div>

      {/* Mensaje de error */}
      {mostrarError && (
        <div className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg flex items-center">
          <span className="font-medium">Por favor, selecciona una opción.</span>
        </div>
      )}

      {/* Boton de siguiente */}
      {indiceDeLaPreguntaActual === cantidadDePreguntas - 1 ? (
        <button
          onClick={handleFinalizarExamen}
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
  );
};

export default CardPreguntaExamen;
