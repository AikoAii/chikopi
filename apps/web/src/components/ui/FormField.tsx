import type { ComponentChildren } from "preact";

export interface FormFieldProps {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  required?: boolean;
  children: ComponentChildren;
}

export function FormField({ id, label, error, hint, required, children }: FormFieldProps) {
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;

  return (
    <div class="flex flex-col gap-1.5">
      <label for={id} class="text-sm font-medium text-ink">
        {label}
        {required && <span class="ml-0.5 text-[var(--color-status-danger)]">*</span>}
      </label>
      {children}
      {hint && !error && (
        <p id={hintId} class="text-xs text-ink-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} role="alert" class="text-xs font-medium text-[var(--color-status-danger)]">
          {error}
        </p>
      )}
    </div>
  );
}
