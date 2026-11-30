"use client";

import { useEffect, useRef, useState } from "react";

export function Menu({
  value,
  options,
  onChange,
  wide,
}: {
  value: string;
  options: { value: string; label: string; count?: number }[];
  onChange: (value: string) => void;
  wide?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const current = options.find((item) => item.value === value) ?? options[0];

  useEffect(() => {
    function close(event: MouseEvent) {
      if (!ref.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  return (
    <div className={wide ? "menu wide" : "menu"} ref={ref}>
      <button type="button" className="menu-button" aria-expanded={open} onClick={() => setOpen((item) => !item)}>
        <span>{current?.label ?? "Choose"}</span>
        <Caret up={open} />
      </button>
      {open ? (
        <div className="menu-panel" role="listbox">
          {options.map((option) => (
            <button
              key={option.value || option.label}
              type="button"
              role="option"
              data-on={option.value === value ? "true" : "false"}
              aria-selected={option.value === value}
              onClick={() => {
                onChange(option.value);
                setOpen(false);
              }}
            >
              <Check on={option.value === value} />
              <span>{option.label}</span>
              {option.count != null ? <b>{option.count}</b> : null}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function Caret({ up }: { up: boolean }) {
  return (
    <svg className="caret" width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" data-up={up ? "true" : "false"}>
      <path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}

function Check({ on }: { on: boolean }) {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
      {on ? <path d="M2.5 7.2 5.4 10l6.1-6.2" fill="none" stroke="currentColor" strokeWidth="1.4" /> : null}
    </svg>
  );
}
