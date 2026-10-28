import CardMateria from "./CardMateria";
import { materiasInicio } from "../data/materiasData";

const CursosSection = () => {
  return (
    <section>
      <div className="container mx-auto px-4 py-8">
        <h2 className="text-center text-3xl font-bold mb-4 text-gray-950">
          Nuestras Materias
        </h2>
        <p className="text-xl text-gray-500 semi-bold max-w-2xl mx-auto">
          Practica con preguntas especializadas en cada área del conocimiento.
          Cada materia incluye explicaciones detalladas y retroalimentación
          personalizada para usuarios premium.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-8 mt-8">
          {materiasInicio.map((materia) => (
            <CardMateria
              key={materia.id}
              materia={{ ...materia, icono: <materia.icono /> }}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default CursosSection;
