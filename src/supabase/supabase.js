import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_KEY;
// Create Supabase client with explicit auth options to ensure session persistence
// and automatic token refresh. detectSessionInUrl is disabled for SPA routing.
const supabaseCliente = createClient(supabaseUrl, supabaseKey, {
  auth: {
    storage: localStorage,
    persistSession: true,
    autoRefreshToken: true,
  },
});

// Agregar listener para cambios de autenticación
// supabaseCliente.auth.onAuthStateChange((event, session) => {
//   console.log("Supabase auth state changed:", event, session);

//   if (event === "SIGNED_OUT" || event === "TOKEN_REFRESHED") {
//     console.log("Auth event:", event);
//   }
// });

export default supabaseCliente;
