import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import useAuth from "../../hooks/useAuth";
import { DIAGNOSTIC_QUESTIONS, evaluateDiagnostic } from "../../domain/onboarding/diagnosticTest";
import { getDifficultyLabel } from "../../domain/exams/difficultyLabels";

const DiagnosticTest = () => {
  const { session } = useAuth();
  const navigate = useNavigate();
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);

  if (!session) return <Navigate to="/iniciar-sesion" replace />;

  const submit = (event) => {
    event.preventDefault();
    if (Object.keys(answers).length !== DIAGNOSTIC_QUESTIONS.length) return;
    const evaluation = evaluateDiagnostic(answers);
    setResult(evaluation);
    localStorage.setItem(`rumbou-diagnostic-done-${session.user.id}`, "true");
    localStorage.setItem(`rumbou-diagnostic-level-${session.user.id}`, evaluation.level);
  };

  return (
    <main className="min-h-[75vh] bg-slate-50 px-4 py-10">
      <section className="mx-auto max-w-3xl rounded-2xl bg-white p-6 shadow-lg sm:p-9">
        <p className="text-sm font-bold uppercase tracking-wide text-blue-600">Bienvenido a Rumbo U</p>
        <h1 className="mt-2 text-3xl font-extrabold text-gray-900">Tu test de inicio</h1>
        <p className="mt-3 text-gray-600">Responde estas preguntas para conocer tu punto de partida y recomendarte un nivel. No te preocupes: es solo diagnóstico.</p>
        {!result ? (
          <form onSubmit={submit} className="mt-8 space-y-7">
            {DIAGNOSTIC_QUESTIONS.map((item, index) => (
              <fieldset key={item.question} className="rounded-xl border border-gray-200 p-4">
                <legend className="px-2 font-semibold text-gray-900">{index + 1}. {item.question}</legend>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {item.options.map((option, optionIndex) => (
                    <label key={option} className={`flex cursor-pointer items-center gap-2 rounded-lg border p-3 ${answers[index] === optionIndex ? "border-blue-500 bg-blue-50" : "border-gray-200"}`}>
                      <input type="radio" name={`question-${index}`} checked={answers[index] === optionIndex} onChange={() => setAnswers((prev) => ({ ...prev, [index]: optionIndex }))} />
                      <span>{option}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            ))}
            <button disabled={Object.keys(answers).length !== DIAGNOSTIC_QUESTIONS.length} className="w-full rounded-xl bg-blue-600 px-6 py-3 font-bold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-300">Terminar test</button>
          </form>
        ) : (
          <div className="mt-8 rounded-xl bg-blue-50 p-6 text-center">
            <h2 className="text-2xl font-bold text-blue-900">¡Test completado!</h2>
            <p className="mt-2 text-lg text-blue-800">Tu resultado: {result.score} de {result.total}</p>
            <p className="mt-2 text-gray-700">Nivel recomendado: <strong>{getDifficultyLabel(result.level)}</strong></p>
            <button onClick={() => navigate("/", { replace: true })} className="mt-6 rounded-xl bg-blue-600 px-6 py-3 font-bold text-white hover:bg-blue-700">Ir a mi plataforma</button>
          </div>
        )}
      </section>
    </main>
  );
};
export default DiagnosticTest;
