import { useState, useEffect } from "react";
import { extractQuestionsFromFiles } from "../../utils/ai";
import { Toaster, toast } from "sonner";
import {
  Trash2,
  Upload,
  FileText,
  Image as ImageIcon,
  Save,
  Edit2,
  Check,
  X,
  RefreshCw,
  CloudUpload,
  Type,
} from "lucide-react";
import supabaseCliente from "../../supabase/supabase";

const CargarDocumentos = () => {
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisComplete, setAnalysisComplete] = useState(false);
  const [filePreviews, setFilePreviews] = useState([]);
  const [isDragging, setIsDragging] = useState(false);

  const [extractedQuestions, setExtractedQuestions] = useState([]);
  const [isSaving, setIsSaving] = useState(false);
  const [savedQuestionsIndices, setSavedQuestionsIndices] = useState([]);

  // Estados para listas de BD
  const [listaUniversidades, setListaUniversidades] = useState([]);
  const [listaMaterias, setListaMaterias] = useState([]);
  const [listaSubMaterias, setListaSubMaterias] = useState([]);

  // Estado de metadatos (Solo lo global: Universidad y Fecha)
  const [metadata, setMetadata] = useState({
    universidad_id: "",
    anio: new Date().getFullYear(),
    periodo: "Marzo",
  });

  // --- CARGA INICIAL DE DATOS ---
  useEffect(() => {
    const cargarDatosIniciales = async () => {
      // 1. Universidades
      const { data: uniData } = await supabaseCliente
        .from("universidades")
        .select("id_universidad, nombre")
        .order("nombre");
      setListaUniversidades(uniData || []);

      // 2. Materias
      const { data: matData } = await supabaseCliente
        .from("materias")
        .select("id_materia, nombre")
        .order("nombre");
      setListaMaterias(matData || []);

      // 3. Sub-materias (Cargamos TODAS para filtrar localmente en cada card)
      const { data: subData } = await supabaseCliente
        .from("sub_materias")
        .select("id_sub_materia, nombre, materia_id")
        .order("nombre");
      setListaSubMaterias(subData || []);
    };
    cargarDatosIniciales();
  }, []);

  // --- MANEJO DE ARCHIVOS ---
  const handleFileChange = (event) => {
    if (event.target.files) {
      const newFiles = Array.from(event.target.files);
      setSelectedFiles((prevFiles) => [...prevFiles, ...newFiles]);
    }
  };

  const handleDragOver = (event) => {
    event.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (event) => {
    event.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);
    if (event.dataTransfer.files && event.dataTransfer.files.length > 0) {
      setSelectedFiles((prevFiles) => [
        ...prevFiles,
        ...Array.from(event.dataTransfer.files),
      ]);
      event.dataTransfer.clearData();
    }
  };

  const removeFile = (fileName) => {
    setSelectedFiles(selectedFiles.filter((file) => file.name !== fileName));
  };

  useEffect(() => {
    const newPreviews = selectedFiles.map((file) => {
      const url = file.type.startsWith("image/")
        ? URL.createObjectURL(file)
        : null;
      return { name: file.name, url, type: file.type };
    });
    setFilePreviews(newPreviews);
    return () => {
      newPreviews.forEach((preview) => {
        if (preview.url) URL.revokeObjectURL(preview.url);
      });
    };
  }, [selectedFiles]);

  // --- ANÁLISIS IA ---
  const handleAnalyzeClick = async () => {
    if (selectedFiles.length === 0) {
      toast.error("Por favor sube al menos un archivo.");
      return;
    }

    setIsAnalyzing(true);
    setExtractedQuestions([]);
    setSavedQuestionsIndices([]);

    try {
      const questions = await extractQuestionsFromFiles(selectedFiles);

      const cleanQuestions = questions.map((q) => {
        // 1. Limpiar y formatear opciones existentes
        let options = q.options.map((opt) => ({
          ...opt,
          texto_opcion: opt.texto_opcion.replace(
            /^([a-zA-Z]|[0-9]+)[\).]\s*/,
            "",
          ),
          tipo: "texto",
          imagen_url: null,
        }));

        // 2. Completar 5 opciones si faltan
        const opcionesFaltantes = 5 - options.length;
        if (opcionesFaltantes > 0) {
          for (let i = 0; i < opcionesFaltantes; i++) {
            options.push({
              texto_opcion: "",
              es_correcta: false,
              tipo: "texto",
              imagen_url: null,
            });
          }
        }

        return {
          ...q,
          options: options,
          // 🆕 Inicializamos materia y submateria vacíos para cada pregunta
          materia_id: "",
          sub_materia_id: "",
        };
      });

      setExtractedQuestions(cleanQuestions);
      setAnalysisComplete(true);
      toast.success(`Se extrajeron ${questions.length} preguntas.`);
    } catch (error) {
      console.error(error);
      toast.error("Error al analizar documentos.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  // --- EDICIÓN ---
  const handleQuestionChange = (index, field, value) => {
    const updatedQuestions = [...extractedQuestions];
    updatedQuestions[index][field] = value;

    // Si cambiamos la materia, reseteamos la sub-materia para evitar inconsistencias
    if (field === "materia_id") {
      updatedQuestions[index]["sub_materia_id"] = "";
    }

    setExtractedQuestions(updatedQuestions);
  };

  const handleOptionChange = (qIndex, oIndex, field, value) => {
    const updatedQuestions = [...extractedQuestions];
    updatedQuestions[qIndex].options[oIndex][field] = value;
    setExtractedQuestions(updatedQuestions);
  };

  const toggleOptionType = (qIndex, oIndex) => {
    const updatedQuestions = [...extractedQuestions];
    const currentType = updatedQuestions[qIndex].options[oIndex].tipo;
    if (currentType === "texto") {
      updatedQuestions[qIndex].options[oIndex].tipo = "imagen";
      updatedQuestions[qIndex].options[oIndex].texto_opcion = "";
    } else {
      updatedQuestions[qIndex].options[oIndex].tipo = "texto";
      updatedQuestions[qIndex].options[oIndex].imagen_url = null;
    }
    setExtractedQuestions(updatedQuestions);
  };

  const removeQuestion = (index) => {
    const updatedQuestions = extractedQuestions.filter((_, i) => i !== index);
    setExtractedQuestions(updatedQuestions);
    setSavedQuestionsIndices((prev) =>
      prev.filter((i) => i !== index).map((i) => (i > index ? i - 1 : i)),
    );
  };

  // --- SUBIDA IMÁGENES ---
  const uploadImageToSupabase = async (file, pathFolder) => {
    const fileExt = file.name.split(".").pop();
    const fileName = `${Date.now()}_${Math.random()
      .toString(36)
      .substring(2)}.${fileExt}`;
    const filePath = `${pathFolder}/${fileName}`;
    const { error: uploadError } = await supabaseCliente.storage
      .from("imagenes")
      .upload(filePath, file);
    if (uploadError) throw uploadError;
    const {
      data: { publicUrl },
    } = supabaseCliente.storage.from("imagenes").getPublicUrl(filePath);
    return publicUrl;
  };

  const handleQuestionImageUpload = async (file, qIndex) => {
    const toastId = toast.loading("Subiendo imagen...");
    try {
      const publicUrl = await uploadImageToSupabase(file, "preguntas");
      handleQuestionChange(qIndex, "grafico_url", publicUrl);
      toast.success("Imagen subida", { id: toastId });
    } catch (error) {
      console.error(error);
      toast.error("Error subiendo imagen", { id: toastId });
    }
  };

  const handleOptionImageUpload = async (file, qIndex, oIndex) => {
    const toastId = toast.loading("Subiendo imagen...");
    try {
      const publicUrl = await uploadImageToSupabase(file, "opciones");
      const updatedQuestions = [...extractedQuestions];
      updatedQuestions[qIndex].options[oIndex].tipo = "imagen";
      updatedQuestions[qIndex].options[oIndex].imagen_url = publicUrl;
      updatedQuestions[qIndex].options[oIndex].texto_opcion =
        `[IMG]${publicUrl}`;
      setExtractedQuestions(updatedQuestions);
      toast.success("Imagen subida", { id: toastId });
    } catch (error) {
      console.error(error);
      toast.error("Error subiendo imagen", { id: toastId });
    }
  };

  // --- BASE DE DATOS ---
  const prepararConvocatoria = async () => {
    // Si falta CUALQUIERA de los datos, devolvemos null y no hacemos nada más en esta función.
    if (!metadata.universidad_id || !metadata.anio || !metadata.periodo) {
      return null; // 👈 Esto indica que NO habrá vinculación
    }

    const { data: convExistente, error: errBuscar } = await supabaseCliente
      .from("convocatorias")
      .select("id_convocatoria")
      .eq("universidad_id", metadata.universidad_id)
      .eq("anio", parseInt(metadata.anio))
      .eq("mes", metadata.periodo)
      .maybeSingle();

    if (errBuscar) throw errBuscar;
    if (convExistente) return convExistente.id_convocatoria;

    const { data: nuevaConv, error: errCrear } = await supabaseCliente
      .from("convocatorias")
      .insert([
        {
          universidad_id: metadata.universidad_id,
          anio: parseInt(metadata.anio),
          mes: metadata.periodo,
        },
      ])
      .select("id_convocatoria")
      .single();

    if (errCrear) throw errCrear;
    return nuevaConv.id_convocatoria;
  };

  const guardarPreguntaEnBD = async (pregunta, idConvocatoria) => {
    // Validar que la pregunta tenga materia asignada
    if (!pregunta.sub_materia_id) {
      throw new Error(
        "La pregunta debe tener una Materia y Sub-materia asignada.",
      );
    }

    // 1. Insertar Pregunta
    const { data: pregData, error: pregError } = await supabaseCliente
      .from("preguntas")
      .insert([
        {
          sub_materia_id: pregunta.sub_materia_id, // 💡 USAMOS EL VALOR DE LA PREGUNTA INDIVIDUAL
          enunciado: pregunta.enunciado,
          nivel: pregunta.nivel,
          grafico_url: pregunta.grafico_url || null,
        },
      ])
      .select("id_pregunta")
      .single();

    if (pregError) throw new Error(`Error en pregunta: ${pregError.message}`);
    const idPregunta = pregData.id_pregunta;

    // 2. Relacionar con Convocatoria (SOLO SI idConvocatoria EXISTE)
    if (idConvocatoria) {
      // 👈 Aquí está la magia
      await supabaseCliente
        .from("preguntas_convocatorias")
        .insert([{ pregunta_id: idPregunta, convocatoria_id: idConvocatoria }]);
    }

    // 3. Opciones
    if (pregunta.options?.length > 0) {
      const opcionesFmt = pregunta.options.map((opt, idx) => {
        let textoFinal = opt.texto_opcion;
        const letra = `${String.fromCharCode(97 + idx)}) `;
        if (!textoFinal.startsWith(letra) && !textoFinal.startsWith("[IMG]")) {
          textoFinal = `${letra}${textoFinal}`;
        }
        if (opt.tipo === "imagen" && !textoFinal.startsWith(letra)) {
          textoFinal = `${letra}${textoFinal}`;
        }

        return {
          pregunta_id: idPregunta,
          texto_opcion: textoFinal,
          es_correcta: opt.es_correcta,
        };
      });
      const { error: optError } = await supabaseCliente
        .from("opciones")
        .insert(opcionesFmt);
      if (optError) throw new Error(`Error en opciones: ${optError.message}`);
    }
    return true;
  };

  const handleSaveAll = async () => {
    setIsSaving(true);
    const toastId = toast.loading("Guardando todo...");
    try {
      const idConvocatoria = await prepararConvocatoria();
      let count = 0;
      let errors = 0;

      for (let i = 0; i < extractedQuestions.length; i++) {
        if (savedQuestionsIndices.includes(i)) continue;

        // Validar antes de intentar guardar
        if (!extractedQuestions[i].sub_materia_id) {
          console.warn(`Pregunta ${i + 1} saltada: No tiene materia asignada.`);
          errors++;
          continue;
        }

        // 2. --- VALIDACIÓN DE OPCIÓN CORRECTA ---
        const tieneCorrecta = extractedQuestions[i].options.some(
          (opt) => opt.es_correcta,
        );

        if (!tieneCorrecta) {
          console.warn(
            `Pregunta ${i + 1} saltada: No tiene opción correcta marcada.`,
          );
          // Opcional: Mostrar un toast específico si quieres ser muy explícito
          // toast.error(`Pregunta ${i + 1}: Marca una opción correcta.`);
          errors++;
          continue;
        }

        try {
          await guardarPreguntaEnBD(extractedQuestions[i], idConvocatoria);
          setSavedQuestionsIndices((prev) => [...prev, i]);
          count++;
        } catch (e) {
          console.error(e);
          errors++;
        }
      }

      if (count > 0) {
        toast.success(`Se guardaron ${count} preguntas.`, { id: toastId });
        // Opcional: Limpiar solo si todo se guardó perfecto, o dejar las que fallaron
        if (
          errors === 0 &&
          count + savedQuestionsIndices.length === extractedQuestions.length
        ) {
          setAnalysisComplete(false);
          setExtractedQuestions([]);
          setSelectedFiles([]);
        }
      } else if (errors > 0) {
        toast.warning(
          `No se pudieron guardar ${errors} preguntas. Verifica que tengan Materia asignada.`,
          { id: toastId },
        );
      } else {
        toast.info("Todas las preguntas ya estaban guardadas.", {
          id: toastId,
        });
      }
    } catch (error) {
      toast.error(error.message, { id: toastId });
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveSingle = async (index) => {
    // 1. Validar Opción Correcta antes de llamar a nada
    const tieneCorrecta = extractedQuestions[index].options.some(
      (opt) => opt.es_correcta,
    );
    if (!tieneCorrecta) {
      toast.error("Debes marcar una opción como correcta antes de guardar.");
      return;
    }
    const toastId = toast.loading("Guardando pregunta...");
    try {
      const idConvocatoria = await prepararConvocatoria();
      await guardarPreguntaEnBD(extractedQuestions[index], idConvocatoria);
      setSavedQuestionsIndices((prev) => [...prev, index]);
      toast.success("Pregunta guardada", { id: toastId });
    } catch (error) {
      console.error(error);
      toast.error("Error al guardar: " + error.message, { id: toastId });
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <Toaster position="top-right" richColors />

      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Cargar Documentos
          </h1>
          <p className="text-gray-500 mt-1">
            IA + OCR para extraer las preguntas de los exámenes.
          </p>
        </div>
        {analysisComplete && (
          <button
            onClick={() => {
              setAnalysisComplete(false);
              setExtractedQuestions([]);
              setSavedQuestionsIndices([]);
            }}
            className="flex items-center text-indigo-600 hover:text-indigo-800 font-medium"
          >
            <RefreshCw className="w-4 h-4 mr-2" /> Nuevo Análisis
          </button>
        )}
      </div>

      {!analysisComplete ? (
        <div className="bg-white p-8 rounded-xl shadow-lg border border-gray-100 transition-all">
          {/* DRAG & DROP AREA */}
          <div
            className={`border-dashed border-2 rounded-xl p-10 text-center transition-all duration-300 cursor-pointer ${
              isDragging
                ? "border-indigo-500 bg-indigo-50"
                : "border-gray-300 hover:border-indigo-400 hover:bg-gray-50"
            }`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => document.getElementById("file-upload").click()}
          >
            <div className="bg-indigo-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Upload className="h-8 w-8 text-indigo-600" />
            </div>
            <p className="text-lg font-medium text-gray-700">
              Haz clic para subir o arrastra tus archivos aquí
            </p>
            <p className="text-sm text-gray-500 mt-2">
              Soporta PDF, JPG, PNG (Máx 10MB)
            </p>
            <input
              type="file"
              className="hidden"
              id="file-upload"
              multiple
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={handleFileChange}
            />
          </div>

          {/* PREVIEWS */}
          {filePreviews.length > 0 && (
            <div className="mt-8">
              <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">
                Archivos listos
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {filePreviews.map((preview) => (
                  <div
                    key={preview.name}
                    className="relative group bg-gray-50 border border-gray-200 rounded-lg p-3 flex flex-col items-center"
                  >
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        removeFile(preview.name);
                      }}
                      className="absolute -top-2 -right-2 bg-red-500 hover:bg-red-600 text-white rounded-full p-1 shadow-sm opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X className="w-3 h-3" />
                    </button>
                    <div className="w-full h-24 flex items-center justify-center bg-white rounded mb-2 overflow-hidden">
                      {preview.type.startsWith("image/") ? (
                        <img
                          src={preview.url}
                          alt={preview.name}
                          className="object-contain w-full h-full"
                        />
                      ) : (
                        <FileText className="w-10 h-10 text-gray-400" />
                      )}
                    </div>
                    <span
                      className="text-xs text-gray-600 truncate w-full text-center font-medium"
                      title={preview.name}
                    >
                      {preview.name}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* METADATOS DE CONVOCATORIA (SOLO UNIVERSIDAD Y FECHA) */}
          <div className="mt-8 pt-6 border-t border-gray-100">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Datos de la Convocatoria
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-4">
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">
                  Universidad
                </label>
                <select
                  value={metadata.universidad_id}
                  onChange={(e) =>
                    setMetadata({ ...metadata, universidad_id: e.target.value })
                  }
                  className="block w-full px-4 py-2.5 text-gray-900 bg-gray-50 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition-colors"
                >
                  <option value="">-- Selecciona --</option>
                  {listaUniversidades.map((uni) => (
                    <option key={uni.id_universidad} value={uni.id_universidad}>
                      {uni.nombre}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">
                  Año
                </label>
                <input
                  type="number"
                  value={metadata.anio}
                  onChange={(e) =>
                    setMetadata({ ...metadata, anio: e.target.value })
                  }
                  className="block w-full px-4 py-2.5 text-gray-900 bg-gray-50 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">
                  Periodo
                </label>
                <select
                  value={metadata.periodo}
                  onChange={(e) =>
                    setMetadata({ ...metadata, periodo: e.target.value })
                  }
                  className="block w-full px-4 py-2.5 text-gray-900 bg-gray-50 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                >
                  <option value="Marzo">Marzo</option>
                  <option value="Agosto">Agosto</option>
                </select>
              </div>
            </div>
            {/* ⚠️ Se eliminaron los selectores de Materia de aquí */}
          </div>

          <div className="mt-8 flex justify-end">
            <button
              onClick={handleAnalyzeClick}
              disabled={selectedFiles.length === 0 || isAnalyzing}
              className={`flex items-center px-6 py-3 rounded-lg text-white font-medium shadow-lg transition-all transform hover:-translate-y-0.5 ${
                isAnalyzing || selectedFiles.length === 0
                  ? "bg-indigo-400 cursor-not-allowed"
                  : "bg-indigo-600 hover:bg-indigo-700 hover:shadow-indigo-500/30"
              }`}
            >
              {isAnalyzing ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>{" "}
                  Procesando...
                </>
              ) : (
                <>
                  <Edit2 className="w-5 h-5 mr-2" /> Analizar Documentos
                </>
              )}
            </button>
          </div>
        </div>
      ) : (
        /* VISTA DE RESULTADOS */
        <div className="space-y-6 animate-fade-in">
          <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded-r-lg flex justify-between items-center">
            <div className="flex">
              <Check className="h-5 w-5 text-blue-400 mr-3" />
              <p className="text-sm text-blue-700">
                <strong>{extractedQuestions.length}</strong> preguntas
                detectadas.
              </p>
            </div>
            <p className="text-xs text-blue-600">
              Guardadas: {savedQuestionsIndices.length} /{" "}
              {extractedQuestions.length}
            </p>
          </div>

          {extractedQuestions.map((question, qIndex) => {
            const isSaved = savedQuestionsIndices.includes(qIndex);

            // Filtramos las sub-materias disponibles para la materia seleccionada en ESTA pregunta
            const subMateriasFiltradas = listaSubMaterias.filter(
              (sm) => String(sm.materia_id) === String(question.materia_id),
            );

            return (
              <div
                key={qIndex}
                className={`rounded-xl shadow-md border overflow-hidden transition-all duration-300 ${
                  isSaved
                    ? "border-green-200 bg-green-50 opacity-80"
                    : "border-gray-200 bg-white hover:shadow-lg"
                }`}
              >
                {/* HEADER DE LA PREGUNTA CON SELECTORES */}
                <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
                      <span
                        className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                          isSaved
                            ? "bg-green-100 text-green-800"
                            : "bg-indigo-100 text-indigo-800"
                        }`}
                      >
                        {isSaved ? "¡Guardada!" : `Pregunta ${qIndex + 1}`}
                      </span>

                      {/* 🆕 SELECT MATERIA (En la Card) */}
                      <select
                        value={question.materia_id}
                        onChange={(e) =>
                          handleQuestionChange(
                            qIndex,
                            "materia_id",
                            e.target.value,
                          )
                        }
                        className="text-xs border-gray-300 rounded-md shadow-sm py-1 focus:border-indigo-500 focus:ring-indigo-500 w-32 disabled:opacity-50"
                        disabled={isSaved}
                      >
                        <option value="">Materia...</option>
                        {listaMaterias.map((mat) => (
                          <option key={mat.id_materia} value={mat.id_materia}>
                            {mat.nombre}
                          </option>
                        ))}
                      </select>

                      {/* 🆕 SELECT SUB-MATERIA (En la Card) */}
                      <select
                        value={question.sub_materia_id}
                        onChange={(e) =>
                          handleQuestionChange(
                            qIndex,
                            "sub_materia_id",
                            e.target.value,
                          )
                        }
                        className={`text-xs border-gray-300 rounded-md shadow-sm py-1 focus:border-indigo-500 focus:ring-indigo-500 w-40 ${
                          !question.sub_materia_id && !isSaved
                            ? "border-red-300 ring-1 ring-red-200"
                            : ""
                        }`}
                        disabled={isSaved || !question.materia_id}
                      >
                        <option value="">Sub-materia...</option>
                        {subMateriasFiltradas.map((sub) => (
                          <option
                            key={sub.id_sub_materia}
                            value={sub.id_sub_materia}
                          >
                            {sub.nombre}
                          </option>
                        ))}
                      </select>

                      <select
                        value={question.nivel}
                        onChange={(e) =>
                          handleQuestionChange(qIndex, "nivel", e.target.value)
                        }
                        className="text-xs border-gray-300 rounded-md shadow-sm py-1 disabled:opacity-50 w-24"
                        disabled={isSaved}
                      >
                        <option value="Facil">Fácil</option>
                        <option value="Intermedio">Intermedio</option>
                        <option value="Avanzado">Avanzado</option>
                      </select>
                    </div>

                    <div className="flex space-x-2 self-end md:self-auto">
                      {!isSaved && (
                        <button
                          onClick={() => handleSaveSingle(qIndex)}
                          className="flex items-center text-xs bg-indigo-100 text-indigo-700 px-3 py-1.5 rounded hover:bg-indigo-200 transition-colors font-medium"
                        >
                          <Save className="w-3 h-3 mr-1" /> Guardar
                        </button>
                      )}
                      <button
                        onClick={() => removeQuestion(qIndex)}
                        className="text-gray-400 hover:text-red-500 transition-colors p-1"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>

                <div className="p-6">
                  {/* El resto del cuerpo de la pregunta sigue igual */}
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Enunciado
                  </label>
                  <textarea
                    value={question.enunciado}
                    onChange={(e) =>
                      handleQuestionChange(qIndex, "enunciado", e.target.value)
                    }
                    rows={3}
                    disabled={isSaved}
                    className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm mb-4 disabled:bg-gray-100"
                  />

                  {/* Gráfico Pregunta */}
                  <div
                    className={`mb-4 border rounded-lg p-3 ${
                      question.grafico_url
                        ? "bg-gray-50 border-gray-200"
                        : "bg-yellow-50 border-yellow-200"
                    }`}
                  >
                    <div className="flex items-start w-full">
                      <ImageIcon
                        className={`w-5 h-5 mt-0.5 mr-2 ${
                          question.grafico_url
                            ? "text-gray-500"
                            : "text-yellow-600"
                        }`}
                      />
                      <div className="w-full">
                        {question.grafico_url ? (
                          <div className="mb-2">
                            <p className="text-xs text-green-600 font-bold mb-2">
                              ✓ Gráfico vinculado
                            </p>
                            <img
                              src={question.grafico_url}
                              alt="Gráfico"
                              className="h-32 object-contain rounded border bg-white"
                            />
                          </div>
                        ) : (
                          <>
                            <h4 className="text-sm font-bold text-yellow-800">
                              ¿Tiene gráfico?
                            </h4>
                            {question.descripcion_grafico && (
                              <p className="text-xs text-yellow-700 mb-2">
                                IA sugiere: "{question.descripcion_grafico}"
                              </p>
                            )}
                          </>
                        )}
                        <div className="flex items-center space-x-2 mt-2">
                          <input
                            type="text"
                            placeholder="URL de imagen..."
                            className="block w-full text-xs border-gray-300 rounded-md disabled:bg-gray-100"
                            value={question.grafico_url || ""}
                            onChange={(e) =>
                              handleQuestionChange(
                                qIndex,
                                "grafico_url",
                                e.target.value,
                              )
                            }
                            disabled={isSaved}
                          />
                          <label
                            className={`flex items-center px-3 py-2 text-xs font-medium text-gray-700 bg-white border border-gray-300 rounded-md cursor-pointer hover:bg-gray-50 ${
                              isSaved ? "opacity-50 cursor-not-allowed" : ""
                            }`}
                          >
                            <CloudUpload className="w-4 h-4 mr-1" /> Subir
                            <input
                              type="file"
                              className="hidden"
                              accept="image/*"
                              disabled={isSaved}
                              onChange={(e) =>
                                e.target.files?.[0] &&
                                handleQuestionImageUpload(
                                  e.target.files[0],
                                  qIndex,
                                )
                              }
                            />
                          </label>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Opciones */}
                  <div className="space-y-3">
                    <label className="block text-sm font-medium text-gray-700">
                      Opciones
                    </label>
                    {question.options.map((option, oIndex) => (
                      <div key={oIndex} className="flex items-start space-x-3">
                        <div className="flex items-center h-10 flex-shrink-0">
                          <input
                            type="radio"
                            name={`correct-${qIndex}`}
                            checked={option.es_correcta}
                            disabled={isSaved}
                            onChange={() => {
                              const updatedQuestions = [...extractedQuestions];
                              updatedQuestions[qIndex].options.forEach(
                                (opt, idx) => {
                                  opt.es_correcta = idx === oIndex;
                                },
                              );
                              setExtractedQuestions(updatedQuestions);
                            }}
                            className="focus:ring-indigo-500 h-4 w-4 text-indigo-600 border-gray-300 cursor-pointer mr-2"
                          />
                          <span className="text-gray-500 font-bold text-sm w-6">
                            {String.fromCharCode(97 + oIndex)})
                          </span>
                        </div>

                        <div className="flex-grow relative">
                          {option.tipo === "imagen" ||
                          (option.texto_opcion &&
                            option.texto_opcion.startsWith("[IMG]")) ? (
                            <div className="flex items-center space-x-2">
                              <div className="border p-2 rounded bg-gray-50 flex-grow h-16 flex items-center justify-center">
                                {option.imagen_url ||
                                option.texto_opcion.startsWith("[IMG]") ? (
                                  <img
                                    src={
                                      option.imagen_url ||
                                      option.texto_opcion.replace("[IMG]", "")
                                    }
                                    alt="Opción"
                                    className="max-h-12 object-contain"
                                  />
                                ) : (
                                  <span className="text-xs text-gray-400">
                                    Sube una imagen...
                                  </span>
                                )}
                              </div>
                              <label
                                className={`cursor-pointer p-2 bg-gray-100 rounded hover:bg-gray-200 ${
                                  isSaved
                                    ? "opacity-50 pointer-events-none"
                                    : ""
                                }`}
                                title="Cambiar imagen"
                              >
                                <CloudUpload className="w-4 h-4 text-gray-600" />
                                <input
                                  type="file"
                                  className="hidden"
                                  accept="image/*"
                                  disabled={isSaved}
                                  onChange={(e) =>
                                    e.target.files?.[0] &&
                                    handleOptionImageUpload(
                                      e.target.files[0],
                                      qIndex,
                                      oIndex,
                                    )
                                  }
                                />
                              </label>
                              <button
                                onClick={() => toggleOptionType(qIndex, oIndex)}
                                disabled={isSaved}
                                className={`p-2 bg-gray-100 rounded hover:bg-gray-200 ${
                                  isSaved
                                    ? "opacity-50 pointer-events-none"
                                    : ""
                                }`}
                                title="Cambiar a Texto"
                              >
                                <Type className="w-4 h-4 text-gray-600" />
                              </button>
                            </div>
                          ) : (
                            <div className="flex items-center space-x-2">
                              <input
                                type="text"
                                value={option.texto_opcion}
                                disabled={isSaved}
                                placeholder={`Opción ${String.fromCharCode(
                                  97 + oIndex,
                                )}`}
                                onChange={(e) =>
                                  handleOptionChange(
                                    qIndex,
                                    oIndex,
                                    "texto_opcion",
                                    e.target.value,
                                  )
                                }
                                className={`block w-full rounded-md shadow-sm sm:text-sm disabled:bg-gray-100 h-10 pl-10 ${
                                  option.es_correcta
                                    ? "border-green-500 ring-1 ring-green-500"
                                    : "border-gray-300 focus:ring-indigo-500 focus:border-indigo-500"
                                }`}
                              />
                              <label
                                className={`cursor-pointer p-2 bg-gray-100 rounded hover:bg-gray-200 ${
                                  isSaved
                                    ? "opacity-50 pointer-events-none"
                                    : ""
                                }`}
                                title="Usar imagen"
                              >
                                <ImageIcon className="w-4 h-4 text-gray-600" />
                                <input
                                  type="file"
                                  className="hidden"
                                  accept="image/*"
                                  disabled={isSaved}
                                  onChange={(e) =>
                                    e.target.files?.[0] &&
                                    handleOptionImageUpload(
                                      e.target.files[0],
                                      qIndex,
                                      oIndex,
                                    )
                                  }
                                />
                              </label>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}

          <div className="flex justify-end space-x-4 mt-8 pb-10">
            <button
              onClick={() => setAnalysisComplete(false)}
              className="px-6 py-3 border border-gray-300 rounded-lg text-gray-700 bg-white hover:bg-gray-50 font-medium transition-colors"
            >
              Cancelar
            </button>
            <button
              onClick={handleSaveAll}
              disabled={isSaving}
              className="flex items-center px-8 py-3 rounded-lg text-white bg-green-600 hover:bg-green-700 font-bold shadow-lg transition-all transform hover:-translate-y-0.5 disabled:opacity-70"
            >
              {isSaving ? (
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
              ) : (
                <Save className="w-5 h-5 mr-2" />
              )}
              Guardar Todo en Base de Datos
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CargarDocumentos;
