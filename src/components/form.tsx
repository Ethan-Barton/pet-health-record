"use client";

import { createContext, use, useActionState, useEffect, useRef, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import type { FormState } from "@/lib/validation";
import { AlertIcon, CheckIcon } from "./icons";
import { buttonStyles, cx } from "./ui";

type Action = (state: FormState, formData: FormData) => Promise<FormState>;

const FormStateContext = createContext<FormState>({});

/**
 * Wraps a Server Action with useActionState. Fields read errors and previously
 * submitted values from context, so server-rendered pages can compose forms
 * from plain field components.
 */
export function ActionForm({
  action,
  children,
  submitLabel,
  resetOnSuccess = false,
  className,
  submitClassName,
}: {
  action: Action;
  children: ReactNode;
  submitLabel: string;
  resetOnSuccess?: boolean;
  className?: string;
  submitClassName?: string;
}) {
  const [state, formAction] = useActionState(action, {});
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.ok && resetOnSuccess) formRef.current?.reset();
  }, [state, resetOnSuccess]);

  return (
    <FormStateContext value={state}>
      <form ref={formRef} action={formAction} className={cx("space-y-4", className)} noValidate>
        {state.error ? (
          <p
            role="alert"
            className="flex items-start gap-2 rounded-md border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800"
          >
            <AlertIcon className="mt-0.5 size-4 shrink-0" />
            {state.error}
          </p>
        ) : null}
        {state.ok && state.message ? (
          <p
            role="status"
            className="bg-brand-50 text-brand-800 border-brand-200 flex items-start gap-2 rounded-md border px-3.5 py-2.5 text-sm"
          >
            <CheckIcon className="mt-0.5 size-4 shrink-0" />
            {state.message}
          </p>
        ) : null}
        {children}
        <SubmitButton className={submitClassName}>{submitLabel}</SubmitButton>
      </form>
    </FormStateContext>
  );
}

export function SubmitButton({
  children,
  className,
  variant = "primary",
  pendingLabel = "Saving…",
}: {
  children: ReactNode;
  className?: string;
  variant?: keyof typeof buttonStyles;
  pendingLabel?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={cx(buttonStyles[variant], className)}>
      {pending ? pendingLabel : children}
    </button>
  );
}

const inputClass =
  "block w-full rounded-md border border-stone-300 bg-sheet px-3 py-2.5 text-[0.95rem] text-stone-900 shadow-[inset_0_1px_2px_rgb(31_28_21/0.05)] transition placeholder:text-stone-400 hover:border-stone-400 focus:border-brand-600 focus:ring-4 focus:ring-brand-600/12 focus:outline-none aria-invalid:border-red-500 aria-invalid:focus:ring-red-500/15";

function useField(name: string, defaultValue?: string) {
  const state = use(FormStateContext);
  const error = state.fieldErrors?.[name]?.[0];
  // After a failed submit, show what the user typed rather than the original value.
  const value = state.ok ? defaultValue : (state.values?.[name] ?? defaultValue);
  return { error, value };
}

function FieldShell({
  name,
  label,
  hint,
  error,
  children,
  className,
}: {
  name: string;
  label: string;
  hint?: ReactNode;
  error?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label htmlFor={`field-${name}`} className="label-mono mb-1.5 block text-stone-600">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`field-${name}-error`} className="mt-1.5 text-sm text-red-600">
          {error}
        </p>
      ) : hint ? (
        <p className="mt-1.5 text-xs text-stone-500">{hint}</p>
      ) : null}
    </div>
  );
}

type BaseFieldProps = {
  name: string;
  label: string;
  hint?: ReactNode;
  defaultValue?: string;
  required?: boolean;
  className?: string;
};

export function TextField({
  type = "text",
  placeholder,
  autoComplete,
  step,
  min,
  max,
  ...props
}: BaseFieldProps & {
  type?: "text" | "email" | "password" | "date" | "number";
  placeholder?: string;
  autoComplete?: string;
  step?: string;
  min?: string;
  max?: string;
}) {
  const { error, value } = useField(props.name, props.defaultValue);
  return (
    <FieldShell {...props} error={error}>
      <input
        id={`field-${props.name}`}
        name={props.name}
        type={type}
        defaultValue={type === "password" ? undefined : value}
        placeholder={placeholder}
        autoComplete={autoComplete}
        step={step}
        min={min}
        max={max}
        required={props.required}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `field-${props.name}-error` : undefined}
        className={inputClass}
      />
    </FieldShell>
  );
}

export function TextAreaField({ rows = 3, ...props }: BaseFieldProps & { rows?: number }) {
  const { error, value } = useField(props.name, props.defaultValue);
  return (
    <FieldShell {...props} error={error}>
      <textarea
        id={`field-${props.name}`}
        name={props.name}
        rows={rows}
        defaultValue={value}
        aria-invalid={error ? true : undefined}
        className={inputClass}
      />
    </FieldShell>
  );
}

export function SelectField({
  options,
  placeholder,
  ...props
}: BaseFieldProps & { options: { value: string; label: string }[]; placeholder?: string }) {
  const { error, value } = useField(props.name, props.defaultValue);
  return (
    <FieldShell {...props} error={error}>
      <select
        id={`field-${props.name}`}
        name={props.name}
        defaultValue={value ?? ""}
        aria-invalid={error ? true : undefined}
        className={inputClass}
      >
        {placeholder ? (
          <option value="" disabled>
            {placeholder}
          </option>
        ) : null}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </FieldShell>
  );
}

export function CheckboxField({
  name,
  label,
  defaultChecked,
}: {
  name: string;
  label: string;
  defaultChecked?: boolean;
}) {
  const state = use(FormStateContext);
  const checked = state.values && !state.ok ? state.values[name] === "on" : defaultChecked;
  return (
    <label className="flex items-center gap-2.5 text-sm text-stone-700">
      <input
        type="checkbox"
        name={name}
        defaultChecked={checked}
        className="accent-brand-600 size-4 rounded border-stone-300"
      />
      {label}
    </label>
  );
}

/** A one-button form for deletes and toggles, with an optional confirm prompt. */
export function ActionButton({
  action,
  children,
  confirm,
  variant = "danger",
  className,
}: {
  action: () => Promise<FormState | void>;
  children: ReactNode;
  confirm?: string;
  variant?: keyof typeof buttonStyles;
  className?: string;
}) {
  const [state, formAction] = useActionState(async () => (await action()) ?? {}, {} as FormState);
  return (
    <form
      action={formAction}
      onSubmit={(event) => {
        if (confirm && !window.confirm(confirm)) event.preventDefault();
      }}
      className="inline"
    >
      <SubmitButton
        variant={variant}
        pendingLabel="Working…"
        className={cx("px-2.5 py-1.5", className)}
      >
        {children}
      </SubmitButton>
      {state.error ? <span className="ml-2 text-sm text-red-600">{state.error}</span> : null}
    </form>
  );
}
