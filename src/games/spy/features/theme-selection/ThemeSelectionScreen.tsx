import { useState } from "react";
import { sortByDifficulty, type ThemeDifficulty, type ThemeSortOrder } from "../../../../shared/lib/themeDifficulty";
import { AppShell } from "../../../../shared/ui/AppShell";
import { Button } from "../../../../shared/ui/Button";
import { Card } from "../../../../shared/ui/Card";
import { InteractiveCard } from "../../../../shared/ui/InteractiveCard";
import { ScreenHeader } from "../../../../shared/ui/ScreenHeader";
import { SettingsButton } from "../../../../shared/ui/SettingsButton";
import { ThemeDifficultyBadge } from "../../../../shared/ui/ThemeDifficultyBadge";
import { ThemeSortControl } from "../../../../shared/ui/ThemeSortControl";
import { getWordPackIcon } from "../../../../shared/ui/wordPackIcons";
import styles from "./ThemeSelectionScreen.module.css";

export interface ThemeOption {
  id: string;
  name: string;
  description: string;
  sensitive?: boolean;
  difficulty?: ThemeDifficulty;
}

export interface ThemeSelectionScreenProps {
  themes: readonly ThemeOption[];
  isLoading?: boolean;
  errorMessage?: string;
  onBack: () => void;
  onChooseTheme: (themeId: string) => void;
  onOpenSettings: () => void;
  onRetry?: () => void;
}

export function ThemeSelectionScreen({
  themes,
  isLoading = false,
  errorMessage,
  onBack,
  onChooseTheme,
  onOpenSettings,
  onRetry,
}: ThemeSelectionScreenProps) {
  const [sortOrder, setSortOrder] = useState<ThemeSortOrder>("easy-first");
  return (
    <AppShell ariaLabel="Выбор темы">
      <ScreenHeader
        title="Выберите тему"
        backLabel="Все игры"
        onBack={onBack}
        trailingAction={(
          <div className={styles.actions}>
            {themes.length > 0 ? <ThemeSortControl value={sortOrder} onChange={setSortOrder} /> : null}
            <SettingsButton onClick={onOpenSettings} />
          </div>
        )}
      />

      {isLoading ? (
        <Card role="status" aria-live="polite">
          Загружаем темы…
        </Card>
      ) : null}

      {errorMessage ? (
        <Card className={styles.error} tone="danger" role="alert">
          <p>{errorMessage}</p>
          {onRetry ? (
            <Button variant="secondary" onClick={onRetry}>
              Попробовать снова
            </Button>
          ) : null}
        </Card>
      ) : null}

      {!isLoading && !errorMessage && themes.length === 0 ? (
        <Card role="status">Пока нет доступных тематик.</Card>
      ) : null}

      <div className={styles.list} role="group" aria-label="Доступные темы">
        {sortByDifficulty(themes, sortOrder).map((theme) => (
          <InteractiveCard
            key={theme.id}
            Icon={getWordPackIcon(theme.id)}
            title={theme.name}
            description={theme.description}
            meta={<ThemeDifficultyBadge difficulty={theme.difficulty} />}
            onClick={() => onChooseTheme(theme.id)}
          />
        ))}
      </div>
    </AppShell>
  );
}
