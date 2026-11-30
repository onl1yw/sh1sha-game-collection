import { AppShell } from "../../../../shared/ui/AppShell";
import { ConfirmAction } from "../../../../shared/ui/ConfirmAction";
import { ScreenHeader } from "../../../../shared/ui/ScreenHeader";
import { SettingsButton } from "../../../../shared/ui/SettingsButton";
import type { NightStepKind } from "../../domain/types";
import { iconForNightStep } from "../rolePresentation";
import styles from "./HostGuideScreen.module.css";

export interface HostGuideScreenProps {
  steps: readonly { kind: NightStepKind; name: string; instruction: string }[];
  onFinish: () => void;
  onOpenSettings: () => void;
}

export function HostGuideScreen(props: HostGuideScreenProps) {
  return (
    <AppShell ariaLabel="Памятка ведущего" actions={(
      <ConfirmAction
        triggerLabel="Завершить игру"
        triggerVariant="secondary"
        prompt="Завершить партию и вернуться к настройкам?"
        confirmLabel="Да, завершить"
        cancelLabel="Продолжить игру"
        onConfirm={props.onFinish}
      />
    )}>
      <ScreenHeader
        title="Мафия"
        description="Памятка для ведущего"
        trailingAction={<SettingsButton onClick={props.onOpenSettings} />}
      />
      <ol className={styles.order} aria-label="Порядок вызова ролей">
        {props.steps.map((step, index) => {
          const Icon = iconForNightStep(step.kind);
          return (
            <li className={styles.step} key={step.kind}>
              <span className={styles.number} aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
              <div className={styles.copy}>
                <h2>{step.name}</h2>
                <p>{step.instruction}</p>
              </div>
              <Icon size={24} aria-hidden="true" />
            </li>
          );
        })}
      </ol>
    </AppShell>
  );
}
