import CardMateria from "../../components/CardMateria";
import { materiasInicio } from "../../data/materiasData";

export const Materias = () => {
  return (
    <div className="py-10 px-4 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-center mb-8">Materias</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {materiasInicio.map((materia) => (
          <CardMateria key={materia.id} materia={materia} />
        ))}
      </div>
    </div>
  );
};
