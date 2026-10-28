import { useParams } from "react-router-dom";
import { materiasInicio } from "../data/materiasData";
import MateriaNoEncontrada from "./MateriaNoEncontrada";
import ConfiguracionExamen from "./ConfiguracionExamen";

// Componete que muestra la informacion de la materia
// selecionado en la pagina de inicio
// información como nombre, descripcion y cantidad de preguntas
// Ademas incluye el componente ConfiguracionExamen
// que solo es para usuarios premium
// En caso no ser usuario premium, se muestra un boton de empezar
const CardMateriaExamen = () => {
  const { idMateria } = useParams();
  const materiaData = materiasInicio.find(
    (materia) => materia.id === parseInt(idMateria)
  );

  if (!materiaData) {
    return <MateriaNoEncontrada />;
  }
  return (
    <>
      <div className="mt-8">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            {materiaData.nombre}
          </h1>
          <p className="text-lg text-gray-600 leading-relaxed max-w-3xl mx-auto">
            {materiaData.descripcion}
          </p>
        </div>

        <div className="flex justify-center">
          <div className="bg-blue-50 rounded-xl p-6 text-center">
            <div className="text-3xl font-bold text-blue-600 mb-2">
              {materiaData.cantidadPreguntas}
            </div>
            <div className="text-sm font-medium text-blue-800">Disponibles</div>
          </div>
        </div>
      </div>

      <ConfiguracionExamen materia={materiaData} />
    </>
  );
};

export default CardMateriaExamen;
