import { useEffect, useState } from 'react';

/**
 * One folder open at a time, as in src/components/Projects.tsx: a tap or click outside the open
 * folder closes it. `prefix` is the folders' idPrefix.
 */
export function useOneOpen(prefix: string) {
  const [open, setOpen] = useState<number | null>(null);

  useEffect(() => {
    if (open === null) return;
    const onDown = (e: PointerEvent) => {
      if (!document.getElementById(`${prefix}-${open}`)?.contains(e.target as Node)) setOpen(null);
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [open, prefix]);

  const handlers = (i: number) => ({
    open: open === i,
    onToggle: () => setOpen((o) => (o === i ? null : i)),
    onOpen: () => setOpen(i),
    onClose: () => setOpen((o) => (o === i ? null : o)),
    onHover: () => setOpen((o) => (o === null || o === i ? o : null)),
  });

  return { open, setOpen, handlers };
}
