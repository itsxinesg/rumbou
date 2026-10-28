export const obtenerRolIdDelModo = (modo) => {
  switch (modo) {
    case "Entrenamiento":
      return 1;
    case "Virtual":
      return 2;
    case "Real":
      return 3;
    default:
      return 0;
  }
};
