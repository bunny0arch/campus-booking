import { cn } from '../lib/utils';

export interface StatusMarkProps {
  status: string;
  size?: 'sm' | 'md';
}

const variants: Record<string, { bg: string; text: string; border: string; dot: string }> = {
  available: { bg: 'bg-sage/10', text: 'text-sage-800', border: 'border-sage/30', dot: 'bg-sage-500' },
  held: { bg: 'bg-amber/10', text: 'text-amber-800', border: 'border-amber/30', dot: 'bg-amber-500' },
  reserved: { bg: 'bg-blue/10', text: 'text-blue-800', border: 'border-blue/30', dot: 'bg-blue-500' },
  pending: { bg: 'bg-blue/10', text: 'text-blue-800', border: 'border-blue/30', dot: 'bg-blue-500' },
  confirmed: { bg: 'bg-blue/10', text: 'text-blue-800', border: 'border-blue/30', dot: 'bg-blue-500' },
  active: { bg: 'bg-terracotta/10', text: 'text-terracotta-800', border: 'border-terracotta/30', dot: 'bg-terracotta-500' },
  'in use': { bg: 'bg-terracotta/10', text: 'text-terracotta-800', border: 'border-terracotta/30', dot: 'bg-terracotta-500' },
  completed: { bg: 'bg-graphite/10', text: 'text-graphite-800', border: 'border-graphite/30', dot: 'bg-graphite-500' },
  expired: { bg: 'bg-stone/10', text: 'text-stone-800', border: 'border-stone/30', dot: 'bg-stone-500' },
  cancelled: { bg: 'bg-stone/10', text: 'text-stone-800', border: 'border-stone/30', dot: 'bg-stone-500' },
  'under maintenance': { bg: 'bg-graphite/10', text: 'text-graphite-800', border: 'border-graphite/30', dot: 'bg-graphite-500' },
  blocked: { bg: 'bg-charcoal/10', text: 'text-charcoal-800', border: 'border-charcoal/30', dot: 'bg-charcoal-500' },
  checked_out: { bg: 'bg-terracotta/10', text: 'text-terracotta-800', border: 'border-terracotta/30', dot: 'bg-terracotta-500' },
  overdue: { bg: 'bg-terracotta/20', text: 'text-terracotta-900', border: 'border-terracotta/40', dot: 'bg-terracotta-500' },
  maintenance: { bg: 'bg-graphite/10', text: 'text-graphite-800', border: 'border-graphite/30', dot: 'bg-graphite-500' },
  damaged: { bg: 'bg-terracotta/20', text: 'text-terracotta-900', border: 'border-terracotta/40', dot: 'bg-terracotta-500' },
  retired: { bg: 'bg-stone/10', text: 'text-stone-800', border: 'border-stone/30', dot: 'bg-stone-500' },
};

export function StatusMark({ status, size = 'md' }: StatusMarkProps) {
  const key = status.toLowerCase().replace(/\s+/g, '_');
  const v = variants[key] || variants.blocked;
  const pad = size === 'sm' ? 'px-2 py-0.5' : 'px-2.5 py-1';
  const text = size === 'sm' ? 'text-xs' : 'text-sm';
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border',
        pad,
        text,
        'font-medium',
        v.bg,
        v.text,
        v.border,
      )}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${v.dot}`} aria-hidden="true" />
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
}
