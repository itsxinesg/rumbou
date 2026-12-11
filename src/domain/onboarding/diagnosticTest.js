export const DIAGNOSTIC_QUESTIONS = [
 { question: "¿Cuánto es 15 + 27?", options: ["32", "42", "52", "45"], answer: 1 },
 { question: "¿Cuál es el resultado de 8 × 7?", options: ["54", "56", "64", "48"], answer: 1 },
 { question: "¿Qué palabra es un sustantivo?", options: ["Correr", "Azul", "Montaña", "Rápidamente"], answer: 2 },
 { question: "¿Cuál es el planeta conocido como planeta rojo?", options: ["Venus", "Marte", "Júpiter", "Saturno"], answer: 1 },
 { question: "¿Cuánto es 100 ÷ 4?", options: ["20", "25", "40", "50"], answer: 1 },
];
export const evaluateDiagnostic = (answers) => {
 const score = DIAGNOSTIC_QUESTIONS.reduce((total, q, i) => total + (answers[i] === q.answer ? 1 : 0), 0);
 return { score, total: DIAGNOSTIC_QUESTIONS.length, level: score <= 2 ? "Facil" : score <= 4 ? "Intermedio" : "Avanzado" };
};
