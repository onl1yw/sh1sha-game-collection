import { ArrowRight, ChevronDown, FolderGit2 } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useId, useLayoutEffect, useRef } from "react";

import { AppShell } from "../../shared/ui/AppShell";
import { AppBar } from "../../shared/ui/AppBar";
import { Button } from "../../shared/ui/Button";
import { InteractiveCard } from "../../shared/ui/InteractiveCard";
import { SettingsButton } from "../../shared/ui/SettingsButton";
import { useCollectionIntro } from "./useCollectionIntro";
import { useIntroSnap } from "./useIntroSnap";
import styles from "./GameCollectionScreen.module.css";

const REPOSITORY_URL = "https://github.com/onl1yw/sh1sha-game-collection";

export interface GameCollectionScreenProps {
  games: readonly GameCollectionItem[];
  showIntro?: boolean;
  restoreScroll?: { x: number; y: number };
  onOpenSettings: () => void;
  onOpenGame: (gameId: string) => void;
}

export interface GameCollectionItem {
  id: string;
  title: string;
  description: string;
  continueDescription?: string;
  Icon: LucideIcon;
  iconTone?: "accent" | "danger";
  hasSavedSession: boolean;
}

export function GameCollectionScreen({
  games,
  showIntro = true,
  restoreScroll,
  onOpenSettings,
  onOpenGame,
}: GameCollectionScreenProps) {
  const gamesId = useId();
  const gamesRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const spacerRef = useRef<HTMLDivElement>(null);
  useCollectionIntro(showIntro, titleRef, spacerRef, restoreScroll);
  const settleToGames = useIntroSnap(showIntro, gamesRef);
  useLayoutEffect(() => {
    if (restoreScroll) gamesRef.current?.focus({ preventScroll: true });
  }, [restoreScroll]);
  const scrollToGames = () => {
    gamesRef.current?.focus({ preventScroll: true });
    settleToGames();
  };
  return (
    <AppShell ariaLabel="Коллекция игр" focusOnMount={!restoreScroll}>
      <AppBar>
        <header className={styles.header}>
          <div className={styles.toolbar}>
            <a
              className={styles.github}
              href={REPOSITORY_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Открыть GitHub проекта"
              title="GitHub"
            >
              <FolderGit2 aria-hidden="true" size={22} strokeWidth={1.8} />
              GitHub
            </a>
            <SettingsButton showLabel onClick={onOpenSettings} />
          </div>
          <h1 ref={titleRef} className={styles.title}>
            <span className={`${styles.word} ${styles.brand}`} data-intro-word>sh1sha&apos;s</span>{" "}
            <span className={styles.word} data-intro-word>game</span>{" "}
            <span className={styles.word} data-intro-word>collection</span>
          </h1>
        </header>
      </AppBar>
      {showIntro ? (
        <div ref={spacerRef} className={styles.introSpace}>
          <Button className={styles.scrollCue} variant="quiet" aria-label="Перейти к играм"
            aria-controls={gamesId} onClick={scrollToGames}>
            <ChevronDown aria-hidden="true" size={32} strokeWidth={1.8} />
          </Button>
        </div>
      ) : null}

      <section ref={gamesRef} id={gamesId} className={styles.games} aria-label="Игры" tabIndex={-1}>
        {games.map((game) => (
          <InteractiveCard
            key={game.id}
            Icon={game.Icon}
            {...(game.iconTone ? { iconTone: game.iconTone } : {})}
            layout="tile"
            title={game.title}
            description={
              game.hasSavedSession
                ? (game.continueDescription ?? "Продолжить текущую игру")
                : game.description
            }
            trailing={(
              <ArrowRight aria-hidden="true" size={24} strokeWidth={1.8} />
            )}
            onClick={() => onOpenGame(game.id)}
          />
        ))}
      </section>
    </AppShell>
  );
}
