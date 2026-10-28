import { useNavigate } from "react-router-dom";

const PresentacionSection = () => {
  const navigate = useNavigate();
  const handleNavegarPremium = () => {
    navigate("/premium");
  };
  // bg-gradient-to-r from-sky-500 to-emerald-500 -> color de fondo
  return (
    <section>
      <div className="container mx-auto px-4 grid grid-cols-1 md:grid-cols-2 gap-8 py-8">
        <div>
          <h1 className="text-center md:text-left text-4xl sm:text-5xl lg:text-6xl font-bold mb-4 text-gray-950">
            Rumbo<span>U</span>
          </h1>
          <p className="text-center md:text-left text-2xl sm:text-2xl md:text-3xl text-black/90 font-semibold">
            Estudia a tu ritmo, llega a tu meta.
          </p>
          <p className="mt-4 text-gray-500 text-xl">
            La plataforma web de entrenamiento para prepararte hacia el examen
            de ingreso universitario. Practica con miles de preguntas, recibe
            retroalimentación inteligente y alcanza tus metas académicas.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start mt-6">
            <button className="bg-gray-900 hover:bg-gray-700 text-white px-6 py-3 rounded-lg font-medium transition-colors cursor-pointer">
              Ver Cursos
            </button>
            <button
              onClick={handleNavegarPremium}
              className="bg-blue-500 text-white px-4 py-3 rounded-lg hover:bg-blue-600 transition-colors font-medium hover:cursor-pointer"
            >
              Obtener Premium
            </button>
          </div>
        </div>
        <div>
          <img
            className="w-full h-auto rounded-2xl shadow-lg"
            src="https://st3.depositphotos.com/1000975/19509/i/450/depositphotos_195094316-stock-photo-young-student-studying-over-internet.jpg"
            alt="Imagen de persona estudiando"
          />
        </div>
      </div>
    </section>
  );
};

export default PresentacionSection;
