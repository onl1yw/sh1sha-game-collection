import type { LucideIcon } from "lucide-react";

import styles from "./GameInstruction.module.css";

export interface GameInstructionProps {
  icon: LucideIcon;
  title: string;
  description: string;
}

/** A game-owned rule displayed directly on the page background. */
export function GameInstruction({ icon: Icon, title, description }: GameInstructionProps) {
  return (
    <section className={styles.instruction} aria-label={title}>
      <Icon aria-hidden="true" size={56} strokeWidth={1.6} />
      <h2>{title}</h2>
      <p>{description}</p>
    </section>
  );
}
