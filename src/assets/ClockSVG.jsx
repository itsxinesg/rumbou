const ClockSVG = ({ className }) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="32"
      height="32"
      viewBox="0 0 24 24"
      fill="none"
      stroke={`${className ? "currentColor" : "#fff"}`}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`w-8 h-8 lucide lucide-clock7-icon lucide-clock-7 ${className}`}
    >
      <path d="M12 6v6l-2 4" />
      <circle cx="12" cy="12" r="10" />
    </svg>
  );
};

export default ClockSVG;
