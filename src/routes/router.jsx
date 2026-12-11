import { Routes, Route, Navigate, Outlet } from "react-router-dom";
import { Suspense, lazy } from "react";
import Layout from "../layout/Layout";
import AdminLayout from "../layout/admin/AdminLayout";
import AdminRoute from "../auth/AdminRoute";
import useAuth from "../hooks/useAuth";

// Lazy loading de componentes públicos
const Home = lazy(() => import("../pages/public/Home"));
const HomeUser = lazy(() => import("../pages/private/HomeUser"));
const DiagnosticTest = lazy(() => import("../pages/private/DiagnosticTest"));
const PaymentPage = lazy(() => import("../pages/private/PaymentPage"));
const MateriaExamen = lazy(() => import("../pages/public/MateriaExamen"));
const PaginaExamen = lazy(() => import("../pages/public/PaginaExamen"));
const ResultadosExamen = lazy(() => import("../pages/public/ResultadosExamen"));
const VisualizarIntentoExamen = lazy(() =>
  import("../pages/public/VisualizarIntentoExamen")
);
const Premium = lazy(() => import("../pages/public/PremiumPage"));

const Registrarse = lazy(() => import("../pages/public/Registrarse"));
const IniciarSesion = lazy(() => import("../pages/public/IniciarSesion"));
const RecuperarCuenta = lazy(() => import("../pages/public/RecuperarCuenta"));
const ActualizarPassword = lazy(() =>
  import("../pages/public/ActualizarPassword")
);
const VerificarCuenta = lazy(() => import("../pages/public/VerificarCuenta"));
const NotAuthorized = lazy(() => import("../pages/public/NotAuthorized"));
const Nosotros = lazy(() => import("../pages/public/Nosotros"));
const ProcesarResultado = lazy(() =>
  import("../pages/public/ProcesarResultado")
);
const Materias = lazy(() => import("../pages/public/Materias"));

// Lazy loading de componentes privados
const Perfil = lazy(() => import("../pages/private/Perfil"));
const MisCursos = lazy(() => import("../pages/private/MisCursos"));
const MiProgreso = lazy(() => import("../pages/private/MiProgreso"));
const ExamenDetalle = lazy(() => import("../pages/private/ExamenDetalle"));
const PremiumConfiguracion = lazy(() =>
  import("../pages/private/PremiumConfiguracion")
);
const PremiumExamen = lazy(() => import("../pages/private/PremiumExamen"));
const ProcesarResultadoSimulacro = lazy(() =>
  import("../pages/private/ProcesarResultadoSimulacro")
);
const ResultadoSimulacro = lazy(() =>
  import("../pages/private/ResultadoSimulacro")
);
const VisualizarIntentoSimulacro = lazy(() =>
  import("../pages/private/VisualizarIntentoSimulacro")
);

// Lazy loading de componentes admin
const HomeAdmin = lazy(() => import("../pages/admin/HomeAdmin"));
const GeneradorMasivo = lazy(() => import("../pages/admin/GeneradorMasivo"));
const PreguntasAdmin = lazy(() => import("../pages/admin/Preguntas"));
const GenerarAdmin = lazy(() => import("../pages/admin/Generar"));
const CargarDocumentos = lazy(() => import("../pages/admin/CargarDocumentos"));
const MateriasAdmin = lazy(() => import("../pages/admin/Materias"));
const GestionarUniversidades = lazy(() =>
  import("../pages/admin/GestionarUniversidades")
);
const GestionarUsuarios = lazy(() =>
  import("../pages/admin/GestionarUsuarios")
);
const Estadisticas = lazy(() => import("../pages/admin/Estadisticas"));
const PagosPendientes = lazy(() => import("../pages/admin/PagosPendientes"));

// Componente de carga
export const LoadingSpinner = () => (
  <div className="flex justify-center items-center min-h-screen">
    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
  </div>
);

// Componentes de ruta
export const PrivateRoute = () => {
  const { session } = useAuth();
  return session ? <Outlet /> : <Navigate to="/iniciar-sesion" replace />;
};

export const HomePage = () => {
  const { session, userProfile } = useAuth();
  const roleName = userProfile?.rol?.nombre?.toLowerCase() || "";
  const isAdmin =
    roleName === "administrador" || roleName === "superadministrador";

  if (session && !isAdmin) {
    const completed = localStorage.getItem(`rumbou-diagnostic-done-${session.user.id}`);
    return completed ? <HomeUser /> : <Navigate to="/test-inicial" replace />;
  }
  return <Home />;
};

const MisRutas = () => {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <Routes>
        {/* Ruta para No Autorizado */}
        <Route path="/no-autorizado" element={<NotAuthorized />} />

        {/* Rutas Públicas con Layout Principal */}
        <Route path="/" element={<Layout />}>
          <Route index element={<HomePage />} />
          {/* <Route path="/materias" element={<Materias />} /> */}
          <Route path="/materias/:idMateria" element={<MateriaExamen />} />
          <Route path="/examen" element={<PaginaExamen />} />
          <Route
            path="/examen/procesar-resultado"
            element={<ProcesarResultado />}
          />
          <Route path="/examen/resultados" element={<ResultadosExamen />} />
          <Route
            path="/examen/visualizarintento"
            element={<VisualizarIntentoExamen />}
          />
          <Route path="/registrarse" element={<Registrarse />} />
          <Route path="/iniciar-sesion" element={<IniciarSesion />} />
          <Route path="/recuperar-cuenta" element={<RecuperarCuenta />} />
          <Route path="/actualizar-password" element={<ActualizarPassword />} />
          <Route path="/verificar-cuenta" element={<VerificarCuenta />} />
          <Route path="/nosotros" element={<Nosotros />} />
          <Route path="/premium" element={<Premium />} />

          {/* Rutas Privadas de Usuario */}
          <Route element={<PrivateRoute />}>
            <Route path="/test-inicial" element={<DiagnosticTest />} />
            <Route path="/pagos" element={<PaymentPage />} />
            <Route path="/perfil" element={<Perfil />} />
            <Route path="/mis-cursos" element={<MisCursos />} />
            <Route path="/mi-progreso" element={<MiProgreso />} />
            <Route path="/mi-progreso/:id" element={<ExamenDetalle />} />
            <Route path="/simulacro" element={<PremiumConfiguracion />} />
            <Route path="/simulacro/examen" element={<PremiumExamen />} />
            <Route
              path="/simulacro/procesar-resultado"
              element={<ProcesarResultadoSimulacro />}
            />
            <Route
              path="/simulacro/resultados"
              element={<ResultadoSimulacro />}
            />
            <Route
              path="/simulacro/visualizarintento"
              element={<VisualizarIntentoSimulacro />}
            />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>

        {/* Rutas del Panel de Administración Protegidas */}
        <Route element={<AdminRoute />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<HomeAdmin />} />
            <Route path="generar-masiva" element={<GeneradorMasivo />} />
            <Route path="preguntas" element={<PreguntasAdmin />} />
            <Route path="generar" element={<GenerarAdmin />} />
            <Route path="cargar-documentos" element={<CargarDocumentos />} />
            <Route path="materias" element={<MateriasAdmin />} />
            <Route path="universidades" element={<GestionarUniversidades />} />
            <Route path="usuarios" element={<GestionarUsuarios />} />
            <Route path="pagos" element={<PagosPendientes />} />
            <Route path="estadisticas" element={<Estadisticas />} />
          </Route>
        </Route>
      </Routes>
    </Suspense>
  );
};

export default MisRutas;
