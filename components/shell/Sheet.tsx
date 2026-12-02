"use client";

/* A native <dialog>: a bottom sheet on phones, a centred card from 1024px.
   Escape, a tap on the backdrop and the Close button all close it, and
   focus goes back to whatever opened it. Styles: .sheet in app/select.css. */

import { useEffect, useId, useRef, type ReactNode } from "react";

export default function Sheet({
  open,
  onClose,
  label,
  children,
}: {
  open: boolean;
  onClose: () => void;
  label: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const titleId = useId();

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      d.showModal();
    } else if (!open && d.open) {
      d.close();
    }
  }, [open]);

  return (
    <dialog
      ref={ref}
      className="sheet"
      aria-labelledby={titleId}
      onClose={() => {
        onClose();
        opener.current?.focus();
        opener.current = null;
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) ref.current?.close();
      }}
    >
      <div className="sheet-head">
        <h2 id={titleId}>{label}</h2>
        <button type="button" className="sheet-close" onClick={() => ref.current?.close()}>
          Close
        </button>
      </div>
      <div className="sheet-body">{open && children}</div>
    </dialog>
  );
}
