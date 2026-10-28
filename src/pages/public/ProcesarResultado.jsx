import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import useResultadoExamen from "../../hooks/useResultadoExamen";
import useAuth from "../../hooks/useAuth";
import { guardarDatosExamenesDB } from "../../data/examanes";

const ProcesarResultado = () => {
  const navigate = useNavigate();
  const { userProfile } = useAuth();
  const [estado, setEstado] = useState("procesando");
  const [mensaje, setMensaje] = useState("Guardando tu examen...");

  const { respuestas, correctas, incorrectas, noRespondidas, datosExamen } =
    useResultadoExamen();

  useEffect(() => {
    const guardarYRedirigir = async () => {
      try {
        setEstado("procesando");
        setMensaje("Guardando tus respuestas...");

        // Validar que tenemos datos para guardar
        if (!respuestas || respuestas.length === 0) {
          throw new Error("No hay respuestas para guardar");
        }

        if (!userProfile) {
          throw new Error("Usuario no autenticado");
        }

        // Guardar en Supabase
        const resultado = await guardarDatosExamenesDB(
          respuestas,
          correctas,
          incorrectas,
          noRespondidas,
          datosExamen,
          userProfile
        );

        if (resultado.success) {
          setEstado("exito");
          setMensaje("¡Examen guardado exitosamente!");

          // Redirigir después de mostrar éxito
          setTimeout(() => {
            navigate("/examen/resultados", { replace: true });
          }, 1500);
        } else {
          throw new Error(resultado.message || "Error al guardar examen");
        }
      } catch (error) {
        console.error("Error guardando examen:", error);
        setEstado("error");
        setMensaje("Redirigiendo a los resultados.");

        // Redirigir incluso con error después de un tiempo
        setTimeout(() => {
          navigate("/examen/resultados", { replace: true });
        }, 3000);
      }
    };

    guardarYRedirigir();
  }, []);

  return (
    <div className="container mx-auto px-4 py-16">
      <div className="max-w-md mx-auto text-center">
        {estado === "procesando" && (
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
        )}

        {estado === "exito" && (
          <div className="text-green-500 text-4xl mb-4">✓</div>
        )}

        {estado === "error" && (
          <div className="text-green-500 text-4xl mb-4">✓</div>
        )}

        <h2 className="text-xl font-semibold mb-4">
          {estado === "procesando" && "Procesando examen..."}
          {estado === "exito" && "¡Listo!"}
          {estado === "error" && "!Listo!"}
        </h2>

        <p className="text-gray-600">{mensaje}</p>
      </div>
    </div>
  );
};

export default ProcesarResultado;
