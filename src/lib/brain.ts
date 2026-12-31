import type { TopicStat, Attempt } from './types';

export type BrainInsight = {
  mastery: number; subjects: { subject: string; accuracy: number; answered: number }[];
  weak: TopicStat[]; strong: TopicStat[]; trend: number; consistency: number; recommendations: string[];
};

const wavg = (xs: { v: number; w: number }[]) => { const w = xs.reduce((s, x) => s + x.w, 0); return w ? xs.reduce((s, x) => s + x.v * x.w, 0) / w : 0; };

export function analyse(stats: TopicStat[], attempts: Attempt[], streak: number): BrainInsight {
  const rated = stats.filter((s) => s.answered >= 3 && s.accuracy != null);
  const bySub = new Map<string, { c: number; n: number }>();
  stats.forEach((s) => { const e = bySub.get(s.subject) ?? { c: 0, n: 0 }; e.c += s.correct; e.n += s.answered; bySub.set(s.subject, e); });
  const subjects = [...bySub].map(([subject, v]) => ({ subject, answered: v.n, accuracy: v.n ? Math.round((v.c / v.n) * 100) : 0 })).sort((a, b) => a.accuracy - b.accuracy);
  const mastery = Math.round(wavg(rated.map((s) => ({ v: s.accuracy!, w: s.answered }))));
  const done = attempts.filter((a) => a.status === 'submitted').sort((a, b) => +new Date(a.submitted_at!) - +new Date(b.submitted_at!));
  const accs = done.map((a) => Number(a.accuracy ?? 0));
  const half = Math.floor(accs.length / 2);
  const trend = accs.length >= 4 ? Math.round(accs.slice(half).reduce((s, x) => s + x, 0) / (accs.length - half) - accs.slice(0, half).reduce((s, x) => s + x, 0) / half) : 0;
  const days = new Set(done.filter((a) => +new Date(a.submitted_at!) > Date.now() - 14 * 864e5).map((a) => a.submitted_at!.slice(0, 10))).size;
  const consistency = Math.min(100, Math.round(((days / 14) * 0.6 + Math.min(streak, 14) / 14 * 0.4) * 100));
  const weak = [...rated].sort((a, b) => a.accuracy! - b.accuracy!).slice(0, 5).filter((s) => s.accuracy! < 70);
  const strong = [...rated].sort((a, b) => b.accuracy! - a.accuracy!).slice(0, 3).filter((s) => s.accuracy! >= 75);
  const recommendations: string[] = [];
  weak.slice(0, 3).forEach((w) => recommendations.push(`${w.topic} (${w.subject}) me accuracy ${w.accuracy}% hai — is topic ke 10 questions bookmarks/practice se dubara karo.`));
  const slow = stats.filter((s) => (s.avg_time ?? 0) > 120 && s.answered >= 3)[0];
  if (slow) recommendations.push(`${slow.topic} me har question par ~${Math.round(slow.avg_time!)}s lag rahe hain — speed drills karo.`);
  if (consistency < 40) recommendations.push('Consistency kam hai: roz sirf 10 minute ki Daily Practice se shuru karo.');
  if (!recommendations.length) recommendations.push(done.length ? 'Badhiya chal raha hai! Ab full-length mock tests ka pace badhao.' : 'Pehla test do — phir yahan personalised insights dikhenge.');
  return { mastery, subjects, weak, strong, trend, consistency, recommendations };
}

/**
 * Indicative qualification estimate (NOT a prediction of the real result).
 * Inputs: recent verified mock percentages, accuracy, consistency and trend.
 * Returns a range that widens when there is little data.
 */
export function qualification(attempts: Attempt[], consistency: number, trend: number) {
  const mocks = attempts.filter((a) => a.verified && a.status === 'submitted' && a.max_score).sort((a, b) => +new Date(b.submitted_at!) - +new Date(a.submitted_at!)).slice(0, 8);
  if (mocks.length < 3) return { ready: false as const, needed: 3 - mocks.length, n: mocks.length };
  const pct = mocks.map((a) => Math.max(0, (Number(a.score) / Number(a.max_score)) * 100));
  const w = pct.map((_, i) => 1 / (1 + i * 0.35));               // recent tests count more
  const mean = pct.reduce((s, x, i) => s + x * w[i], 0) / w.reduce((s, x) => s + x, 0);
  const sd = Math.sqrt(pct.reduce((s, x) => s + (x - mean) ** 2, 0) / pct.length);
  const acc = mocks.reduce((s, a) => s + Number(a.accuracy ?? 0), 0) / mocks.length;
  const signal = mean * 0.6 + acc * 0.2 + consistency * 0.1 + Math.max(-10, Math.min(10, trend)) * 0.5 + 5;
  const p = 100 / (1 + Math.exp(-(signal - 55) / 9));           // logistic around a 55-point reference
  const margin = Math.round(Math.min(30, 6 + sd * 0.8 + 24 / mocks.length));
  const mid = Math.round(p);
  return { ready: true as const, n: mocks.length, mid, low: Math.max(0, mid - margin), high: Math.min(100, mid + margin), margin };
}
