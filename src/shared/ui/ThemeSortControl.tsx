import { ArrowDownWideNarrow, ArrowUpWideNarrow, Check } from "lucide-react";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import type { ThemeSortOrder } from "../lib/themeDifficulty";
import { Button } from "./Button";
import styles from "./ThemeSortControl.module.css";

interface ThemeSortControlProps {
  value: ThemeSortOrder;
  onChange: (value: ThemeSortOrder) => void;
}

const OPTIONS = [
  { value: "hard-first", label: "Сначала сложнее" },
  { value: "easy-first", label: "Сначала легче" },
] as const;

export function ThemeSortControl({ value, onChange }: ThemeSortControlProps) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLSpanElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const items = useRef<Array<HTMLButtonElement | null>>([]);
  const initialFocus = useRef(0);
  const menuId = useId();
  const Icon = value === "hard-first" ? ArrowDownWideNarrow : ArrowUpWideNarrow;
  const selected = OPTIONS.findIndex((option) => option.value === value);

  useEffect(() => {
    if (!open) return;
    items.current[initialFocus.current]?.focus();
    const dismiss = (event: PointerEvent) => {
      if (event.target instanceof Node && !root.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [open]);

  function show(index: number) {
    initialFocus.current = index;
    setOpen(true);
  }

  function close() {
    setOpen(false);
    trigger.current?.focus();
  }

  function navigate(event: KeyboardEvent<HTMLSpanElement>) {
    const index = items.current.indexOf(document.activeElement as HTMLButtonElement);
    let next: number | undefined;
    if (event.key === "ArrowDown") next = (index + 1) % OPTIONS.length;
    if (event.key === "ArrowUp") next = (index + OPTIONS.length - 1) % OPTIONS.length;
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = OPTIONS.length - 1;
    if (next !== undefined) {
      event.preventDefault();
      items.current[next]?.focus();
    } else if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      close();
    } else if (event.key === "Tab") {
      close();
    }
  }

  return (
    <span ref={root} className={styles.control} onBlur={(event) => {
      if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
    }}>
      <Button
        ref={trigger}
        variant="quiet"
        className={styles.trigger}
        aria-label="Сортировка тем"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        title={`Сортировка: ${OPTIONS[selected]?.label}`}
        onClick={() => open ? close() : show(selected)}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            show(event.key === "ArrowDown" ? 0 : OPTIONS.length - 1);
          }
        }}
      >
        <Icon aria-hidden="true" focusable="false" size={22} strokeWidth={1.8} />
      </Button>
      {open ? (
        <span id={menuId} role="menu" aria-label="Порядок тем" className={styles.menu} onKeyDown={navigate}>
          {OPTIONS.map((option, index) => (
            <button
              key={option.value}
              ref={(element) => { items.current[index] = element; }}
              type="button"
              role="menuitemradio"
              aria-checked={value === option.value}
              tabIndex={-1}
              className={styles.option}
              onClick={() => { onChange(option.value); close(); }}
            >
              <span>{option.label}</span>
              <Check aria-hidden="true" size={16} className={value === option.value ? undefined : styles.hidden} />
            </button>
          ))}
        </span>
      ) : null}
    </span>
  );
}
