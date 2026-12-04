import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';

export function Card({ children, className = '', hover = false }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className={`sn-card p-5 ${hover ? 'transition-shadow hover:shadow-md' : ''} ${className}`}
    >
      {children}
    </motion.section>
  );
}

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  disabled = false,
  ...props
}) {
  const variants = {
    primary: 'bg-[var(--sn-primary)] text-white hover:bg-[var(--sn-primary-hover)] border border-transparent',
    secondary: 'bg-[var(--sn-accent)] text-[var(--sn-text)] hover:opacity-90 border border-[var(--sn-border)]',
    outline: 'bg-transparent text-[var(--sn-text)] border border-[var(--sn-border)] hover:bg-black/5',
    danger: 'bg-[var(--sn-danger)] text-white hover:opacity-90 border border-transparent',
    ghost: 'bg-transparent text-[var(--sn-muted)] hover:text-[var(--sn-text)] hover:bg-black/5 border border-transparent',
  };
  const sizes = {
    sm: 'px-3 py-1.5 text-xs font-medium',
    md: 'px-4 py-2 text-sm font-medium',
  };

  return (
    <button
      disabled={disabled}
      className={`sn-btn inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function Badge({ children, tone = 'neutral', className = '' }) {
  const tones = {
    neutral: 'bg-[var(--sn-accent)] text-[var(--sn-text)]',
    primary: 'bg-[#B45309]/12 text-[#92400E] dark:bg-[#D97706]/25 dark:text-[#FDE68A]',
    sage: 'bg-[#E6C9A8]/40 text-[#2C221E] dark:bg-[#574437]/50 dark:text-[#F7F1EB]',
    danger: 'bg-red-500/12 text-[#B42318] dark:text-red-300',
  };
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-[12px] text-xs font-medium ${tones[tone]} ${className}`}>
      {children}
    </span>
  );
}

export function ProgressBar({ value = 0, label, sublabel }) {
  const pct = Math.min(100, Math.max(0, Number(value) || 0));
  return (
    <div className="space-y-1">
      {(label || sublabel) && (
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-[var(--sn-text)]">{label}</span>
          <span className="text-[var(--sn-muted)]">{sublabel || `${pct}%`}</span>
        </div>
      )}
      <div className="h-2.5 w-full rounded-[12px] bg-[var(--sn-border)] overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.25 }}
          className="h-full rounded-[12px] bg-[var(--sn-primary)]"
        />
      </div>
    </div>
  );
}

export function Field({ label, required, error, children }) {
  return (
    <label className="block space-y-1 text-sm">
      <span className="font-medium text-[var(--sn-text)]">
        {label}
        {required && <span className="text-red-600 ml-0.5" aria-hidden="true">*</span>}
      </span>
      {children}
      {error && <span className="block text-xs text-red-600">{error}</span>}
    </label>
  );
}

export function Modal({ open, onClose, title, children, maxWidth = 'max-w-lg' }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          role="dialog"
          aria-modal="true"
        >
          <motion.div
            initial={{ scale: 0.96, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.96, opacity: 0 }}
            transition={{ duration: 0.18 }}
            className={`sn-card w-full ${maxWidth} p-5 max-h-[88vh] overflow-y-auto`}
          >
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-[var(--sn-border)]">
              <h3 className="text-base font-semibold m-0">{title}</h3>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="p-1.5 rounded-[12px] hover:bg-black/5 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function ConfirmDialog({ open, title, message, confirmLabel = 'Confirm', onConfirm, onCancel }) {
  return (
    <Modal open={open} onClose={onCancel} title={title} maxWidth="max-w-md">
      <p className="text-sm text-[var(--sn-muted)] mb-5">{message}</p>
      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={onCancel}>Cancel</Button>
        <Button variant="danger" onClick={onConfirm}>{confirmLabel}</Button>
      </div>
    </Modal>
  );
}

export function ToastBanner({ toast, onDismiss }) {
  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.18 }}
          role="status"
          className={`fixed top-16 right-4 z-50 sn-card px-4 py-3 flex items-center gap-2.5 max-w-sm border-l-4 ${
            toast.type === 'error' ? 'border-l-red-600' : 'border-l-[var(--sn-primary)]'
          }`}
        >
          {toast.type === 'error' ? <AlertCircle size={18} className="text-red-600 shrink-0" /> : <CheckCircle2 size={18} className="text-[var(--sn-primary)] shrink-0" />}
          <span className="text-sm flex-1">{toast.message}</span>
          <button type="button" onClick={onDismiss} aria-label="Dismiss notification" className="p-1 rounded-[12px] hover:bg-black/5 cursor-pointer">
            <X size={14} />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function SkeletonCard() {
  return (
    <div className="sn-card p-5 space-y-3 animate-pulse">
      <div className="h-4 w-1/3 rounded bg-[var(--sn-border)]" />
      <div className="h-3 w-full rounded bg-[var(--sn-border)]" />
      <div className="h-3 w-4/5 rounded bg-[var(--sn-border)]" />
    </div>
  );
}
