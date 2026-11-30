import { Layers3 } from "lucide-react";

import { DurationField } from "../../../../shared/ui/DurationField";
import { PresetNumberField } from "../../../../shared/ui/PresetNumberField";
import { HAT_LIMITS } from "../../domain/setup";
import { formatHatWords } from "../stagePresentation";
import styles from "./HatRules.module.css";

export interface HatRulesProps {
  wordCount: number;
  durationSeconds: number;
  availableWordCount: number;
  onWordCountChange: (count: number) => void;
  onDurationChange: (seconds: number) => void;
}

export function HatRules(props: HatRulesProps) {
  const maximumWords = Math.max(
    HAT_LIMITS.minWords,
    Math.min(HAT_LIMITS.maxWords, props.availableWordCount),
  );
  return (
    <div className={styles.root}>
      <h2 className={styles.title}>Правила</h2>
      <div className={styles.setting}>
        <div className={styles.settingTitle}>
          <Layers3 aria-hidden="true" size={22} />
          <strong>Слов в шляпе</strong>
        </div>
        <PresetNumberField
          label="Слов в шляпе"
          value={props.wordCount}
          presets={[10, 30, 50].map((count) => ({
            value: count,
            label: `${count} слов`,
          }))}
          min={HAT_LIMITS.minWords}
          max={maximumWords}
          customLabel="Своё количество слов"
          customPlaceholder="XX"
          suffix={wordUnit(props.wordCount)}
          onChange={props.onWordCountChange}
        />
        <p className={styles.hint}>
          Доступно в выбранных темах: {formatHatWords(props.availableWordCount)}
        </p>
      </div>
      <DurationField
        label="Время хода"
        customLabel="Своё время хода"
        value={props.durationSeconds}
        min={HAT_LIMITS.minDurationSeconds}
        max={HAT_LIMITS.maxDurationSeconds}
        onChange={props.onDurationChange}
      />
    </div>
  );
}

function wordUnit(count: number): string {
  return formatHatWords(count).split(" ")[1] ?? "слов";
}
