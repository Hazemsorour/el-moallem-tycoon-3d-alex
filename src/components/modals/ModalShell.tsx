import React, { useState } from 'react';

interface ModalShellProps {
  title: string;
  icon: string;
  onClose: () => void;
  children: React.ReactNode;
}

export const ModalShell: React.FC<ModalShellProps> = ({ title, icon, onClose, children }) => {
  return (
    <div className="fixed inset-0 z-40 bg-slate-950/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 pb-16 sm:pb-4">
      <div className="w-full max-w-2xl max-h-[82vh] flex flex-col rounded-t-3xl sm:rounded-3xl bg-slate-900 border border-slate-700/90 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 bg-slate-950/90 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <span className="text-xl">{icon}</span>
            <h2 className="text-base font-black text-amber-300">{title}</h2>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold flex items-center justify-center"
          >
            ✕
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-3.5 space-y-3">{children}</div>
      </div>
    </div>
  );
};

interface SafeBuyButtonProps {
  cost: number;
  label: string;
  disabled?: boolean;
  onConfirm: () => void;
  className?: string;
}

/**
 * Implements 2-tap confirmation for any purchase >= 4,000 EGP!
 */
export const SafeBuyButton: React.FC<SafeBuyButtonProps> = ({
  cost,
  label,
  disabled,
  onConfirm,
  className = '',
}) => {
  const [armed, setArmed] = useState(false);

  const handleClick = () => {
    if (disabled) return;
    if (cost >= 4000 && !armed) {
      setArmed(true);
      setTimeout(() => setArmed(false), 3500);
      return;
    }
    setArmed(false);
    onConfirm();
  };

  return (
    <button
      onClick={handleClick}
      disabled={disabled}
      className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition active:scale-95 ${
        disabled
          ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
          : armed
          ? 'bg-red-500 hover:bg-red-400 text-white animate-pulse'
          : 'bg-amber-500 hover:bg-amber-400 text-slate-950'
      } ${className}`}
    >
      {armed ? `تأكيد الدفع (${cost.toLocaleString()} ج)؟` : label}
    </button>
  );
};
