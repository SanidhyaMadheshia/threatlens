import { useRef } from 'react';
import { useFocusTrap } from '../hooks/useFocusTrap.js';
import { Button } from './Button.jsx';

/**
 * Accessible side drawer (modal dialog): focus trap, Esc to close, click on
 * the backdrop closes, focus is restored to the opener on close.
 */
export function Drawer({ open, title, onClose, children, footer }) {
  const panelRef = useRef(null);
  useFocusTrap(panelRef, open, onClose);
  if (!open) return null;

  return (
    <div className="c-drawer" data-testid="drawer">
      <div className="c-drawer__backdrop" onClick={onClose} aria-hidden="true" />
      <aside
        ref={panelRef}
        className="c-drawer__panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawer-title"
        tabIndex={-1}
      >
        <header className="c-drawer__header">
          <h2 id="drawer-title" className="c-drawer__title">
            {title}
          </h2>
          <Button variant="icon" onClick={onClose} aria-label="Close details">
            ✕
          </Button>
        </header>
        <div className="c-drawer__body">{children}</div>
        {footer && <footer className="c-drawer__footer">{footer}</footer>}
      </aside>
    </div>
  );
}
