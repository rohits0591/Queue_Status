/**
 * dev.ts — standalone test harness bootstrap (used by index.html only, not bundled
 * into dist/queue-scroll.js). Reads values from .env.local (see env.template).
 */
import "./queue-scroll";

const el = document.querySelector("queue-scroll");
if (el) {
    const env = import.meta.env;
    const token = env.VITE_ACCESS_TOKEN ?? "";
    // Webex access tokens end with "_<orgId>", so the org ID can be taken from the token.
    const orgFromToken = /_([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/i.exec(token)?.[1];
    el.orgId = env.VITE_ORG_ID || orgFromToken || "";
    el.agentId = env.VITE_AGENT_ID ?? "";
    el.teamId = env.VITE_TEAM_ID ?? "";
    el.region = env.VITE_REGION || "us1";
    el.channels = env.VITE_CHANNELS ?? "";
    el.darkmode = window.matchMedia("(prefers-color-scheme: dark)").matches;
    el.token = token;

    const missing = ["VITE_AGENT_ID", "VITE_TEAM_ID", "VITE_ACCESS_TOKEN"].filter((k) => !env[k]);
    if (!el.orgId) missing.push("VITE_ORG_ID (could not read it from the token)");
    if (missing.length) {
        console.warn(`[queue-scroll dev] Missing in .env.local: ${missing.join(", ")}`);
    }
}
