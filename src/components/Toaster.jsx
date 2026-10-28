import React, { useEffect, useState } from "react";

// Simple event-based toaster
let listeners = [];

export function showToast({ message = "", type = "success", duration = 3500 }) {
  listeners.forEach((fn) => fn({ message, type, duration }));
}

export default function Toaster() {
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    const handler = (t) => {
      const id = Date.now() + Math.random();
      setToasts((s) => [...s, { ...t, id }]);
      setTimeout(() => {
        setToasts((s) => s.filter((x) => x.id !== id));
      }, t.duration || 3500);
    };
    listeners.push(handler);
    return () => {
      listeners = listeners.filter((l) => l !== handler);
    };
  }, []);

  return (
    <div style={{ position: "fixed", right: 16, bottom: 24, zIndex: 9999 }}>
      {toasts.map((t) => (
        <div
          key={t.id}
          style={{
            marginBottom: 8,
            minWidth: 240,
            padding: "10px 14px",
            borderRadius: 8,
            color: "#fff",
            boxShadow: "0 6px 18px rgba(0,0,0,0.12)",
            background:
              t.type === "error"
                ? "#e11d48"
                : t.type === "warning"
                ? "#f59e0b"
                : "#059669",
          }}
        >
          <div style={{ fontSize: 14, fontWeight: 600 }}>{t.message}</div>
        </div>
      ))}
    </div>
  );
}
