import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const ScrollToTop = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    // Scroll suave al top
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "smooth",
    });

    // Opcional: Scroll instantáneo (más abrupto)
    // window.scrollTo(0, 0);
  }, [pathname]);

  return null;
};

export default ScrollToTop;
