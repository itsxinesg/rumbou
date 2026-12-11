// Se conservan los valores internos para no alterar los filtros existentes.
export const DIFFICULTY_OPTIONS = [
 { value: "Facil", label: "Modo Chill", description: "Para empezar con calma" },
 { value: "Intermedio", label: "Modo Pro", description: "Sube el nivel" },
 { value: "Avanzado", label: "Modo Élite", description: "Desafío máximo" },
];
export const getDifficultyLabel = (value) => DIFFICULTY_OPTIONS.find((item) => item.value === value)?.label || value;
