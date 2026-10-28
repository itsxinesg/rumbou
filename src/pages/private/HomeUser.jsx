import useAuth from "../../hooks/useAuth";
import CardMateria from "../../components/CardMateria";
import { materiasInicio } from "../../data/materiasData";

const UserHome = () => {
  const { userProfile } = useAuth();

  return (
    <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      <div className="mb-10">
        <h1 className="text-5xl font-extrabold text-gray-800">
          Hola, {userProfile?.nombre}!
        </h1>
        <p className="text-xl text-gray-600 mt-2">
          Es hora de ponerse a prueba. Elige una materia para comenzar.
        </p>
      </div>

      <div className="mb-10">
        <h2 className="text-2xl font-bold text-gray-700 mb-4 text-center">
          Materias
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-8 mt-8">
          {materiasInicio.map((materia) => (
            <CardMateria
              key={materia.id}
              materia={{ ...materia, icono: <materia.icono /> }}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default UserHome;
