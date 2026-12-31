'use client';
import { Moon, Sun } from 'lucide-react';
export default function ThemeToggle() {
  const toggle = () => { const d = document.documentElement.classList.toggle('dark'); try { localStorage.setItem('theme', d ? 'dark' : 'light'); } catch {} };
  return <button aria-label="Theme badlo" onClick={toggle} className="btn-ghost !p-2.5"><Sun className="hidden size-4 dark:block" /><Moon className="size-4 dark:hidden" /></button>;
}
