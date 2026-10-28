import { Link } from "react-router-dom";
import ArrowLeftSVG from "../../assets/ArrowLeftSVG";
import CardMateriaExamen from "../../components/CardMateriaExamen";

const MateriaExamen = () => {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center mb-8">
        <Link
          to="/"
          className="flex items-center text-gray-600 hover:text-gray-900 transition-colors mr-4"
        >
          <ArrowLeftSVG />
          Volver a materias
        </Link>
      </div>
      <CardMateriaExamen />
    </div>
  );
};

export default MateriaExamen;
