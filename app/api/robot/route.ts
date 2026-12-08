// Robotun tetikleme adresi: cron-job.org birkaç dakikada bir çağırır.
//   https://www.vexiasports.com/api/robot?key=<ROBOT_KEY>
// Her çağrıda en fazla birkaç haber yazılır (önce maç flaşları, sonra genel haberler).
// Gerekli Vercel değişkenleri: ROBOT_KEY, SUPABASE_URL, SUPABASE_SECRET_KEY, GROQ_API_KEY
import { tick } from '@/robot/tick.mjs';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

export async function GET(req: Request) {
  const key = new URL(req.url).searchParams.get('key');
  if (!process.env.ROBOT_KEY || key !== process.env.ROBOT_KEY) return new Response('forbidden', { status: 403 });
  const log = await tick({ deadline: Date.now() + 50000, maxWrites: 3 });
  return Response.json({ written: log.written, skipped: log.skipped, errors: log.errors, general: log.general, matchJobs: log.matchJobs, ai: log.ai });
}
