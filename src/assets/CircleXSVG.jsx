import React from "react";

const CircleXSVG = ({ color, ancho, alto, clases }) => {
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
      className={`lucide lucide-circle-x-icon lucide-circle-x ${clases}`}
    >
      <circle cx="12" cy="12" r="10" />
      <path d="m15 9-6 6" />
      <path d="m9 9 6 6" />
    </svg>
  );
};

export default CircleXSVG;
