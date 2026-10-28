import React, { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import supabaseCliente from "../../supabase/supabase";
import {
  Users,
  FileText,
  ClipboardCheck,
  TrendingUp,
  TrendingDown,
  BookOpen,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  AreaChart,
  Area,
  Cell,
} from "recharts";

const Estadisticas = () => {
  // --- QUERY 1: Obtener Exámenes ---
  const { data: examenes = [], isLoading: loadingExamenes } = useQuery({
    queryKey: ["stats_examenes"],
    queryFn: async () => {
      // Solo necesitamos la tabla examenes, ya tenemos el modo_id ahí
      const { data, error } = await supabaseCliente
        .from("examenes")
        .select("*")
        .order("fecha", { ascending: true });
      if (error) throw error;
      return data;
    },
  });

  // --- QUERY 2: Obtener Usuarios ---
  const { data: usuarios = [] } = useQuery({
    queryKey: ["stats_usuarios"],
    queryFn: async () => {
      const { data, error } = await supabaseCliente
        .from("usuarios")
        .select("id_usuario");
      if (error) throw error;
      return data;
    },
  });

  // --- QUERY 3: Rendimiento por Materia ---
  const { data: detalles = [], isLoading: loadingDetalles } = useQuery({
    queryKey: ["stats_rendimiento"],
    queryFn: async () => {
      const { data, error } = await supabaseCliente
        .from("detalle_examenes")
        .select(
          `
          es_correcta,
          preguntas (
            sub_materias (
              materias ( nombre )
            )
          )
        `
        )
        .limit(2000);

      if (error) throw error;
      return data;
    },
  });

  // --- LÓGICA DE CÁLCULO ACTUALIZADA ---
  const stats = useMemo(() => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const lastMonth = currentMonth === 0 ? 11 : currentMonth - 1;

    // Contadores
    let totalExamenes = 0; // Solo Modo Entrenamiento (ID 1)
    let totalSimulacros = 0; // Modos Virtual (ID 2) y Real (ID 3)

    // Contadores mensuales para crecimiento
    let examenesMesActual = 0;
    let examenesMesPasado = 0;
    let simulacrosMesActual = 0;
    let simulacrosMesPasado = 0;

    // Mapa para gráfico de línea
    const tendenciaMap = {};

    examenes.forEach((ex) => {
      const fecha = new Date(ex.fecha);
      const mes = fecha.getMonth();
      const keyFecha = `${fecha.getFullYear()}-${String(mes + 1).padStart(
        2,
        "0"
      )}`;
      const modo = ex.modo_id; // IDs: 1=Entrenamiento, 2=Virtual, 3=Real

      // Inicializar el mapa de fechas si no existe
      if (!tendenciaMap[keyFecha]) {
        tendenciaMap[keyFecha] = { name: keyFecha, examenes: 0, simulacros: 0 };
      }

      // --- LÓGICA PRINCIPAL DE FILTRADO ---

      // CASO 1: EXAMENES (Solo Entrenamiento - ID 1)
      if (modo === 1) {
        totalExamenes++;
        tendenciaMap[keyFecha].examenes++; // Sumar al gráfico

        if (mes === currentMonth) examenesMesActual++;
        if (mes === lastMonth) examenesMesPasado++;
      }

      // CASO 2: SIMULACROS (Virtual - ID 2 O Real - ID 3)
      else if (modo === 2 || modo === 3) {
        totalSimulacros++;
        tendenciaMap[keyFecha].simulacros++; // Sumar al gráfico

        if (mes === currentMonth) simulacrosMesActual++;
        if (mes === lastMonth) simulacrosMesPasado++;
      }
    });

    // Calcular Porcentajes de Crecimiento
    const calcCrecimiento = (actual, pasado) => {
      if (pasado === 0) return actual > 0 ? 100 : 0;
      return Math.round(((actual - pasado) / pasado) * 100);
    };

    const crecimientoExamenes = calcCrecimiento(
      examenesMesActual,
      examenesMesPasado
    );
    const crecimientoSimulacros = calcCrecimiento(
      simulacrosMesActual,
      simulacrosMesPasado
    );

    // Convertir mapa de tendencia a array ordenado (últimos 6 meses)
    const dataTendencia = Object.values(tendenciaMap)
      .sort((a, b) => a.name.localeCompare(b.name))
      .slice(-6);

    // Procesar Rendimiento (Igual que antes)
    const materiasMap = {};
    detalles.forEach((d) => {
      const materiaNombre =
        d.preguntas?.sub_materias?.materias?.nombre || "Otros";
      if (!materiasMap[materiaNombre]) {
        materiasMap[materiaNombre] = { total: 0, correctas: 0 };
      }
      materiasMap[materiaNombre].total++;
      if (d.es_correcta) materiasMap[materiaNombre].correctas++;
    });

    const dataRendimiento = Object.keys(materiasMap)
      .map((nombre) => ({
        name: nombre,
        rendimiento: Math.round(
          (materiasMap[nombre].correctas / materiasMap[nombre].total) * 100
        ),
        total: materiasMap[nombre].total,
      }))
      .sort((a, b) => b.rendimiento - a.rendimiento)
      .slice(0, 5);

    return {
      totalExamenes,
      totalSimulacros,
      crecimientoExamenes,
      crecimientoSimulacros,
      dataTendencia,
      dataRendimiento,
    };
  }, [examenes, detalles]);

  if (loadingExamenes || loadingDetalles) {
    return (
      <div className="p-10 text-center text-gray-500 animate-pulse">
        Cargando métricas...
      </div>
    );
  }

  const BadgeCrecimiento = ({ valor }) => {
    const esPositivo = valor >= 0;
    return (
      <span
        className={`text-xs font-medium px-2 py-0.5 rounded flex items-center gap-1 w-fit mt-2
        ${
          esPositivo ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
        }`}
      >
        {esPositivo ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
        {valor}% mes pasado
      </span>
    );
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">
        Estadísticas Generales
      </h1>

      {/* --- TARJETAS (KPIs) --- */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {/* Usuarios */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center gap-4 mb-2">
            <div className="p-3 bg-blue-50 rounded-lg">
              <Users className="text-blue-600 w-6 h-6" />
            </div>
            <p className="text-gray-500 font-medium">Usuarios</p>
          </div>
          <p className="text-3xl font-bold text-gray-800">{usuarios.length}</p>
          <span className="text-xs text-gray-400 mt-2 block">
            Registrados totales
          </span>
        </div>

        {/* Exámenes (Solo Entrenamiento) */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center gap-4 mb-2">
            <div className="p-3 bg-green-50 rounded-lg">
              <FileText className="text-green-600 w-6 h-6" />
            </div>
            <p className="text-gray-500 font-medium">Exámenes</p>
          </div>
          <p className="text-3xl font-bold text-gray-800">
            {stats.totalExamenes}
          </p>
          <BadgeCrecimiento valor={stats.crecimientoExamenes} />
        </div>

        {/* Simulacros (Virtual + Real) */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center gap-4 mb-2">
            <div className="p-3 bg-orange-50 rounded-lg">
              <ClipboardCheck className="text-orange-600 w-6 h-6" />
            </div>
            <p className="text-gray-500 font-medium">Simulacros</p>
          </div>
          <p className="text-3xl font-bold text-gray-800">
            {stats.totalSimulacros}
          </p>
          <BadgeCrecimiento valor={stats.crecimientoSimulacros} />
        </div>
      </div>

      {/* --- GRÁFICOS --- */}
      <div className="space-y-6">
        {/* Rendimiento */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-bold text-gray-700 flex items-center gap-2">
              <BookOpen size={20} className="text-gray-400" />
              Rendimiento por Materia (% Aciertos)
            </h3>
          </div>
          <div className="h-64 w-full">
            {stats.dataRendimiento.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={stats.dataRendimiento}
                  layout="vertical"
                  margin={{ top: 5, right: 30, left: 40, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                  <XAxis type="number" domain={[0, 100]} unit="%" />
                  <YAxis
                    dataKey="name"
                    type="category"
                    width={100}
                    tick={{ fontSize: 12 }}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: "8px",
                      border: "none",
                      boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                    }}
                  />
                  <Bar
                    dataKey="rendimiento"
                    fill="#6366f1"
                    radius={[0, 4, 4, 0]}
                    barSize={20}
                  >
                    {stats.dataRendimiento.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={
                          entry.rendimiento > 70
                            ? "#10b981"
                            : entry.rendimiento > 40
                            ? "#f59e0b"
                            : "#ef4444"
                        }
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-gray-400">
                Sin datos suficientes
              </div>
            )}
          </div>
        </div>

        {/* Tendencia */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-700 mb-6">
            Tendencia: Entrenamiento vs Simulacros
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={stats.dataTendencia}
                margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
              >
                <defs>
                  <linearGradient
                    id="colorExamenes"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.1} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient
                    id="colorSimulacros"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="5%" stopColor="#f97316" stopOpacity={0.1} />
                    <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis />
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <Tooltip />
                <Legend />
                <Area
                  type="monotone"
                  dataKey="examenes"
                  name="Entrenamiento"
                  stroke="#10b981" // Verde para entrenamiento
                  fillOpacity={1}
                  fill="url(#colorExamenes)"
                />
                <Area
                  type="monotone"
                  dataKey="simulacros"
                  name="Simulacros"
                  stroke="#f97316" // Naranja para simulacros
                  fillOpacity={1}
                  fill="url(#colorSimulacros)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Estadisticas;
