import React from "react";

const CircleCheckBigSVG = ({ color, ancho, alto, clases }) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={ancho}
      height={alto}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`lucide lucide-circle-check-big-icon lucide-circle-check-big ${clases}`}
    >
      <path d="M21.801 10A10 10 0 1 1 17 3.335" />
      <path d="m9 11 3 3L22 4" />
    </svg>
  );
};

export default CircleCheckBigSVG;
