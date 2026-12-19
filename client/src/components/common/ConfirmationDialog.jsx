// Confirmation Dialog Component
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, X } from 'lucide-react';

// Reusable confirmation dialog with visible action errors.
export default function ConfirmationDialog({
  open,
  title,
  description,
  confirmLabel = 'Delete',
  onCancel,
  onConfirm,
}) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Clear a previous action error when the dialog opens again.
  useEffect(() => {
    if (open) setError('');
  }, [open]);

  // Confirmed action handling and error feedback.
  async function confirm() {
    setSubmitting(true);
    setError('');
    try {
      await onConfirm();
      onCancel();
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to complete this action. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="confirmation-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !submitting) onCancel();
          }}
        >
          <motion.section
            className="confirmation-card popup-glass-surface"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="confirmation-title"
            aria-describedby="confirmation-description"
            initial={{ opacity: 0, scale: 0.92, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ type: 'spring', stiffness: 280, damping: 24 }}
          >
            {/* Confirmation Dialog Close Control */}
            <button
              className="confirmation-close"
              type="button"
              aria-label="Close confirmation"
              onClick={onCancel}
              disabled={submitting}
            >
              <X size={18} />
            </button>
            {/* Confirmation Message and Error Feedback */}
            <div className="confirmation-icon">
              <AlertTriangle size={23} />
            </div>
            <h2 id="confirmation-title">{title}</h2>
            <p id="confirmation-description">{description}</p>
            {error && (
              <div className="confirmation-error" role="alert">
                {error}
              </div>
            )}
            {/* Cancel and confirm actions. */}
            <div className="confirmation-actions">
              <button
                type="button"
                className="confirmation-cancel"
                onClick={onCancel}
                disabled={submitting}
              >
                Cancel
              </button>
              <button
                type="button"
                className="confirmation-accept"
                onClick={confirm}
                disabled={submitting}
              >
                {submitting ? 'Working…' : confirmLabel}
              </button>
            </div>
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
