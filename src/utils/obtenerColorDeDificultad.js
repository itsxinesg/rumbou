export const obtenerColorDeDificultad = (dificultad) => {
  switch (dificultad) {
    case "Fácil":
      return "bg-green-100 text-green-800";
    case "Intermedio":
      return "bg-yellow-100 text-yellow-800";
    case "Difícil":
      return "bg-red-100 text-red-800";
    default:
      return "bg-gray-100 text-gray-800";
  }
};
