"use client";

import * as React from "react";
import { cn } from "@/lib/cn";
import { ErrorSummary } from "./error-summary";
import { Field } from "./label";

/** Returns what is wrong with a value, or nothing when it is fine. */
export type FormRule = (value: string, data: FormData) => string | null | undefined | false;
export type FormErrors = Record<string, string>;

export interface FormProps extends Omit<React.FormHTMLAttributes<HTMLFormElement>, "onSubmit"> {
  /** One rule for each field name. */
  rules?: Record<string, FormRule>;
  /** Called when every rule passes. Return errors by field name to show what the server refused. */
  onSubmit: (values: Record<string, FormDataEntryValue>, data: FormData) => void | FormErrors | Promise<void | FormErrors>;
  /** List the problems at the top, for long forms. */
  summary?: boolean;
  /** Shown when `onSubmit` throws. */
  failText?: React.ReactNode;
}

const FormContext = React.createContext<{ id: string; errors: FormErrors; busy: boolean } | null>(null);

/** The errors by field name, and whether the form is being sent. For a submit button inside the form. */
export function useFormState() {
  const c = React.useContext(FormContext);
  if (!c) throw new Error("useFormState and FormField belong inside a Form.");
  return c;
}

/** Runs every rule over the form's values. */
export function checkForm(data: FormData, rules: Record<string, FormRule>): FormErrors {
  const errors: FormErrors = {};
  for (const [name, rule] of Object.entries(rules)) {
    const v = data.get(name);
    const text = rule(typeof v === "string" ? v : v?.name ?? "", data);
    if (text) errors[name] = text;
  }
  return errors;
}

/** A form that checks its fields when it is sent, then again as people fix them. Works with any control that has a name. */
export const Form = React.forwardRef<HTMLFormElement, FormProps>(
  ({ rules = {}, onSubmit, summary, failText = "That did not go through. Your answers are still here, so try again.", onChange, className, children, ...props }, ref) => {
    const id = React.useId();
    const [errors, setErrors] = React.useState<FormErrors>({});
    const [busy, setBusy] = React.useState(false);
    const [failed, setFailed] = React.useState(false);
    const [refused, setRefused] = React.useState(0);
    const tried = React.useRef(false);
    const server = React.useRef<FormErrors>({});
    const top = React.useRef<HTMLDivElement>(null);

    // After a failed try, go to the list of problems, or to the first field that has one.
    React.useEffect(() => {
      if (!refused) return;
      if (top.current) top.current.focus();
      else document.querySelector<HTMLElement>(`[data-form="${id}"] [aria-invalid="true"]`)?.focus();
    }, [refused, id]);

    const refuse = (e: FormErrors) => { setErrors(e); setRefused((n) => n + 1); };

    return (
      <FormContext.Provider value={{ id, errors, busy }}>
        <form
          ref={ref}
          noValidate
          data-form={id}
          aria-busy={busy || undefined}
          className={cn("grid gap-6", className)}
          onChange={(e) => {
            onChange?.(e);
            if (!tried.current) return;
            const name = (e.target as unknown as HTMLInputElement).name;
            // What the server refused stays until that field changes.
            delete server.current[name];
            setErrors({ ...server.current, ...checkForm(new FormData(e.currentTarget), rules) });
          }}
          onSubmit={async (e) => {
            e.preventDefault();
            if (busy) return;
            tried.current = true;
            setFailed(false);
            server.current = {};
            const data = new FormData(e.currentTarget);
            const wrong = checkForm(data, rules);
            if (Object.keys(wrong).length) return refuse(wrong);
            setErrors({});
            setBusy(true);
            try {
              const said = await onSubmit(Object.fromEntries(data), data);
              if (said && Object.keys(said).length) {
                server.current = { ...said };
                refuse(said);
              }
            } catch {
              setFailed(true);
            } finally {
              setBusy(false);
            }
          }}
          {...props}
        >
          {summary && <ErrorSummary ref={top} errors={Object.entries(errors).map(([name, text]) => ({ id: `${id}-${name}`, text }))} />}
          {children}
          {failed && <p role="alert" className="text-sm text-danger-wash-ink">{failText}</p>}
        </form>
      </FormContext.Provider>
    );
  },
);
Form.displayName = "Form";

export interface FormFieldProps {
  /** The control's name, and its key in `rules` and the values. */
  name: string;
  label?: React.ReactNode;
  hint?: React.ReactNode;
  /** One control. It gets the name, the id and the error. */
  children: React.ReactElement;
  className?: string;
}

/** A label, one control and its message, joined to the form by name. */
export function FormField({ name, label, hint, children, className }: FormFieldProps) {
  const { id, errors } = useFormState();
  return (
    <Field label={label} hint={hint} error={errors[name]} htmlFor={`${id}-${name}`} className={className}>
      {React.cloneElement(children as React.ReactElement<{ name?: string }>, { name })}
    </Field>
  );
}
