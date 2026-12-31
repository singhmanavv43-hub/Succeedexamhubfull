import Logo from './Logo';
import ThemeToggle from './ThemeToggle';
export default function AuthFrame({ title, sub, children }: { title: string; sub: string; children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden overflow-hidden p-10 lg:flex lg:flex-col lg:justify-between">
        <Logo />
        <div><h2 className="h-display text-5xl leading-[1.05]">Padhai ko<br /><span className="text-volt">game</span> banao.</h2>
          <p className="mt-4 max-w-sm text-mute">Real CBT mocks, All-India ranking, streaks aur ek Knowledge Brain jo tumhari kamzoriyan pakadta hai.</p></div>
        <div className="text-xs text-mute">NEET · JEE · CUET · UPSC · SSC · Railway</div>
        <div className="pointer-events-none absolute -right-24 top-1/3 size-96 rounded-full bg-plasma/20 blur-3xl" />
      </div>
      <div className="grid place-items-center p-6">
        <div className="w-full max-w-sm animate-rise"><div className="mb-6 flex items-center justify-between lg:hidden"><Logo /><ThemeToggle /></div>
          <h1 className="h-display text-3xl">{title}</h1><p className="mb-5 mt-1 text-sm text-mute">{sub}</p><div className="card">{children}</div></div>
      </div>
    </div>
  );
}
