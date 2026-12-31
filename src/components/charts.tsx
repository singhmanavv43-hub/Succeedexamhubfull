'use client';
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis, Legend } from 'recharts';
const tip = { contentStyle: { background: 'rgb(var(--surface))', border: '1px solid rgb(var(--line))', borderRadius: 12, fontSize: 12 }, labelStyle: { color: 'rgb(var(--mute))' } };
const ax = { stroke: 'rgb(var(--mute))', fontSize: 11, tickLine: false, axisLine: false } as const;

export function ActivityChart({ data }: { data: { day: string; questions: number; correct: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data}><CartesianGrid vertical={false} stroke="rgb(var(--line))" strokeOpacity={.5} /><XAxis dataKey="day" {...ax} /><YAxis {...ax} width={28} /><Tooltip {...tip} cursor={{ fill: 'rgb(var(--raised))' }} /><Legend wrapperStyle={{ fontSize: 12 }} />
        <Bar dataKey="questions" name="Attempted" fill="rgb(var(--plasma))" radius={[6, 6, 0, 0]} /><Bar dataKey="correct" name="Correct" fill="#22c993" radius={[6, 6, 0, 0]} /></BarChart>
    </ResponsiveContainer>
  );
}
export function TrendChart({ data, lines }: { data: Record<string, number | string>[]; lines: { key: string; name: string; color: string }[] }) {
  return (
    <ResponsiveContainer width="100%" height={230}>
      <LineChart data={data}><CartesianGrid vertical={false} stroke="rgb(var(--line))" strokeOpacity={.5} /><XAxis dataKey="label" {...ax} /><YAxis {...ax} width={30} domain={[0, 100]} /><Tooltip {...tip} /><Legend wrapperStyle={{ fontSize: 12 }} />
        {lines.map((l) => <Line key={l.key} type="monotone" dataKey={l.key} name={l.name} stroke={l.color} strokeWidth={2.5} dot={{ r: 3 }} />)}</LineChart>
    </ResponsiveContainer>
  );
}
export function SimpleBars({ data, dataKey, name, color = 'rgb(var(--volt))', unit = '' }: { data: Record<string, number | string>[]; dataKey: string; name: string; color?: string; unit?: string }) {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data}><CartesianGrid vertical={false} stroke="rgb(var(--line))" strokeOpacity={.5} /><XAxis dataKey="label" {...ax} /><YAxis {...ax} width={34} /><Tooltip {...tip} formatter={(v) => `${v}${unit}`} cursor={{ fill: 'rgb(var(--raised))' }} /><Bar dataKey={dataKey} name={name} fill={color} radius={[6, 6, 0, 0]} /></BarChart>
    </ResponsiveContainer>
  );
}
