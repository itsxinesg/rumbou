import supabaseCliente from "./supabase";

// Estados en BD -> texto para mostrar
export const ETIQUETA_ESTADO = {
  pendiente: "Pendiente de verificación",
  aprobado: "Pagado",
  rechazado: "Rechazado",
};

// El estudiante registra su pago de Yape/Plin (queda "pendiente").
export const registrarPagoQR = async ({ plan, metodo, operacion, correo }) => {
  const { data: sesion } = await supabaseCliente.auth.getUser();
  const userId = sesion?.user?.id;
  if (!userId) throw new Error("Debes iniciar sesión para registrar tu pago.");

  const { data, error } = await supabaseCliente
    .from("pagos")
    .insert({
      user_id: userId,
      plan_id: plan.id,
      plan_nombre: plan.nombre,
      monto: plan.monto,
      metodo,
      operacion,
      correo,
    })
    .select()
    .single();

  if (error) {
    // 23505 = número de operación repetido (restricción unique)
    if (error.code === "23505") {
      throw new Error("Ese número de operación ya fue registrado.");
    }
    throw new Error("No pudimos registrar tu pago. Inténtalo de nuevo.");
  }
  return data;
};

// Pagos del estudiante (RLS: solo ve los suyos).
export const obtenerMisPagos = async () => {
  const { data, error } = await supabaseCliente
    .from("pagos")
    .select("*")
    .order("creado_en", { ascending: false })
    .limit(20);
  if (error) return [];
  return data;
};

// Administrador: lista pagos por estado (o todos).
export const obtenerPagosAdmin = async (estado) => {
  let consulta = supabaseCliente
    .from("pagos")
    .select("*")
    .order("creado_en", { ascending: false });
  if (estado) consulta = consulta.eq("estado", estado);
  const { data, error } = await consulta;
  if (error) throw new Error(error.message);
  return data;
};

export const aprobarPago = async (id) => {
  const { error } = await supabaseCliente.rpc("aprobar_pago", { p_id: id });
  if (error) throw new Error(error.message);
};

export const rechazarPago = async (id, motivo) => {
  const { error } = await supabaseCliente.rpc("rechazar_pago", {
    p_id: id,
    p_motivo: motivo || null,
  });
  if (error) throw new Error(error.message);
};
