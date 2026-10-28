import React from 'react';
import { Link } from 'react-router-dom';

// --- Reusable Components ---
const QuestionsIcon = () => <span role="img" aria-label="Questions">❓</span>;
const MaterialsIcon = () => <span role="img" aria-label="Materials">📚</span>;
const UsersIcon = () => <span role="img" aria-label="Users">👥</span>;
const StatsIcon = () => <span role="img" aria-label="Statistics">📈</span>;

const StatCard = ({ title, value, description, Icon }) => (
    <div className="bg-white p-5 rounded-lg shadow-sm border border-gray-200">
        <div className="flex justify-between items-start">
            <div>
                <p className="text-sm font-medium text-gray-500">{title}</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">{value}</p>
                <p className="text-xs text-gray-400 mt-1">{description}</p>
            </div>
            <div className="text-gray-400 mt-1">
                <Icon />
            </div>
        </div>
    </div>
);

const ActionCard = ({ title, description, buttonText, to, primary = false }) => (
    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 flex flex-col">
        <h3 className="text-lg font-bold text-gray-800">{title}</h3>
        <p className="text-gray-600 mt-2 mb-4 flex-grow text-sm">{description}</p>
        <Link 
            to={to}
            className={`w-full text-center sm:w-auto self-start font-semibold py-2 px-4 rounded-lg transition-colors ${primary ? 'bg-blue-600 text-white hover:bg-blue-700' : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'}`}>
            {buttonText}
        </Link>
    </div>
);


const HomeAdmin = () => {
    return (
        <>
            {/* Welcome Header */}
            <div className="mb-8 pt-12 lg:pt-0">
                <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">Bienvenido al Panel de Administración</h1>
                <p className="text-gray-500 mt-1">Gestiona todo desde un solo lugar.</p>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6 mb-8">
                <StatCard title="Total Preguntas" value="0" description="Preguntas registradas" Icon={QuestionsIcon} />
                <StatCard title="Materias" value="7" description="Categorías disponibles" Icon={MaterialsIcon} />
                <StatCard title="Usuarios Activos" value="0" description="Estudiantes registrados" Icon={UsersIcon} />
                <StatCard title="Respuestas" value="0" description="Respuestas totales" Icon={StatsIcon} />
            </div>

            {/* Action Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <ActionCard 
                    title="Gestión de Preguntas" 
                    description="Crea, edita y organiza preguntas por materia y dificultad." 
                    buttonText="Ir a Preguntas"
                    to="/admin/preguntas" // La ruta relativa funciona gracias al enrutamiento anidado
                    primary
                />
                <ActionCard 
                    title="Estadísticas" 
                    description="Revisa el rendimiento de los estudiantes y métricas clave." 
                    buttonText="Ver Estadísticas"
                    to="#" // Ruta de destino temporal
                />
            </div>
        </>
    );
};

export default HomeAdmin;
