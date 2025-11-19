import { useEffect, useRef, useState, useLayoutEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ModalProps {
  open: boolean;
  title?: string;
  size?: 'default' | 'small';
  children: React.ReactNode;
  footer?: React.ReactNode;
  onClose: () => void;
  initialFocusRef?: React.RefObject<HTMLElement>;
}

export function Modal({
  open,
  title,
  size = 'default',
  children,
  footer,
  onClose,
  initialFocusRef,
}: ModalProps) {
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const firstFocusable = useRef<HTMLButtonElement | null>(null);
  const [isVisible, setIsVisible] = useState(open); // controls mount/unmount container
  const [state, setState] = useState<'idle' | 'entered' | 'exit'>(open ? 'entered' : 'idle');
  const lockAppliedRef = useRef(false);
  const portalElRef = useRef<HTMLElement | null>(null);
  const mountedRef = useRef(false); // track first stable mount to avoid animation replay
  const exitTimeoutRef = useRef<number | null>(null);

  // Ensure a portal root for modals
  if (!portalElRef.current && typeof document !== 'undefined') {
    let root = document.getElementById('modal-root');
    if (!root) {
      root = document.createElement('div');
      root.id = 'modal-root';
      document.body.appendChild(root);
    }
    portalElRef.current = root;
  }

  // Handle mount/unmount with exit animation potential
  useEffect(() => {
    if (open) {
      setIsVisible(true);
      // next frame promote to entered so initial styles apply before transition
      const raf = requestAnimationFrame(() => {
        // If component already mounted once and re-opened, still transition from base styles
        setState('entered');
      });
      return () => cancelAnimationFrame(raf);
    } else if (mountedRef.current) {
      // trigger exit transition
      setState('exit');
      // unmount after transition duration (~180ms + small buffer)
      exitTimeoutRef.current = window.setTimeout(() => {
        setIsVisible(false);
        setState('idle');
      }, 210);
      return () => {
        if (exitTimeoutRef.current) window.clearTimeout(exitTimeoutRef.current);
      };
    } else {
      // if never mounted (initial closed) keep not visible
      setIsVisible(false);
      setState('idle');
    }
  }, [open]);

  useLayoutEffect(() => {
    if (!open) return;
    mountedRef.current = true;
    if (!lockAppliedRef.current) {
      lockAppliedRef.current = true;
      document.body.style.setProperty('--_prev-overflow', document.body.style.overflow || '');
      document.body.style.overflow = 'hidden';
    }
    const raf = requestAnimationFrame(() => {
      const focusTarget = initialFocusRef?.current || firstFocusable.current;
      focusTarget?.focus();
    });
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'Tab') {
        const focusables = overlayRef.current?.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (!focusables || focusables.length === 0) return;
        const list = Array.from(focusables).filter((el) => !el.hasAttribute('disabled'));
        const first = list[0];
        const last = list[list.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('keydown', handleKey);
      if (!open) {
        const prev = document.body.style.getPropertyValue('--_prev-overflow');
        document.body.style.overflow = prev;
        lockAppliedRef.current = false;
      }
    };
  }, [open, onClose, initialFocusRef]);

  if (!isVisible) return null;

  const modalNode = (
    <div
      className="modal-overlay"
      data-state={state === 'entered' ? 'entered' : state === 'exit' ? 'exit' : undefined}
      ref={overlayRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby={title ? 'modal-title' : undefined}
      onMouseDown={(e) => {
        if (e.target === overlayRef.current) onClose();
      }}
    >
      <div
        className={cn('modal', size === 'small' && 'small')}
        data-state={state === 'entered' ? 'entered' : state === 'exit' ? 'exit' : undefined}
      >
        <div className="modal-header">
          {title && (
            <h2 id="modal-title" className="modal-title">
              {title}
            </h2>
          )}
          <button
            ref={firstFocusable}
            onClick={onClose}
            className="btn ghost icon modal-close"
            aria-label="Close modal"
          >
            <X style={{ width: 18, height: 18 }} />
          </button>
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-footer">{footer}</div>}
      </div>
    </div>
  );
  return portalElRef.current ? createPortal(modalNode, portalElRef.current) : modalNode;
}
