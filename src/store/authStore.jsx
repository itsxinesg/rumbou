import { create } from "zustand";
import supabaseCliente from "../supabase/supabase";

export const useAuthStore = create((set) => ({
  credenciales: null,
  asignarCredenciales: (p) => set({ credenciales: p }),
  crearUserYSesion: async (email, password, nombre) => {
    try {
      const { data } = await supabaseCliente.auth.signUp({
        email,
        password,
        options: {
          data: {
            nombre: nombre,
          },
        },
      });
      return data.user;
    } catch (error) {
      console.log(error);
    }
  },
}));

export const useSubcription = create((set) => {
  // Iniciar el estado de la suscripción
  const store = {
    user: null,
    setUser: (user) => set({ user }),
  };

  // Listener(oyente) los cambios en la autenticación
  supabaseCliente.auth.getSession().then(({ data: { session } }) => {
    if (session?.user) {
      set({ user: session.user });
    }
  });

  supabaseCliente.auth.onAuthStateChange((event, session) => {});
});
