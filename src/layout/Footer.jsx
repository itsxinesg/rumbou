import { Link } from "react-router-dom";
import CorreoSVG from "../assets/CorreoSVG";
import TelefonoSVG from "../assets/TelefonoSVG";
import UbicacionSVG from "../assets/UbicacionSVG";

const currentYear = new Date().getFullYear();

const Footer = () => {
  return (
    <footer className="bg-[#1173D4] text-white ">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex flex-col items-star gap-2">
              <h3 className="text-xl font-bold">RumboU</h3>
              <p className="text-sm opacity-80">
                Estudia a tu ritmo, llega a tu meta.
              </p>
            </div>
            <p className="text-sm opacity-90 leading-relaxed">
              La plataforma web de entrenamiento para la preparación de exámenes
              de ingreso universitario.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold mb-4">Enlaces Rápidos</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link
                  to="/"
                  className="opacity-90 hover:opacity-100 transition-opacity"
                >
                  Inicio
                </Link>
              </li>
              <li>
                <Link
                  to="/"
                  className="opacity-90 hover:opacity-100 transition-opacity"
                >
                  Materias
                </Link>
              </li>
              <li>
                <Link
                  to="/premium"
                  className="opacity-90 hover:opacity-100 transition-opacity"
                >
                  Premium
                </Link>
              </li>
              <li>
                <Link
                  to="/nosotros"
                  className="opacity-90 hover:opacity-100 transition-opacity"
                >
                  Nosotros
                </Link>
              </li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="font-semibold mb-4">Soporte</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link
                  to="/"
                  className="opacity-90 hover:opacity-100 transition-opacity"
                >
                  Centro de Ayuda
                </Link>
              </li>
              <li>
                <Link
                  to="/"
                  className="opacity-90 hover:opacity-100 transition-opacity"
                >
                  Preguntas Frecuentes
                </Link>
              </li>
              <li>
                <Link
                  to="/"
                  className="opacity-90 hover:opacity-100 transition-opacity"
                >
                  Contacto
                </Link>
              </li>
              <li>
                <Link
                  to="/"
                  className="opacity-90 hover:opacity-100 transition-opacity"
                >
                  Términos de Uso
                </Link>
              </li>
              <li>
                <Link
                  to="/"
                  className="opacity-90 hover:opacity-100 transition-opacity"
                >
                  Privacidad
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-semibold mb-4">Contacto</h4>
            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-2">
                <CorreoSVG />
                <span className="opacity-90 break-words">
                  soporte@rumbou.com
                </span>
              </div>
              <div className="flex items-center gap-2">
                <TelefonoSVG />
                <span className="opacity-90">+51 952 123 078</span>
              </div>
              <div className="flex items-center gap-2">
                <UbicacionSVG />
                <span className="opacity-90">Ciudad Universitaria</span>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-primary-foreground/20 mt-8 pt-8 text-center">
          <p className="text-sm opacity-80">
            RumboU - Todos los derechos reservados © {currentYear}.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
