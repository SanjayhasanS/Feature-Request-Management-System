import { useEffect, useRef } from "react";
import "./Backdrop.css";

const ICONS = ["🚀", "⭐", "✨", "🎯", "⚡", "🚀", "⭐", "✨"];

export default function Backdrop() {
  const ref = useRef(null);

  useEffect(() => {
    const move = (e) => {
      ref.current.style.setProperty("--x", `${e.clientX}px`);
      ref.current.style.setProperty("--y", `${e.clientY}px`);
    };
    window.addEventListener("pointermove", move);
    return () => window.removeEventListener("pointermove", move);
  }, []);

  return (
    <div className="backdrop" ref={ref} aria-hidden="true">
      {ICONS.map((icon, i) => (
        <span key={i} className={`floater floater-${i + 1}`}>{icon}</span>
      ))}
    </div>
  );
}
