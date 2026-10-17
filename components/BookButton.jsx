'use client';

import { usePopup } from '@/components/PopupProvider';

// Opens the "Book Appointment" popup. Replaces the old `.open-popup` buttons.
export default function BookButton({ className = 'btn btn-gold', style, children }) {
  const { open } = usePopup();
  return (
    <button type="button" className={className} style={style} onClick={open}>
      {children}
    </button>
  );
}
