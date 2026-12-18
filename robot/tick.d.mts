// Sitenin /api/robot adresi için tür bilgisi (robot/tick.mjs)
export type TickLog = { failed: string[]; written: string[]; skipped: number; errors: string[]; general?: unknown; matchJobs?: number; ai?: unknown };
export function tick(opts?: { deadline?: number; maxWrites?: number; general?: boolean; generalPer?: number; langs?: string[]; small?: boolean }): Promise<TickLog>;
