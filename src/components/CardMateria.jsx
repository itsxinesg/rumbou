import { Link } from "react-router-dom";

const CardMateria = ({ materia }) => {
  const {
    color,
    icono,
    nombre,
    subMaterias,
    cantidadPreguntas,
    nivel,
    ruta,
    premium,
  } = materia;
  return (
    <div
      className="bg-white rounded-lg shadow-md p-4 transition-all duration-300 hover:-translate-y-1
          bg-gradient-card border-0"
    >
      {/* card header */}
      <div
        className={`w-16 h-16 rounded-lg flex items-center justify-center mb-0 ${color}`}
      >
        {/* SVG icon */}
        {icono}
      </div>
      <p className="font-semibold tracking-tight text-xl mt-4">{nombre}</p>
      <p className="text-gray-500 text-sm leading-relaxed mt-2">
        {subMaterias}
      </p>
      {/* card content */}
      <div>
        <div className="flex justify-between items-center mt-4">
          <span className="text-gray-500 text-sm leading-relaxed mt-0 md:mt-2">
            {cantidadPreguntas}
          </span>
          <span className="inline-flex items-center rounded-full border-0 mt-0 md:mt-2 px-3 py-0.5 text-xs font-semibold bg-gray-100 text-gray-800">
            {nivel}
          </span>
        </div>
        <Link
          to={premium ? "/simulacro" : ruta}
          className="mt-4 inline-block w-full text-center bg-blue-500 text-white py-2 px-4 rounded hover:bg-blue-600 transition duration-300"
        >
          {premium ? "Premium" : "Practicar Ahora"}
        </Link>
      </div>
    </div>
  );
};

export default CardMateria;
