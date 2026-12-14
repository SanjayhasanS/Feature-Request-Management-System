import { useEffect, useState } from "react";
import "./LoginStage.css";

const WORDS = ["Share it.", "Track it.", "Build it."];

export default function LoginStage({ children }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setIndex((i) => (i + 1) % WORDS.length), 2000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="stage">
      <h1 className="stage-title">
        Got an idea? <span key={index} className="stage-word">{WORDS[index]}</span>
      </h1>
      <div className="stage-card">{children}</div>
    </div>
  );
}
