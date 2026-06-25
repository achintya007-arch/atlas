'use client';

import { useEffect, useRef } from 'react';

interface Props {
  readonly label: string;
  readonly onDismiss: () => void;
  readonly children: React.ReactNode;
}

/**
 * A calm bottom-sheet / dialog with the accessibility behaviours every modal owes
 * its user: a real dialog role, Escape to dismiss, focus moved inside on open,
 * and a backdrop tap to close. Shared so every sheet in Atlas behaves identically.
 */
export function Sheet({ label, onDismiss, children }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onDismiss();
    };
    document.addEventListener('keydown', onKey);
    ref.current?.querySelector<HTMLElement>('button, input, [href], [tabindex]')?.focus();
    return () => document.removeEventListener('keydown', onKey);
  }, [onDismiss]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 sm:items-center"
      onClick={onDismiss}
    >
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        className="w-full max-w-md rounded-t-[24px] border border-[var(--border)] bg-[var(--bg-overlay)] p-6 sm:rounded-[24px]"
        onClick={(e) => e.stopPropagation()}
      >
        {children}
      </div>
    </div>
  );
}
