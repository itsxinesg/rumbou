import { useMutation } from "@tanstack/react-query";
import { useAuthStore } from "../store/authStore";
import { toast } from "sonner";

export const useCrearUsuarioYSesionMutate = () => {
  const crearUserYSesion = useAuthStore((state) => state.crearUserYSesion);
  const credenciales = useAuthStore((state) => state.credenciales);

  return useMutation({
    mutationKey: ["Registrarse y iniciar sesion con email"],
    mutationFn: async () => {
      await crearUserYSesion({
        email: credenciales.email,
        password: credenciales.password,
        nombre: credenciales.nombre,
      });
    },
    onError: (error) => {
      toast.error(`Error al crear el usuario: ${error.message}`);
    },
    onSuccess: () => {
      toast.success("Usuario creado e iniciado sesión correctamente");
    },
  });
};
