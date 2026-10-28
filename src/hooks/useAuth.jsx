import { useAuthStore } from "../store/auth.store";

const useAuth = () => {
  const session = useAuthStore((state) => state.session);
  const user = useAuthStore((state) => state.user);
  const userProfile = useAuthStore((state) => state.userProfile);
  const loading = useAuthStore((state) => state.loading);
  const error = useAuthStore((state) => state.error);

  const initializeAuth = useAuthStore((state) => state.initializeAuth);
  const cleanupAuthListener = useAuthStore(
    (state) => state.cleanupAuthListener
  );

  const getSession = useAuthStore((state) => state.getSession);
  const signUp = useAuthStore((state) => state.signUp);
  const signIn = useAuthStore((state) => state.signIn);
  const signOut = useAuthStore((state) => state.signOut);

  return {
    session,
    user,
    userProfile,
    loading,
    error,
    initializeAuth,
    cleanupAuthListener,
    getSession,
    signUp,
    signIn,
    signOut,
  };
};

export default useAuth;
