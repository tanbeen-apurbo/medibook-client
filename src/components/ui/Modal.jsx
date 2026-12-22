"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AlertTriangle, X } from "lucide-react";
import { Spinner } from "./Primitives";

// Accessible-ish modal rendered into <body> with a portal.
// - closes on Escape and backdrop click
// - locks background scrolling while open
export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  size = "md",
}) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return undefined;

    const handleKey = (event) => {
      if (event.key === "Escape") onClose?.();
    };

    document.addEventListener("keydown", handleKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, onClose]);

  if (!open || !mounted) return null;

  const widths = {
    sm: "max-w-md",
    md: "max-w-lg",
    lg: "max-w-2xl",
    xl: "max-w-4xl",
  };

  return createPortal(
    <div className="fixed inset-0 z-[110] flex items-end justify-center p-0 sm:items-center sm:p-6">
      <button
        type="button"
        aria-label="Close dialog"
        onClick={onClose}
        className="absolute inset-0 cursor-default bg-black/55 backdrop-blur-sm animate-fade-in"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label={title || "Dialog"}
        className={`relative z-10 max-h-[92vh] w-full overflow-y-auto rounded-t-[2rem] border border-border bg-surface p-6 shadow-lift animate-scale-in sm:rounded-[2rem] sm:p-7 ${widths[size] || widths.md}`}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            {title && (
              <h2 className="font-display text-2xl font-semibold leading-tight text-text">
                {title}
              </h2>
            )}
            {description && (
              <p className="mt-2 text-sm leading-relaxed text-muted">{description}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="icon-btn h-9 w-9 shrink-0"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {children && <div className="mt-6">{children}</div>}

        {footer && (
          <div className="mt-7 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}

// A ready-made "Are you sure?" dialog used for cancel/delete/decline actions.
export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title = "Are you sure?",
  message = "This action cannot be undone.",
  confirmLabel = "Confirm",
  cancelLabel = "Keep it",
  danger = true,
  loading = false,
}) {
  return (
    <Modal
      open={open}
      onClose={loading ? () => {} : onClose}
      title={title}
      description={message}
      size="sm"
      footer={
        <>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={onClose}
            disabled={loading}
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            className={`btn ${danger ? "btn-danger" : "btn-primary"}`}
            onClick={onConfirm}
            disabled={loading}
          >
            {loading && <Spinner className="h-4 w-4" />}
            {confirmLabel}
          </button>
        </>
      }
    >
      <div
        className={`flex items-center gap-3 rounded-2xl border p-4 text-sm ${
          danger
            ? "border-rose-500/25 bg-rose-500/5 text-rose-700 dark:text-rose-300"
            : "border-brand/25 bg-brand/5 text-brand-strong"
        }`}
      >
        <AlertTriangle className="h-5 w-5 shrink-0" />
        <span>Please review this carefully before continuing.</span>
      </div>
    </Modal>
  );
}
