import { Zap, Flame } from 'lucide-react';
import { supabaseServer } from '@/lib/supabase/server';
import { startDailyPractice } from '../actions';
export default async function Practice() {
  const { data: streak } = await supabaseServer().rpc('my_streak');
  return (
    <div className="mx-auto max-w-xl py-6 text-center">
      <Zap className="mx-auto size-10 text-volt" /><h1 className="h-display mt-3 text-4xl">Daily Practice</h1>
      <p className="mt-2 text-mute">Tumhare weakest topic wala test practice mode me khulega — instant feedback, explanations aur memes ke saath. Har din karo, streak badhao.</p>
      <div className="card mt-6"><div className="flex items-center justify-center gap-2"><Flame className="size-6 text-warn" /><span className="h-display text-4xl">{streak ?? 0} din</span></div><p className="text-xs text-mute">current streak</p>
        <form action={startDailyPractice}><button className="btn-primary mt-5 w-full">Aaj ka practice shuru karo</button></form></div>
    </div>
  );
}
