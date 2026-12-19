// Shared Modal Dialog
import { motion } from 'framer-motion';
import { X } from 'lucide-react';

// Modal heading, content, and optional footer actions.
export default function Modal({ open, title, onClose, children, footer, className = '' }) {
  if (!open) return null;
  return (
    <motion.div
      className="modal-backdrop"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <motion.section
        className={`glass modal popup-glass-surface ${className}`}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
      >
        <div className="modal-head">
          <h2>{title}</h2>
          <button type="button" aria-label="Close" onClick={onClose}>
            <X />
          </button>
        </div>
        {children}
        {footer && <div className="modal-actions">{footer}</div>}
      </motion.section>
    </motion.div>
  );
}
