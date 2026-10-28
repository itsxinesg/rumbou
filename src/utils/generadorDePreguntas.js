import supabaseCliente from "../supabase/supabase";

/**
 * 1. Genera el texto de las preguntas (vía Edge Function con rotación de modelos)
 */
export const generateQuestionsJSON = async (
  materia,
  subMateria,
  nivel,
  cantidad = 20,
) => {
  try {
    const { data, error } = await supabaseCliente.functions.invoke(
      "gemini-ai",
      {
        body: {
          action: "generate-questions-batch",
          payload: { materia, subMateria, nivel, cantidad },
        },
      },
    );

    if (error) throw error;
    return data?.data || [];
  } catch (error) {
    console.error("❌ Error invocando generate-questions-batch:", error);
    return [];
  }
};

/**
 * 2. Genera imagen con Imagen 3.0 (vía Edge Function)
 */
export const generateImageFromPrompt = async (prompt) => {
  try {
    const { data, error } = await supabaseCliente.functions.invoke(
      "gemini-ai",
      {
        body: {
          action: "generate-image",
          payload: { prompt },
        },
      },
    );

    if (error) return null;
    return data?.data || null;
  } catch (error) {
    console.error("Error imagen:", error);
    return null;
  }
};

/**
 * 3. Subida a Supabase (Igual que antes)
 */
export const uploadImageToSupabase = async (base64Data) => {
  try {
    const byteCharacters = atob(base64Data);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const blob = new Blob([new Uint8Array(byteNumbers)], { type: "image/png" });
    const fileName = `ia_${Date.now()}_${Math.random()
      .toString(36)
      .substring(2)}.png`;

    const { error } = await supabaseCliente.storage
      .from("imagenes")
      .upload(`preguntas/${fileName}`, blob, { contentType: "image/png" });

    if (error) throw error;
    const { data } = supabaseCliente.storage
      .from("imagenes")
      .getPublicUrl(`preguntas/${fileName}`);
    return data.publicUrl;
  } catch (error) {
    return null;
  }
};

/**
 * 4. Guardar en BD (Igual que antes)
 */
const saveQuestionToDatabase = async (q, subId, nivel) => {
  let url = null;
  if (q.requiere_imagen && q.prompt_imagen) {
    const b64 = await generateImageFromPrompt(q.prompt_imagen);
    if (b64) url = await uploadImageToSupabase(b64);
  }

  const { data: preg, error: errP } = await supabaseCliente
    .from("preguntas")
    .insert({
      sub_materia_id: subId,
      enunciado: q.enunciado,
      nivel,
      grafico_url: url,
    })
    .select("id_pregunta")
    .single();

  if (errP || !preg) return false;

  const opts = q.options.map((o) => ({
    pregunta_id: preg.id_pregunta,
    texto_opcion: o.texto_opcion,
    es_correcta: o.es_correcta,
  }));

  await supabaseCliente.from("opciones").insert(opts);
  return true;
};

/**
 * 5. ORQUESTADOR GLOBAL (Ligeramente ajustado para logs)
 */
export const processGlobalGeneration = async (nivel, setLog) => {
  try {
    setLog("🚀 Iniciando sistema multi-modelo...");

    const { data: materias } = await supabaseCliente
      .from("materias")
      .select("id_materia, nombre, sub_materias(id_sub_materia, nombre)");

    if (!materias) throw new Error("No hay materias");

    let total = 0;

    for (const materia of materias) {
      setLog(`📘 Materia: ${materia.nombre}`);
      for (const sub of materia.sub_materias) {
        setLog(`  📌 Tema: ${sub.nombre}`);

        // Dividimos 100 preguntas en 4 lotes de 25
        // Usar 25 es un buen número para los modelos "Lite"
        const LOTES = 4;
        const CANTIDAD = 25;

        for (let i = 1; i <= LOTES; i++) {
          setLog(`    ⏳ Generando lote ${i}/${LOTES} (${CANTIDAD} preg)...`);

          // AQUÍ OCURRE LA MAGIA DEL CAMBIO DE MODELO AUTOMÁTICO
          const preguntas = await generateQuestionsJSON(
            materia.nombre,
            sub.nombre,
            nivel,
            CANTIDAD,
          );

          if (preguntas.length > 0) {
            let guardadasLote = 0;
            for (const p of preguntas) {
              await saveQuestionToDatabase(p, sub.id_sub_materia, nivel);
              guardadasLote++;
            }
            total += guardadasLote;
            setLog(`    ✅ Guardadas ${guardadasLote} preguntas.`);
          } else {
            setLog(`    ⚠️ Lote ${i} vacío. Intentando siguiente...`);
          }

          // Pausa táctica de 2 segundos para liberar buffers de la API
          await new Promise((r) => setTimeout(r, 2000));
        }
      }
    }
    return { success: true, count: total };
  } catch (e) {
    setLog(`❌ Error: ${e.message}`);
    return { success: false };
  }
};

// ... (Tus imports y constantes de modelos anteriores siguen igual)

/**
 * 6. GENERACIÓN ESPECÍFICA (Por Sub-Materia Seleccionada)
 * Esta función es la que usará tu nueva vista "GenerarAdmin".
 */
export const processSpecificGeneration = async (
  subMateriaId,
  nivel,
  cantidad,
  setLog,
) => {
  try {
    // 1. Validaciones
    if (cantidad > 100)
      throw new Error("El máximo es 100 preguntas por ejecución.");
    if (cantidad < 1) throw new Error("La cantidad mínima es 1.");

    setLog(`🔍 Obteniendo datos de la sub-materia ID: ${subMateriaId}...`);

    // 2. Obtener nombres reales de la BD
    const { data: subData, error: errSub } = await supabaseCliente
      .from("sub_materias")
      .select(
        `
        id_sub_materia, 
        nombre, 
        materias ( nombre )
      `,
      )
      .eq("id_sub_materia", subMateriaId)
      .single();

    if (errSub || !subData) throw new Error("Sub-materia no encontrada.");

    const materiaNombre = subData.materias.nombre;
    const subMateriaNombre = subData.nombre;

    setLog(
      `🚀 Iniciando generación: ${materiaNombre} > ${subMateriaNombre} (${cantidad} preguntas - ${nivel})`,
    );

    // 3. Estrategia de Lotes (Batching)
    // Aunque pidas 50, las pedimos de 20 en 20 para que Gemini no falle.
    let generatedCount = 0;
    const BATCH_SIZE = 20;
    const loops = Math.ceil(cantidad / BATCH_SIZE);

    for (let i = 0; i < loops; i++) {
      // Calculamos cuántas pedir en esta vuelta (el último lote puede ser menor a 20)
      const remaining = cantidad - generatedCount;
      const currentBatchSize = remaining > BATCH_SIZE ? BATCH_SIZE : remaining;

      setLog(
        `⚡ Generando lote ${i + 1}/${loops} (${currentBatchSize} preguntas)...`,
      );

      // Llamamos a la función principal (que ya incluye la rotación de modelos)
      const preguntas = await generateQuestionsJSON(
        materiaNombre,
        subMateriaNombre,
        nivel,
        currentBatchSize,
      );

      if (preguntas.length > 0) {
        for (const p of preguntas) {
          await saveQuestionToDatabase(p, subMateriaId, nivel); // Usamos tu función saveQuestionToDatabase existente
        }
        generatedCount += preguntas.length;
        setLog(`✅ Guardadas ${generatedCount}/${cantidad} preguntas.`);
      } else {
        setLog(`⚠️ El lote ${i + 1} falló o vino vacío.`);
      }

      // Pequeña pausa para evitar Rate Limit
      if (i < loops - 1) await new Promise((r) => setTimeout(r, 1500));
    }

    return { success: true, count: generatedCount };
  } catch (error) {
    console.error("Error específico:", error);
    setLog(`❌ Error: ${error.message}`);
    return { success: false, message: error.message };
  }
};
