import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import r2IncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/r2-incremental-cache";

// Veri önbelleği (ESPN, YouTube, Supabase çağrıları) R2'de tutulur: sayfa her açılışta bu çağrıları baştan yapmaz.
// Sayfa önbelleği ayrıca worker-cache.ts içinde (Cache API).
export default defineCloudflareConfig({ incrementalCache: r2IncrementalCache });
