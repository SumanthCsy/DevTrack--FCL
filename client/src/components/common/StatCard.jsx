import { motion } from 'framer-motion';

/* From Uiverse.io by Smit-Prajapati - https://uiverse.io/Smit-Prajapati/smart-liger-5
MIT License, Copyright (c) Smit-Prajapati (Smit Prajapati) */

// Animated dashboard metric with an optional click action.
export default function StatCard({ label, value, icon: Icon, tone = 'blue', delay = 0, onClick }) {
  return (
    <motion.button
      type="button"
      className={`uiverse-stat-card uiverse-stat-card--${tone}`}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.32, delay }}
      onClick={onClick}
      disabled={!onClick}
    >
      <span className="uiverse-stat-card__orb uiverse-stat-card__orb--1" />
      <span className="uiverse-stat-card__orb uiverse-stat-card__orb--2" />
      <span className="uiverse-stat-card__orb uiverse-stat-card__orb--3" />
      <span className="uiverse-stat-card__icon">{Icon ? <Icon size={20} /> : null}</span>
      <span className="uiverse-stat-card__content">
        <strong>{value ?? 0}</strong>
        <small>{label}</small>
      </span>
    </motion.button>
  );
}
