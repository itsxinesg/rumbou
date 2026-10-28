import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useConfiguracionSimulacroStore = create(
  persist(
    (set) => ({
      configuracionSimulacro: {},
      tiempoRestante: 0,
      cargarConfiguracionSimulacro: (config) => {
        set({ configuracionSimulacro: config });
      },
      cargarTiempoRestante: (tiempo) => {
        set({ tiempoRestante: tiempo });
      },
      eliminarConfiguracion: () => {
        set({ configuracionSimulacro: {}, tiempoRestante: 0 });
      },
    }),
    {
      name: "configuracion-simulacro",
    }
  )
);
