import Link from 'next/link';
export default function Logo({ href = '/' }: { href?: string }) {
  return (
    <Link href={href} className="flex items-center gap-2.5">
      <span className="grid size-9 place-items-center rounded-xl bg-volt font-display text-lg font-black text-white dark:text-black">S</span>
      <span className="h-display text-lg leading-none">Succeed<span className="block text-[10px] font-medium uppercase tracking-[.25em] text-mute">Exam Lab</span></span>
    </Link>
  );
}
