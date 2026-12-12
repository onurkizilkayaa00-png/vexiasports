import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import kvIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/kv-incremental-cache";

// Sayfa ve veri önbelleği Cloudflare KV'de (ISR / fetch revalidate); olmazsa her ziyaret sayfayı baştan üretir.
export default defineCloudflareConfig({ incrementalCache: kvIncrementalCache });
