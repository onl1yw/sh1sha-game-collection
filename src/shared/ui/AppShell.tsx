import { useEffect, useRef, type ReactNode } from "react";

import { ActionBar } from "./ActionBar";
import styles from "./AppShell.module.css";

export interface AppShellProps {
  children: ReactNode;
  actions?: ReactNode;
  ariaLabel?: string;
  focusOnMount?: boolean;
}

export function AppShell({ children, actions, ariaLabel, focusOnMount = true }: AppShellProps) {
  const mainRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (focusOnMount) mainRef.current?.focus();
  }, [focusOnMount]);

  return (
    <div
      className={styles.viewport}
      data-has-actions={actions ? "true" : undefined}
    >
      <main
        ref={mainRef}
        className={styles.content}
        aria-label={ariaLabel}
        tabIndex={-1}
      >
        {children}
      </main>
      {actions ? <ActionBar>{actions}</ActionBar> : null}
    </div>
  );
}
