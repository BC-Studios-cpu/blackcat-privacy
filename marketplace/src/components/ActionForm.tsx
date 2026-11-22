"use client";
import { useActionState } from "react";
import type { FormState } from "@/app/actions";
import SubmitButton from "./SubmitButton";

export default function ActionForm({ action, children, submitLabel, className = "space-y-4" }: {
  action: (state: FormState, fd: FormData) => Promise<FormState>;
  children: React.ReactNode;
  submitLabel: string;
  className?: string;
}) {
  const [state, formAction] = useActionState(action, undefined);
  return (
    <form action={formAction} className={className}>
      {children}
      {state?.error && <p className="whitespace-pre-line rounded-md bg-brand-50 p-3 text-sm text-brand-700">{state.error}</p>}
      {state?.ok && <p className="rounded-md bg-green-50 p-3 text-sm text-green-800">{state.ok}</p>}
      <SubmitButton className="btn-primary">{submitLabel}</SubmitButton>
    </form>
  );
}
