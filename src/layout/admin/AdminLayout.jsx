import { useState } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import useAuth from "../../hooks/useAuth";

// --- Icon Components ---
const HomeIcon = () => (
  <span role="img" aria-label="Inicio">
    🏠
  </span>
);
const DashboardIcon = () => (
  <span role="img" aria-label="Dashboard">
    📊
  </span>
);
const BulkIcon = () => (
  <span role="img" aria-label="Bulk Generation">
    ⚙️
  </span>
);
const QuestionsIcon = () => (
  <span role="img" aria-label="Questions">
    ❓
  </span>
);
const GenerateIcon = () => (
  <span role="img" aria-label="Generate">
    🤖
  </span>
);
const MaterialsIcon = () => (
  <span role="img" aria-label="Materials">
    📚
  </span>
);
const UsersIcon = () => (
  <span role="img" aria-label="Users">
    👥
  </span>
);
const StatsIcon = () => (
  <span role="img" aria-label="Statistics">
    📈
  </span>
);
const BookIcon = () => (
  <span role="img" aria-label="Logo">
    📖
  </span>
);
const LogOutIcon = () => (
  <span role="img" aria-label="Log Out">
    [→
  </span>
);
const HamburgerIcon = () => <span className="text-2xl">☰</span>;
const CloseIcon = () => <span className="text-2xl">×</span>;
const UniversityIcon = () => (
  <span role="img" aria-label="University">
    🎓
  </span>
);

// Modificamos NavItem para aceptar un onClick
const NavItem = ({ icon, text, active = false, to, onClick }) => (
  <Link
    to={to}
    onClick={onClick} // Añadimos el evento onClick al Link
    className={`flex items-center space-x-3 px-3 py-2 rounded-md text-sm font-medium ${
      active
        ? "bg-blue-50 text-blue-700"
        : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
    }`}
  >
    {icon}
    <span>{text}</span>
  </Link>
);

const AdminLayout = () => {
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const { userProfile, signOut } = useAuth();
  const location = useLocation();
  const correo = userProfile?.correo;

  const getActivePage = (pathname) => {
    if (pathname === "/") return "Inicio";
    if (pathname === "/admin") return "Dashboard";
    if (pathname.startsWith("/admin/generar-masiva")) return "Gen. Masiva";
    if (pathname.startsWith("/admin/preguntas")) return "Preguntas";
    if (pathname.startsWith("/admin/generar")) return "Generar";
    if (pathname.startsWith("/admin/cargar-documentos"))
      return "Cargar Documentos";
    if (pathname.startsWith("/admin/materias")) return "Materias";
    if (pathname.startsWith("/admin/universidades")) return "Universidades";
    if (pathname.startsWith("/admin/usuarios")) return "Usuarios";
    if (pathname.startsWith("/admin/estadisticas")) return "Estadísticas";

    return "";
  };

  const activePage = getActivePage(location.pathname);

  const handleSignOut = async () => {
    await signOut();
    console.log("Cerrar Sesión");
  };

  // Función para cerrar el sidebar (especialmente en móvil)
  const closeSidebar = () => {
    if (isSidebarOpen) {
      setSidebarOpen(false);
    }
  };

  const navItems = [
    { icon: <HomeIcon />, text: "Inicio", to: "/" },
    { icon: <DashboardIcon />, text: "Dashboard", to: "/admin" },
    { icon: <BulkIcon />, text: "Gen. Masiva", to: "/admin/generar-masiva" },
    { icon: <QuestionsIcon />, text: "Preguntas", to: "/admin/preguntas" },
    { icon: <GenerateIcon />, text: "Generar", to: "/admin/generar" },
    { icon: <MaterialsIcon />, text: "Materias", to: "/admin/materias" },
    {
      icon: <UniversityIcon />,
      text: "Universidades",
      to: "/admin/universidades",
    },
    { icon: <UsersIcon />, text: "Usuarios", to: "/admin/usuarios" },
    { icon: <StatsIcon />, text: "Estadísticas", to: "/admin/estadisticas" },
    {
      icon: <MaterialsIcon />,
      text: "Cargar Documentos",
      to: "/admin/cargar-documentos",
    },
  ];

  return (
    <div className="flex h-screen bg-gray-50 font-sans">
      <button
        onClick={() => setSidebarOpen(!isSidebarOpen)}
        className="lg:hidden fixed top-4 right-4 z-50 bg-blue-600 text-white h-14 w-14 flex items-center justify-center rounded-full shadow-lg"
        aria-label={isSidebarOpen ? "Cerrar menú" : "Abrir menú"}
      >
        {isSidebarOpen ? <CloseIcon /> : <HamburgerIcon />}
      </button>

      {isSidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden fixed inset-0 bg-black/30 z-20"
          aria-hidden="true"
        ></div>
      )}

      <aside
        className={`bg-white w-64 min-h-screen p-4 transform ${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0 transition-transform duration-300 ease-in-out fixed lg:relative z-30 flex flex-col`}
      >
        <div>
          <div className="flex justify-between items-center mb-10">
            <div className="flex items-center space-x-2">
              <div className="bg-blue-600 p-2 rounded-lg text-white">
                <BookIcon />
              </div>
              <h1 className="text-xl font-bold text-gray-900">RumboU</h1>
            </div>
          </div>
          <nav className="space-y-2">
            {navItems.map((item) => (
              <NavItem
                key={item.text}
                icon={item.icon}
                text={item.text}
                active={activePage === item.text}
                to={item.to}
                onClick={closeSidebar} // Pasamos la función aquí
              />
            ))}
          </nav>
        </div>
        <div className="mt-auto">
          <div className="pt-4 border-t border-gray-200">
            <div className="text-left">
              <p className="text-sm font-medium text-gray-700 truncate">
                {correo}
              </p>
              <p className="text-xs text-green-600">Conectado</p>
            </div>
            <button
              onClick={handleSignOut}
              className="w-full flex items-center justify-start space-x-2 text-sm text-gray-600 hover:text-gray-900 mt-4 cursor-pointer"
            >
              <LogOutIcon />
              <span>Cerrar Sesión</span>
            </button>
          </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col overflow-y-auto">
        <main className="p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;