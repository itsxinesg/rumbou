import supabaseCliente from "../supabase/supabase";
import * as pdfjsLib from "pdfjs-dist";

pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

export const fileToGenerativePart = async (file) => {
  const base64EncodedDataPromise = new Promise((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result.split(",")[1]);
    reader.readAsDataURL(file);
  });
  return {
    inlineData: { data: await base64EncodedDataPromise, mimeType: file.type },
  };
};

export const extractQuestionsFromFiles = async (files) => {
  try {
    const imageParts = await Promise.all(
      files.map((file) => fileToGenerativePart(file)),
    );

    const { data, error } = await supabaseCliente.functions.invoke(
      "gemini-ai",
      {
        body: {
          action: "extract-questions",
          payload: { imageParts },
        },
      },
    );

    if (error) throw error;
    return data.data;
  } catch (error) {
    console.error("Error al extraer preguntas con IA:", error);
    throw new Error(
      "No se pudieron extraer las preguntas. Intenta con una imagen más clara.",
    );
  }
};

// Función reutilizable para ExamenDetalle, VisualizarIntentoExamen y VisualizarIntentoSimulacro
export const requestGeminiFeedback = async ({
  enunciado,
  opciones,
  respuestaCorrecta,
  respuestaUsuario,
  imagePart = null,
  imageFailed = false,
}) => {
  const { data, error } = await supabaseCliente.functions.invoke("gemini-ai", {
    body: {
      action: "get-feedback",
      payload: {
        enunciado,
        opciones,
        respuestaCorrecta,
        respuestaUsuario,
        imagePart,
        imageFailed,
      },
    },
  });

  if (error) throw error;
  return data.data;
};
