// Función para convertir una URL de imagen a un formato compatible con Gemini
export const urlToGenerativePart = async (url) => {
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error("No se pudo descargar la imagen");

    const blob = await response.blob();
    const base64EncodedDataPromise = new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result.split(",")[1]);
      reader.readAsDataURL(blob);
    });

    return {
      inlineData: {
        data: await base64EncodedDataPromise,
        mimeType: blob.type,
      },
    };
  } catch (error) {
    console.error("Error procesando imagen:", error);
    return null;
  }
};
