import imagenEstudiantes from "../../img/nosotros.jfif";

const Nosotros = () => {
  const valores = [
    {
      titulo: "Excelencia",
      descripcion:
        "Nos comprometemos a ofrecer recursos educativos de la más alta calidad, diseñados por expertos en cada materia.",
    },
    {
      titulo: "Innovación",
      descripcion:
        "Buscamos constantemente nuevas formas de mejorar nuestros servicios y adaptarnos a las necesidades cambiantes de los estudiantes.",
    },
    {
      titulo: "Accesibilidad",
      descripcion:
        "Creemos que la educación de calidad debe ser accesible para todos, por lo que ofrecemos opciones flexibles y asequibles.",
    },
    {
      titulo: "Apoyo",
      descripcion:
        "Brindamos apoyo personalizado a cada estudiante, ayudándolos a superar desafíos y alcanzar sus metas.",
    },
    {
      titulo: "Integridad",
      descripcion:
        "Actuamos con honestidad y transparencia en todas nuestras operaciones, manteniendo la confianza de nuestros estudiantes.",
    },
  ];

  return (
    <div className="bg-white text-gray-800 font-sans">
      {/* Hero Section */}
      <header
        className="relative bg-cover bg-center text-white py-40"
        style={{
          backgroundImage:
            "url('https://images.unsplash.com/photo-1522881193457-37ae97c905bf?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80')",
        }}
      >
        <div className="absolute inset-0 bg-gray-800 opacity-60"></div>
        <div className="relative container mx-auto text-center z-10">
          <h1 className="text-5xl md:text-6xl font-extrabold leading-tight mb-4">
            Sobre RumboU
          </h1>
          <p className="text-lg md:text-xl max-w-3xl mx-auto mb-8">
            RumboU es una plataforma educativa en línea dedicada a ayudar a los
            estudiantes a alcanzar sus metas académicas. Ofrecemos una amplia
            gama de recursos y herramientas para la preparación de exámenes
            universitarios.
          </p>
          <button className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-8 rounded-lg text-lg transition duration-300 transform hover:scale-105 cursor-pointer">
            Explorar Cursos
          </button>
        </div>
      </header>

      {/* Misión y Visión Section */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-6 md:px-12 flex flex-col md:flex-row items-center">
          <div className="md:w-1/2 mb-10 md:mb-0">
            <h2 className="text-4xl font-bold text-gray-800 mb-6">
              Nuestra Misión
            </h2>
            <p className="text-lg text-gray-600 mb-8 leading-relaxed">
              Empoderar a los estudiantes para que tengan éxito en sus exámenes
              universitarios y alcancen su máximo potencial académico. Nos
              esforzamos por proporcionar recursos educativos de alta calidad,
              accesibles y efectivos que se adapten a las necesidades
              individuales de cada estudiante.
            </p>
            <h2 className="text-4xl font-bold text-gray-800 mb-6">
              Nuestra Visión
            </h2>
            <p className="text-lg text-gray-600 leading-relaxed">
              Visualizamos un futuro donde todos los estudiantes,
              independientemente de su origen o circunstancias, tengan acceso a
              las herramientas y el apoyo necesarios para sobresalir en sus
              estudios. Aspiramos a ser la plataforma líder en preparación de
              exámenes universitarios, reconocida por nuestra excelencia
              académica y compromiso con el éxito estudiantil.
            </p>
          </div>
          <div className="md:w-1/2 md:pl-12">
            <img
              src={imagenEstudiantes} // Reemplaza con la ruta a tu imagen
              alt="Estudiantes estudiando juntos"
              className="rounded-2xl shadow-2xl w-full"
            />
          </div>
        </div>
      </section>

      {/* Valores Section */}
      <section className="py-20">
        <div className="container mx-auto px-6 text-center">
          <h2 className="text-4xl font-bold text-gray-800 mb-4">
            Nuestros Valores
          </h2>
          <p className="text-lg text-gray-600 mb-12 max-w-2xl mx-auto">
            Nos guiamos por valores fundamentales que definen nuestra cultura y
            compromiso.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {valores.map((valor, index) => (
              <div
                key={index}
                className="bg-white p-8 rounded-xl shadow-lg border border-gray-100 text-left"
              >
                <h3 className="text-2xl font-bold text-gray-800 mb-3">
                  {valor.titulo}
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  {valor.descripcion}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Historia Section */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-6 text-center">
          <h2 className="text-4xl font-bold text-gray-800 mb-4">
            Nuestra Historia
          </h2>
          <p className="text-lg text-gray-600 max-w-4xl mx-auto leading-relaxed">
            RumboU fue fundada en 2025 por un grupo de educadores apasionados
            con el objetivo de transformar la preparación de exámenes
            universitarios. Comenzamos con un pequeño equipo y una visión clara:
            crear una plataforma que realmente marcara la diferencia en la vida
            de los estudiantes. A lo largo de los años, hemos crecido y
            evolucionado, ampliando nuestra oferta de cursos y recursos, y
            llegando a miles de estudiantes en todo el país. Hoy en día, RumboU
            es un referente en la preparación de exámenes, y seguimos
            comprometidos con nuestra misión original: ayudar a los estudiantes
            a alcanzar sus sueños académicos.
          </p>
        </div>
      </section>
    </div>
  );
};

export default Nosotros;
