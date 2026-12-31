export type Profile = { id: string; name: string; role: 'student' | 'admin'; xp: number; target_exam: string | null };
export type Category = { id: string; slug: string; name: string; exam_date: string | null; active: boolean };
export type Test = { id: string; category_id: string | null; title: string; duration_min: number; pos_marks: number; neg_marks: number; status: 'draft' | 'published'; created_at: string };
export type PublicQuestion = { id: string; test_id: string; position: number; body: string; options: string[]; image_paths: string[]; subject: string; topic: string; difficulty: string; verified: boolean };
export type AnswerState = { question_id: string; selected: number | null; marked_review: boolean; visited: boolean; time_spent_s: number };
export type Attempt = { id: string; test_id: string; mode: 'exam' | 'practice'; status: string; started_at: string; deadline: string; submitted_at: string | null; score: number | null; max_score: number | null; correct: number | null; wrong: number | null; skipped: number | null; accuracy: number | null; time_spent_s: number | null; verified: boolean };
export type TopicStat = { subject: string; topic: string; answered: number; correct: number; accuracy: number | null; avg_time: number | null };
export type ReviewRow = { question_id: string; qpos: number; body: string; options: string[]; image_paths: string[]; subject: string; topic: string; selected: number | null; correct_index: number; explanation: string | null; is_correct: boolean | null; time_spent_s: number };
