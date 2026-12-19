// Record Creation Dialog
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, ClipboardList, X } from 'lucide-react';
import ActionButton from './ActionButton';

// Two-step record creation flow with an optional form-first mode.
export default function CreateFlowCard({
  open,
  title,
  description,
  actionLabel = 'Open form',
  startAtForm = false,
  onClose,
  children,
}) {
  const [showForm, setShowForm] = useState(false);
  // Dialog state reset and initial form visibility.
  useEffect(() => {
    if (!open) setShowForm(false);
    else if (startAtForm) setShowForm(true);
  }, [open, startAtForm]);

  if (!open) return null;

  return (
    <motion.div
      className="modal-backdrop"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <motion.section
        className={`create-flow-card glass popup-glass-surface ${showForm || startAtForm ? 'create-flow-card--form' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        layout
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96 }}
      >
        <button type="button" className="create-flow-close" aria-label="Close" onClick={onClose}>
          <X size={19} />
        </button>
        {/* Introduction card or the requested record form. */}
        <AnimatePresence mode="wait" initial={false}>
          {!showForm && !startAtForm ? (
            <motion.div
              className="create-flow-first"
              key="intro"
              initial={{ opacity: 0, rotate: 5, scale: 0.96 }}
              animate={{ opacity: 1, rotate: 0, scale: 1 }}
              exit={{ opacity: 0, rotate: -5, scale: 0.96 }}
              transition={{ duration: 0.28 }}
            >
              <span className="create-flow-icon">
                <ClipboardList size={23} />
              </span>
              <span className="create-flow-eyebrow">DEVTRACK WORKSPACE</span>
              <h2>{title}</h2>
              <p>{description}</p>
              <ActionButton
                type="button"
                className="create-flow-action"
                icon={ArrowRight}
                onClick={() => setShowForm(true)}
              >
                {actionLabel}
              </ActionButton>
            </motion.div>
          ) : (
            <motion.div
              className="create-flow-second"
              key="form"
              initial={{ opacity: 0, rotate: 2, scale: 0.97 }}
              animate={{ opacity: 1, rotate: 0, scale: 1 }}
              exit={{ opacity: 0, rotate: -2, scale: 0.97 }}
              transition={{ duration: 0.28 }}
            >
              {!startAtForm && (
                <button
                  type="button"
                  className="create-flow-back"
                  onClick={() => setShowForm(false)}
                >
                  <ArrowLeft size={15} /> Back
                </button>
              )}
              {children}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.section>
    </motion.div>
  );
}
