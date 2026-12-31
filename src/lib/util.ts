export const publicUrl = (bucket: string, path: string) => `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${bucket}/${path}`;
export const cx = (...a: (string | false | null | undefined)[]) => a.filter(Boolean).join(' ');
export const fmtTime = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.max(0, s) % 60).padStart(2, '0')}`;
export const daysLeft = (d: string | null) => (d ? Math.ceil((+new Date(d) - Date.now()) / 864e5) : null);
