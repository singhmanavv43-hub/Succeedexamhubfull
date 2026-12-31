import { cx } from '@/lib/util';
export function Stat({ label, value, sub, accent }: { label: string; value: React.ReactNode; sub?: string; accent?: boolean }) {
  return <div className={cx('card animate-rise', accent && 'border-volt/50')}><div className="text-xs font-medium text-mute">{label}</div><div className="h-display mt-1 text-3xl">{value}</div>{sub && <div className="mt-0.5 text-xs text-mute">{sub}</div>}</div>;
}
export function Ring({ pct, size = 120, label }: { pct: number; size?: number; label?: string }) {
  const r = size / 2 - 10, c = 2 * Math.PI * r, v = Math.max(0, Math.min(100, pct));
  return (
    <div className="relative grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90"><circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth="9" className="stroke-raised" />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth="9" strokeLinecap="round" className="stroke-volt transition-all duration-700" strokeDasharray={c} strokeDashoffset={c - (c * v) / 100} /></svg>
      <div className="absolute text-center"><div className="h-display text-2xl">{Math.round(v)}%</div>{label && <div className="text-[10px] text-mute">{label}</div>}</div>
    </div>
  );
}
export const Bar = ({ pct, tone }: { pct: number; tone?: 'bad' | 'warn' | 'ok' }) => (
  <div className="h-2 overflow-hidden rounded-full bg-raised"><div className={cx('h-full rounded-full', tone === 'bad' ? 'bg-bad' : tone === 'warn' ? 'bg-warn' : tone === 'ok' ? 'bg-ok' : 'bg-volt')} style={{ width: `${Math.max(2, Math.min(100, pct))}%` }} /></div>
);
export const tone = (p: number) => (p < 50 ? 'bad' : p < 70 ? 'warn' : 'ok') as 'bad' | 'warn' | 'ok';
export const Empty = ({ children }: { children: React.ReactNode }) => <div className="rounded-2xl border border-dashed border-line p-8 text-center text-sm text-mute">{children}</div>;
