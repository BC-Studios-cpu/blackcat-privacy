"use client";
import { useFormStatus } from "react-dom";

export default function SubmitButton({ children, className = "btn-primary w-full", pendingText = "Bitte warten…", disabled = false }: {
  children: React.ReactNode; className?: string; pendingText?: string; disabled?: boolean;
}) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending || disabled} className={className}>
      {pending ? pendingText : children}
    </button>
  );
}
