import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { useEffect } from 'react';
import { Sparkles, X } from 'lucide-react';
import { useAppStore } from '../store';

export function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ');
}

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'soft' | 'danger';
type ButtonSize = 'xs' | 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

const variantClass: Record<ButtonVariant, string> = {
  primary: 'bg-accent text-[#1A1307] font-semibold hover:bg-[#F7C373] active:bg-[#E5A44C]',
  secondary: 'border border-line bg-bg2 text-t1 hover:bg-bg3 hover:border-[#3A4655]',
  ghost: 'text-t2 hover:bg-bg2 hover:text-t1',
  soft: 'bg-bg2/70 text-t1 hover:bg-bg3',
  danger: 'border border-danger/30 bg-danger/10 text-danger hover:bg-danger/20',
};

const sizeClass: Record<ButtonSize, string> = {
  xs: 'h-7 rounded-md px-2.5 text-[11px] gap-1',
  sm: 'h-8 rounded-md px-3 text-xs gap-1.5',
  md: 'h-9 rounded-lg px-4 text-[13px] gap-1.5',
  lg: 'h-11 rounded-lg px-5 text-sm gap-2',
};

export function Button({
  variant = 'secondary',
  size = 'md',
  className,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cx(
        'inline-flex shrink-0 items-center justify-center whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 disabled:pointer-events-none disabled:opacity-40',
        variantClass[variant],
        sizeClass[size],
        className,
      )}
      {...props}
    />
  );
}

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  active?: boolean;
}

export function IconButton({ label, active, className, children, ...props }: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cx(
        'inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 disabled:pointer-events-none disabled:opacity-35',
        active ? 'bg-accentDim text-accent' : 'text-t2 hover:bg-bg2 hover:text-t1',
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export function Chip({
  children,
  tone = 'neutral',
  className,
}: {
  children: ReactNode;
  tone?: 'neutral' | 'accent' | 'success' | 'warning' | 'info' | 'danger';
  className?: string;
}) {
  const tones: Record<typeof tone, string> = {
    neutral: 'border-line bg-bg2/60 text-t2',
    accent: 'border-accent/30 bg-accent/10 text-accent',
    success: 'border-success/25 bg-success/10 text-success',
    warning: 'border-warning/25 bg-warning/10 text-warning',
    info: 'border-info/25 bg-info/10 text-info',
    danger: 'border-danger/25 bg-danger/10 text-danger',
  };
  return (
    <span
      className={cx(
        'inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-2 py-0.5 text-[10px] font-medium leading-4',
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

export function Kbd({ children }: { children: ReactNode }) {
  return (
    <kbd className="rounded border border-line bg-bg0/60 px-1.5 py-0.5 font-mono text-[10px] text-t2">
      {children}
    </kbd>
  );
}

export function Modal({
  title,
  subtitle,
  children,
  footer,
  onClose,
  width = 'max-w-2xl',
  dismissible = true,
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  onClose: () => void;
  width?: string;
  dismissible?: boolean;
}) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && dismissible) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [dismissible, onClose]);

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/65 p-5 backdrop-blur-[2px]"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && dismissible) onClose();
      }}
      role="presentation"
    >
      <div
        className={cx(
          'flex max-h-[88vh] w-full flex-col overflow-hidden rounded-2xl border border-line bg-bg1 shadow-panel',
          width,
        )}
        role="dialog"
        aria-modal="true"
      >
        <div className="flex items-start justify-between gap-4 border-b border-line px-6 py-4">
          <div className="min-w-0">
            <h2 className="text-[17px] font-semibold text-t1">{title}</h2>
            {subtitle ? <p className="mt-1 text-xs leading-5 text-t2">{subtitle}</p> : null}
          </div>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="-mr-1 -mt-1 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-t2 transition-colors hover:bg-bg2 hover:text-t1"
          >
            <X size={17} />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5">{children}</div>
        {footer ? <div className="border-t border-line px-6 py-4">{footer}</div> : null}
      </div>
    </div>
  );
}

export function ToastHost() {
  const toast = useAppStore((s) => s.toast);
  const clearToast = useAppStore((s) => s.clearToast);

  useEffect(() => {
    if (!toast) return;
    const id = toast.id;
    const timer = window.setTimeout(() => clearToast(id), 2800);
    return () => window.clearTimeout(timer);
  }, [toast, clearToast]);

  if (!toast) return null;

  return (
    <div
      key={toast.id}
      className="toast-in fixed bottom-8 left-1/2 z-[90] flex max-w-[80vw] -translate-x-1/2 items-center gap-2 rounded-xl border border-line bg-[#1B232D] px-4 py-2.5 text-[12.5px] text-t1 shadow-panel"
      role="status"
    >
      <Sparkles size={14} className="text-accent" />
      <span>{toast.text}</span>
    </div>
  );
}

export function Portrait({
  from,
  to,
  className,
  subtle = false,
}: {
  from: string;
  to: string;
  className?: string;
  subtle?: boolean;
}) {
  return (
    <div
      className={cx('relative overflow-hidden', className)}
      style={{
        background: `radial-gradient(circle at 32% 20%, ${to}55 0%, transparent 50%), linear-gradient(145deg, ${from} 0%, ${to} 100%)`,
      }}
    >
      <div
        className="absolute inset-0 opacity-[0.16]"
        style={{
          backgroundImage:
            'radial-gradient(rgba(255,255,255,0.5) 0.7px, transparent 0.8px), radial-gradient(rgba(0,0,0,0.4) 0.7px, transparent 0.8px)',
          backgroundSize: '5px 5px, 7px 7px',
          backgroundPosition: '0 0, 3px 4px',
        }}
      />
      <svg
        viewBox="0 0 160 160"
        className={cx('absolute inset-0 h-full w-full', subtle ? 'opacity-40' : 'opacity-80')}
        preserveAspectRatio="xMidYMax meet"
        aria-hidden="true"
      >
        <circle cx="80" cy="58" r="26" fill="rgba(9, 13, 18, 0.62)" />
        <path
          d="M24 160 C26 116 50 94 80 94 C110 94 134 116 136 160 Z"
          fill="rgba(9, 13, 18, 0.62)"
        />
      </svg>
    </div>
  );
}
