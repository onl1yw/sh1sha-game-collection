import { Clock3 } from "lucide-react";

import { PresetNumberField } from "./PresetNumberField";
import styles from "./DurationField.module.css";

export interface DurationFieldProps {
  label: string;
  customLabel: string;
  value: number;
  min: number;
  max: number;
  onChange: (seconds: number) => void;
}

const PRESETS = [15, 30, 60].map((value) => ({ value, label: `${value} сек` }));

/** Russian duration presets and custom input; all numeric values are seconds. */
export function DurationField({ label, customLabel, value, min, max, onChange }: DurationFieldProps) {
  return (
    <div className={styles.root}>
      <div className={styles.title}>
        <Clock3 aria-hidden="true" size={22} />
        <strong>{label}</strong>
      </div>
      <PresetNumberField
        label={label}
        customLabel={customLabel}
        value={value}
        min={min}
        max={max}
        presets={PRESETS}
        customPlaceholder="XX"
        suffix="сек"
        onChange={onChange}
      />
    </div>
  );
}
