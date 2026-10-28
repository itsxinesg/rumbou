import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useConfiguracionExamenStore = create(
  persist(
    (set) => ({
      configuracionExamen: {},
      tiempoRestante: 0,
      cargarConfiguracionExamen: (config) => {
        set({ configuracionExamen: config });
      },
      cargarTiempoRestante: (tiempo) => {
        set({ tiempoRestante: tiempo });
      },
      eliminarConfiguracion: () => {
        set({ configuracionExamen: {}, tiempoRestante: 0 });
      },
    }),
    {
      name: "configuracion-examen",
    }
  )
);
