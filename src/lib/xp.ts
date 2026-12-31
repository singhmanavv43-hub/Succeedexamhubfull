/** Level curve: level n needs 100·n² total XP (L1=0, L2=100, L3=400, L4=900 …). */
export const levelFor = (xp: number) => Math.floor(Math.sqrt(Math.max(xp, 0) / 100)) + 1;
export const levelFloor = (lvl: number) => 100 * (lvl - 1) ** 2;
export const levelProgress = (xp: number) => { const l = levelFor(xp), a = levelFloor(l), b = levelFloor(l + 1); return { level: l, into: xp - a, need: b - a, pct: Math.round(((xp - a) / (b - a)) * 100) }; };
export const ACHIEVEMENTS: Record<string, { icon: string; name: string; desc: string }> = {
  first_test: { icon: '🎯', name: 'First Blood', desc: 'Pehla test submit kiya' },
  sharp_mind: { icon: '🧠', name: 'Sharp Mind', desc: 'Ek test me 80%+ accuracy' },
  perfect: { icon: '💎', name: 'Flawless', desc: 'Ek bhi galti nahi' },
  grinder: { icon: '📚', name: 'Grinder', desc: '5 tests complete' },
  streak7: { icon: '🔥', name: 'On Fire', desc: '7 din ki streak' },
};
export const MOTIVATION = ['Aaj ka ek test, kal ka ek rank.', 'Consistency > intensity. Bas aaj bhi aao.', 'Galtiyan = free XP, agar unse seekho.', 'Topper bhi kabhi beginner tha. Chalu raho!'];
