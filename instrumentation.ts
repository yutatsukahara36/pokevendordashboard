export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const cron = await import("node-cron");
    const { getDb } = await import("./src/lib/db");
    const { runFullSync, isConfigured } = await import("./src/lib/bigcommerce");

    // Sync BigCommerce data daily at 6:00 AM Pacific Time
    cron.schedule(
      "0 6 * * *",
      async () => {
        if (!isConfigured()) {
          console.log("[auto-sync] BigCommerce not configured, skipping");
          return;
        }
        console.log("[auto-sync] Daily sync started");
        try {
          const db = getDb();
          await runFullSync(db);
          console.log("[auto-sync] Daily sync completed");
        } catch (error) {
          console.error("[auto-sync] Daily sync failed:", error);
        }
      },
      { timezone: "America/Los_Angeles" }
    );

    console.log("[auto-sync] Cron scheduled for 6:00 AM PT daily");
  }
}
