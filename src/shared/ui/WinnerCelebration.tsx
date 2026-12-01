import { Medal } from "lucide-react";
import { useRef, useState, type CSSProperties } from "react";

import { Button } from "./Button";
import styles from "./WinnerCelebration.module.css";

/** Celebrates every tied leader with up to three independent confetti bursts. */
export interface WinnerCelebrationProps {
  names: readonly string[];
}

export function WinnerCelebration({ names }: WinnerCelebrationProps) {
  const [bursts, setBursts] = useState([0]);
  const nextBurstId = useRef(1);
  const celebrate = () => {
    const id = nextBurstId.current++;
    setBursts((current) => current.length < 3 ? [...current, id] : current);
  };
  if (names.length === 0) return null;
  const tied = names.length > 1;
  const title = tied ? "Ничья" : names[0];
  return (
    <section className={styles.winner} aria-label={tied ? "Ничья" : "Победившая команда"}>
      <Button className={styles.medal} variant="quiet"
        aria-label={tied ? "Отпраздновать ничью" : `Поздравить команду «${title}»`}
        onClick={celebrate}>
        <Medal aria-hidden="true" size={64} strokeWidth={1.6} />
      </Button>
      <h2>{title}</h2>
      {tied ? <p>{names.join(" · ")}</p> : null}
      {bursts.map((burst) => (
        <div key={burst} className={styles.confetti} aria-hidden="true"
          onAnimationEnd={(event) => {
            if (event.target === event.currentTarget) {
              setBursts((current) => current.filter((id) => id !== burst));
            }
          }}>
          {Array.from({ length: 96 }, (_, index) => (
            <i key={index} style={particleStyle(index, burst)} />
          ))}
        </div>
      ))}
    </section>
  );
}

function particleStyle(index: number, burst: number): CSSProperties {
  const seed = index + burst * 101;
  return {
    left: `${(index + 0.5) / 96 * 100}%`,
    "--drift": `${(particleNoise(seed + 53) - 0.5) * 50}px`,
    "--spin": `${(particleNoise(seed + 79) - 0.5) * 1080}deg`,
    animationDelay: `${Math.round(particleNoise(seed + 17) * 1520)}ms`,
  } as CSSProperties;
}

// Stable visual noise decorrelates launch times from horizontal positions.
function particleNoise(seed: number): number {
  const value = Math.sin(seed * 127.1) * 43758.5453;
  return value - Math.floor(value);
}
