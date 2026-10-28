import AtomSVG from "../assets/AtomSVG";
import BookSVG from "../assets/BookSVG";
import CalculadoraSVG from "../assets/CalculadoraSVG";
import ClockSVG from "../assets/ClockSVG";
import HistoriaSVG from "../assets/HistoriaSVG";
import QuimicaSVG from "../assets/QuimicaSVG";

const materiasInicio = [
  {
    id: 1,
    nombre: "Matemáticas",
    descripcion:
      "Desarrolla tus habilidades matemáticas con ejercicios de álgebra, geometría, trigonometría y razonamiento lógico. Cada pregunta está diseñada para fortalecer tu comprensión conceptual y mejorar tu velocidad de resolución.",
    subMaterias: "Álgebra, geometría, trigonometría y razonamiento",
    opcionesSubMaterias: [
      "Álgebra",
      "Geometría",
      "Trigonometría",
      "Aritmética",
      "Razonamiento Lógico",
      "Razonamiento Matemático",
    ],
    icono: CalculadoraSVG,
    cantidadPreguntas: "100 Preguntas",
    nivel: "Facil",
    ruta: "/materias/1",
    color: "bg-blue-500",
    modo: "Entrenamiento",
    premium: false,
  },
  {
    id: 2,
    nombre: "Lenguaje",
    descripcion:
      "Mejora tu comprensión lectora, gramática y habilidades de redacción. Practica con textos diversos y ejercicios que fortalecen tu dominio del idioma español y tu capacidad de análisis textual.",
    subMaterias: "Comprensión lectora, gramática y redacción",
    opcionesSubMaterias: [
      "Aptitud Verbal",
      "Literatura",
      "Lenguaje",
      "Comprensión Lectora",
      "Gramática",
      "Redacción",
      "Ortografía",
    ],
    icono: BookSVG,
    cantidadPreguntas: "100 Preguntas",
    nivel: "Facil",
    ruta: "/materias/2",
    color: "bg-[#EC4899]",
    modo: "Entrenamiento",
    premium: false,
  },
  {
    id: 3,
    nombre: "Física",
    descripcion:
      "Domina los conceptos fundamentales de la física a través de problemas de mecánica, termodinámica, electromagnetismo y más. Cada ejercicio te ayudará a entender los principios que rigen el universo.",
    subMaterias: "Física",
    opcionesSubMaterias: ["Física"],
    icono: AtomSVG,
    cantidadPreguntas: "100 Preguntas",
    nivel: "Facil",
    ruta: "/materias/3",
    color: "bg-[#EF4444]",
    modo: "Entrenamiento",
    premium: false,
  },
  {
    id: 4,
    nombre: "Química",
    descripcion:
      "Explora el mundo de los átomos y moléculas con ejercicios de química general, orgánica e inorgánica. Fortalece tu comprensión de las reacciones químicas y los procesos moleculares.",
    subMaterias: "Química",
    opcionesSubMaterias: ["Química"],
    icono: QuimicaSVG,
    cantidadPreguntas: "100 Preguntas",
    nivel: "Facil",
    ruta: "/materias/4",
    color: "bg-[#10B981]",
    modo: "Entrenamiento",
    premium: false,
  },
  {
    id: 5,
    nombre: "Historia",
    descripcion:
      "Viaja a través del tiempo con ejercicios de historia universal, del Perú y América. Comprende los procesos históricos que han moldeado nuestro mundo actual.",
    subMaterias: "Historia universal, nacional, etc.",
    opcionesSubMaterias: [
      "Historia Universal",
      "Historia del Perú",
      "Historia de América",
      "Prehistoria",
      "Historia Contemporánea",
    ],
    icono: HistoriaSVG,
    cantidadPreguntas: "100 Preguntas",
    nivel: "Facil",
    ruta: "/materias/5",
    color: "bg-[#F59E0B]",
    modo: "Entrenamiento",
    premium: false,
  },
  {
    id: 6,
    nombre: "Examen Completo",
    descripcion: "Simulacros de diversas universidades",
    subMaterias: "Simulacros de diversas universidades",
    icono: ClockSVG,
    cantidadPreguntas: "20 Examenes",
    nivel: "Elige el examen",
    ruta: "/materias/6",
    color: "bg-indigo-500",
    modo: "Simulacro",
    premium: true,
  },
];

export { materiasInicio };
