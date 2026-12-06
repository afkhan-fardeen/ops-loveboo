"use client";
import { useRef, useState, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { AlertDialog } from "@astryxdesign/core/AlertDialog";
import { Button, type ButtonProps } from "@astryxdesign/core/Button";

type Props = {
  label: string;
  variant?: ButtonProps["variant"];
  size?: ButtonProps["size"];
  width?: ButtonProps["width"];
  icon?: ReactNode;
  /** Ask first. The form is submitted only after the person confirms. */
  confirm?: string;
  confirmTitle?: string;
  confirmLabel?: string;
};

/**
 * Submit button that shows a spinner while its form action runs.
 * With `confirm`, it first opens a dialog and submits the form on Confirm.
 */
export default function SubmitButton({ label, variant = "primary", size, width, icon, confirm, confirmTitle, confirmLabel }: Props) {
  const { pending } = useFormStatus();
  const [open, setOpen] = useState(false);
  const form = useRef<HTMLFormElement | null>(null);

  if (!confirm) return <Button type="submit" label={label} variant={variant} size={size} width={width} icon={icon} isLoading={pending} />;

  const danger = variant === "destructive";
  return (
    <>
      <Button type="button" label={label} variant={variant} size={size} width={width} icon={icon} isLoading={pending}
        onClick={(e) => { form.current = e.currentTarget.form; setOpen(true); }} />
      <AlertDialog
        isOpen={open}
        onOpenChange={setOpen}
        title={confirmTitle ?? (danger ? "Are you sure?" : "Please confirm")}
        description={confirm}
        actionLabel={confirmLabel ?? (danger ? "Delete" : "Confirm")}
        actionVariant={danger ? "destructive" : "primary"}
        onAction={() => { setOpen(false); form.current?.requestSubmit(); }}
      />
    </>
  );
}
