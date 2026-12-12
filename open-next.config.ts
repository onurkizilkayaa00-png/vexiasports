import { defineCloudflareConfig } from "@opennextjs/cloudflare";

// Önbellek yok: KV'nin ücretsiz günlük 1.000 yazma sınırı sitenin önbellek kayıtlarına yetmiyor.
export default defineCloudflareConfig({});
