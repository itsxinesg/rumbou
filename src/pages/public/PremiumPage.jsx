import { Check, Zap, BarChart3, Timer, Award } from "lucide-react";
import { Link } from "react-router-dom";

const features = [
  {
    icon: Zap,
    title: "Preguntas Ilimitadas",
    description:
      "Acceso completo a nuestra base de datos con más de 5,000 preguntas actualizadas.",
  },
  {
    icon: BarChart3,
    title: "Estadísticas Avanzadas",
    description:
      "Análisis detallado de tu progreso, fortalezas y áreas de mejora.",
  },
  {
    icon: Timer,
    title: "Simulacros Cronometrados",
    description:
      "Practica con condiciones reales de examen con cronómetro integrado.",
  },
  {
    icon: Award,
    title: "Certificados de Logros",
    description:
      "Obtén certificados oficiales al completar módulos y alcanzar metas.",
  },
];

const PremiumPage = () => {
  return (
    <div className="bg-gray-50">
      {/* Hero Section */}
      <div className="text-center py-16 md:py-24 px-4">
        <span className="text-sm font-bold text-blue-600 bg-blue-100 px-3 py-1 rounded-full">
          PREMIUM
        </span>
        <h1 className="mt-4 text-4xl md:text-5xl font-extrabold text-gray-900">
          Potencia Tu Preparación
        </h1>
        <p className="mt-4 max-w-2xl mx-auto text-lg text-gray-600">
          Desbloquea todo el potencial de RumboU con acceso premium.
          Herramientas avanzadas para garantizar tu éxito académico.
        </p>
      </div>

      {/* Features Section */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((feature, index) => (
            <div
              key={index}
              className="bg-white p-6 rounded-xl shadow-sm text-center"
            >
              <div className="mx-auto w-12 h-12 flex items-center justify-center bg-blue-100 rounded-full">
                <feature.icon className="w-6 h-6 text-blue-600" />
              </div>
              <h3 className="mt-4 text-lg font-bold text-gray-900">
                {feature.title}
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Pricing Section */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col lg:flex-row items-center justify-center gap-8">
          {/* Basic Plan */}
          <div className="w-full max-w-sm bg-white rounded-2xl shadow-lg border p-8">
            <h3 className="text-2xl font-bold text-gray-900">Básico</h3>
            <p className="mt-2 text-gray-500">Perfecto para comenzar.</p>
            <p className="mt-6 text-4xl font-extrabold text-gray-900">Gratis</p>
            <ul className="mt-6 space-y-3 text-gray-600">
              <li className="flex items-center">
                <Check className="w-5 h-5 text-green-500 mr-2" />
                Acceso limitado a preguntas
              </li>
              <li className="flex items-center">
                <Check className="w-5 h-5 text-green-500 mr-2" />5 materias
                disponibles
              </li>
              <li className="flex items-center">
                <Check className="w-5 h-5 text-green-500 mr-2" />
                Progreso básico
              </li>
            </ul>
            <button className="mt-8 w-full py-3 px-6 border border-gray-300 rounded-lg font-semibold text-gray-700 bg-gray-50 cursor-pointer">
              Plan Actual
            </button>
          </div>

          {/* Premium Plan (Highlighted) */}
          <div className="w-full max-w-sm bg-blue-600 text-white rounded-2xl shadow-2xl p-8 relative transform lg:scale-110">
            <span className="absolute top-0 -translate-y-1/2 left-1/2 -translate-x-1/2 bg-green-400 text-white text-xs font-bold px-3 py-1 rounded-full">
              MÁS POPULAR
            </span>
            <h3 className="text-2xl font-bold">Premium</h3>
            <p className="mt-2 text-blue-200">La experiencia completa.</p>
            <p className="mt-6 text-4xl font-extrabold">
              S/9.99
              <span className="text-lg font-medium text-blue-200">/mes</span>
            </p>
            <ul className="mt-6 space-y-3 text-blue-100">
              <li className="flex items-center">
                <Check className="w-5 h-5 mr-2" />
                Preguntas Ilimitadas
              </li>
              <li className="flex items-center">
                <Check className="w-5 h-5 mr-2" />
                Todas las materias y submaterias
              </li>
              <li className="flex items-center">
                <Check className="w-5 h-5 mr-2" />
                Estadísticas avanzadas
              </li>
              <li className="flex items-center">
                <Check className="w-5 h-5 mr-2" />
                Simulacros cronometrados
              </li>
              <li className="flex items-center">
                <Check className="w-5 h-5 mr-2" />
                Modo examen completo
              </li>
            </ul>
            <Link to="/pagos?plan=mensual" className="mt-8 block w-full py-3 px-6 text-center bg-white text-blue-600 rounded-lg font-semibold shadow-md hover:bg-gray-100 transition-colors">
              Elegir medio de pago
            </Link>
          </div>

          {/* Annual Plan */}
          <div className="w-full max-w-sm bg-white rounded-2xl shadow-lg border p-8">
            <h3 className="text-2xl font-bold text-gray-900">Anual</h3>
            <p className="mt-2 text-gray-500">El mejor valor.</p>
            <p className="mt-6 text-4xl font-extrabold text-gray-900">
              S/99.99
              <span className="text-lg font-medium text-gray-500">/año</span>
            </p>
            <ul className="mt-6 space-y-3 text-gray-600">
              <li className="flex items-center">
                <Check className="w-5 h-5 text-green-500 mr-2" />
                Todo lo de Premium
              </li>
              <li className="flex items-center">
                <Check className="w-5 h-5 text-green-500 mr-2" />2 meses gratis
              </li>
              <li className="flex items-center">
                <Check className="w-5 h-5 text-green-500 mr-2" />
                Material exclusivo
              </li>
            </ul>
            <Link to="/pagos?plan=anual" className="mt-8 block w-full py-3 px-6 text-center bg-blue-600 text-white rounded-lg font-semibold shadow-md hover:bg-blue-700 transition-colors relative">
              Elegir medio de pago
            </Link>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="bg-gradient-to-r from-blue-500 to-teal-400 rounded-2xl p-10 md:p-16 text-center">
          <h2 className="text-3xl font-bold text-white">
            ¿Listo para aprobar tu examen?
          </h2>
          <p className="mt-3 text-lg text-blue-100">
            Únete a miles de estudiantes que ya lograron ingresar a la
            universidad.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row justify-center items-center gap-4">
            <Link
              to="/register"
              className="px-8 py-3 font-semibold text-blue-600 bg-white rounded-lg shadow-md hover:bg-gray-100 transition-colors"
            >
              Comenzar Prueba Gratuita
            </Link>
            <Link
              to="#"
              className="px-8 py-3 font-semibold text-white border-2 border-white rounded-lg hover:bg-white/10 transition-colors"
            >
              Ver Demostración
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PremiumPage;
