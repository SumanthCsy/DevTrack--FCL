// Shared Card Surface and Heading
import { motion } from 'framer-motion';

// Shared animated card surface for workspace content.
export function Card({ children, className = '', delay = 0, interactive = false, ...props }) {
  return (
    <motion.div
      className={`pro-card ${interactive ? 'pro-card--interactive' : ''} ${className}`}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, delay }}
      {...props}
    >
      {children}
    </motion.div>
  );
}

// Shared heading and optional action for card sections.
export function CardHeader({ title, subtitle, action }) {
  return (
    <div className="pro-card-header">
      <div>
        <h2>{title}</h2>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
