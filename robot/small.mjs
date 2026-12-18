// Günde bir kere (08:00 İstanbul): küçük branşların haberleri. GitHub'da .github/workflows/robot-small.yml çalıştırır.
import { tick } from './tick.mjs';

const args = Object.fromEntries(process.argv.slice(2).map((a) => a.replace(/^--/, '').split('=')));
const log = await tick({ small: true, deadline: Date.now() + Number(args.deadline || 900) * 1000 });
console.log(JSON.stringify({ written: log.written, errors: log.errors.slice(0, 6) }));
