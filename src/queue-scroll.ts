/**
 * queue-scroll.ts — WxCC Queue Scroll Widget
 *
 * A Lit web component that shows a scrolling ticker of real-time Webex Contact
 * Center queue statistics (contacts waiting + longest wait) in the Agent Desktop
 * advancedHeader, for every queue the logged-in agent can receive work from.
 *
 * Adapted from the Webex "wxcc-queue-scroll-widget" playbook
 * (originally github.com/kevsimps/scrolling-queue-info, MIT).
 *
 * Changes vs. the upstream playbook:
 *   - Waits until orgId / agentId / teamId / token are all set before calling
 *     APIs (the Desktop can set properties after the element is connected).
 *   - Queue discovery uses Promise.allSettled (fixes the forEach/async race).
 *   - Handles paginated queue responses and de-duplicates queue IDs.
 *   - Reads aggregation values by name, not by array index.
 *   - Guards against undefined data, GraphQL errors and HTTP errors; retries
 *     queue discovery on the next poll if it failed (e.g. 401 during token refresh).
 *   - Configurable datacenter (region / apiBase), poll interval, channel filter
 *     and colour thresholds; dark-mode support; header-sized styling.
 *   - Refreshes the queue list every 15 minutes to pick up assignment changes.
 *
 * PROPERTIES (set from the desktop layout JSON):
 *   orgId        $STORE.agent.orgId          (required)
 *   agentId      $STORE.agent.agentDbId      (required)
 *   teamId       $STORE.agent.teamId         (required)
 *   token        $STORE.auth.accessToken     (required)
 *   region       "us1" | "eu1" | "eu2" | "anz1" | "ca1" | "jp1" | "sg1" ... (default "us1")
 *   apiBase      Full API base URL; overrides region if set
 *   channels     Comma-separated channel filter, e.g. "telephony,chat,social".
 *                Blank (default) = every channel: voice, chat, email, social/
 *                messaging and Custom Messaging (BYOC). Matching is done in the
 *                browser against the Search API's channelType value, so any new
 *                channel type Cisco adds is shown automatically.
 *   queueIds     Optional comma-separated queue IDs; skips queue discovery when set
 *   showSummary  Show a per-channel total at the start of the ticker (default true)
 *   pollInterval Seconds between Search API polls (default 30, minimum 10)
 *   warnContacts Contacts waiting at/above which a queue turns amber (default 3)
 *   alertWaitSeconds Longest wait (s) at/above which a queue turns red (default 120)
 *   darkmode     $STORE.app.darkMode (as an attribute, "true"/"false")
 */
import { LitElement, html, css, nothing, type PropertyValues } from "lit";
import { customElement, property, state } from "lit/decorators.js";

interface QueueStat {
    id: string;
    name: string;
    channel: string; // raw channelType from the Search API
    contacts: number;
    oldestStart: number; // epoch ms
}

type Status = "waiting-config" | "loading" | "ok" | "no-queues" | "error";

const QUEUE_REFRESH_MS = 15 * 60 * 1000;
const LOOKBACK_MS = 24 * 60 * 60 * 1000;
const MAX_PAGES = 50;
const REQUEST_TIMEOUT_MS = 15000;

const STATS_QUERY = `query queueStats(
  $from: Long!
  $to: Long!
  $timeComparator: QueryTimeType
  $filter: TaskFilters
  $aggregations: [TaskV2Aggregation]
) {
  task(from: $from, to: $to, timeComparator: $timeComparator, filter: $filter, aggregations: $aggregations) {
    tasks {
      channelType
      lastQueue { id name }
      aggregation { name value }
    }
  }
}`;

class HttpError extends Error {
    constructor(public status: number, url: string) {
        super(`HTTP ${status} from ${url}`);
    }
}

/** Display labels for known channelType values; unknown values are shown as-is. */
const CHANNEL_LABELS: Record<string, string> = {
    telephony: "Voice",
    chat: "Chat",
    email: "Email",
    social: "Messaging",
    messaging: "Messaging",
    custom: "Custom",
    custom_messaging: "Custom",
    custommessaging: "Custom",
};

function channelLabel(raw: string): string {
    const key = raw.toLowerCase();
    if (CHANNEL_LABELS[key]) return CHANNEL_LABELS[key];
    return raw ? raw.charAt(0).toUpperCase() + raw.slice(1) : "Other";
}

const boolConverter = {
    fromAttribute: (v: string | null) => v !== null && v !== "false" && v !== "0",
};

@customElement("queue-scroll")
export class QueueScroll extends LitElement {
    @property() orgId?: string;
    @property() agentId?: string;
    @property() teamId?: string;
    @property({ attribute: false }) token?: string;
    @property() region = "us1";
    @property() apiBase?: string;
    @property() channels = "";
    /** Optional comma-separated queue IDs; if set, queue discovery is skipped. */
    @property() queueIds = "";
    @property({ converter: { fromAttribute: (v: string | null) => v !== "false" && v !== "0" } })
    showSummary = true;
    @property({ type: Number }) pollInterval = 30;
    @property({ type: Number }) warnContacts = 3;
    @property({ type: Number }) alertWaitSeconds = 120;
    @property({ converter: boolConverter }) darkmode = false;

    @state() private stats: QueueStat[] = [];
    @state() private now = Date.now();
    @state() private status: Status = "waiting-config";
    @state() private lastUpdated = 0; // epoch ms of the last successful stats poll
    @state() private lastError = "";

    private watchIds: string[] = [];
    private queuesLoadedAt = 0;
    private configKey = "";
    private pollTimer?: number;
    private clockTimer?: number;
    private busy = false;
    private abort?: AbortController;
    private seenChannels = new Set<string>();

    static styles = css`
        :host {
            display: flex;
            align-items: center;
            font-family: inherit;
        }
        .container {
            --qs-bg: #f7f7f7;
            --qs-fg: #1d1d1d;
            --qs-border: #c9c9c9;
            --qs-warn: #b35c00;
            --qs-warn-bg: #fff1dc;
            --qs-alert: #c2112b;
            --qs-alert-bg: #ffe5e9;
            --qs-muted: #6b6b6b;
        }
        .container.dark {
            --qs-bg: #262626;
            --qs-fg: #f2f2f2;
            --qs-border: #4a4a4a;
            --qs-warn: #ffb35c;
            --qs-warn-bg: #3d2a10;
            --qs-alert: #ff7a8c;
            --qs-alert-bg: #42141c;
            --qs-muted: #a8a8a8;
        }
        .container {
            width: 30vw;
            min-width: 260px;
            max-width: 560px;
            height: 32px;
            overflow: hidden;
            border: 1px solid var(--qs-border);
            border-radius: 16px;
            background: var(--qs-bg);
            color: var(--qs-fg);
            display: flex;
            align-items: center;
        }
        .message {
            padding: 0 14px;
            font-size: 13px;
            color: var(--qs-muted);
            white-space: nowrap;
        }
        .marquee {
            list-style: none;
            display: flex;
            align-items: center;
            margin: 0;
            padding: 0;
            height: 100%;
            width: max-content;
            animation: scroll linear infinite;
        }
        .marquee:hover {
            animation-play-state: paused;
        }
        .marquee li {
            display: flex;
            align-items: center;
            gap: 6px;
            flex-shrink: 0;
            white-space: nowrap;
            font-size: 13px;
            padding: 2px 10px;
            margin: 0 6px;
            border-radius: 12px;
        }
        .marquee li.warn {
            color: var(--qs-warn);
            background: var(--qs-warn-bg);
        }
        .marquee li.alert {
            color: var(--qs-alert);
            background: var(--qs-alert-bg);
            font-weight: 600;
        }
        .name {
            font-weight: 600;
        }
        .chan {
            font-size: 11px;
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: 0.03em;
            padding: 1px 6px;
            border-radius: 8px;
            border: 1px solid currentColor;
            opacity: 0.8;
        }
        .summary {
            font-weight: 600;
        }
        .stale {
            color: var(--qs-alert);
            font-weight: 600;
        }
        .updated {
            font-size: 11px;
            color: var(--qs-muted);
        }
        .sep {
            color: var(--qs-muted);
        }
        @keyframes scroll {
            from { transform: translateX(0); }
            to { transform: translateX(-50%); }
        }
        @media (prefers-reduced-motion: reduce) {
            .marquee { animation: none; }
        }
    `;

    // ---------- lifecycle ----------

    private onVisible = () => {
        if (document.visibilityState === "visible" && this.configKey) this.tick();
    };

    private onClick = () => {
        if (this.configKey) this.tick(); // click the ticker = refresh now
    };

    connectedCallback(): void {
        super.connectedCallback();
        document.addEventListener("visibilitychange", this.onVisible);
        this.addEventListener("click", this.onClick);
        this.clockTimer = window.setInterval(() => (this.now = Date.now()), 1000);
        // Properties may already be set (e.g. re-attach); updated() handles first start.
        if (this.configKey) this.schedulePolling();
    }

    disconnectedCallback(): void {
        super.disconnectedCallback();
        document.removeEventListener("visibilitychange", this.onVisible);
        this.removeEventListener("click", this.onClick);
        window.clearInterval(this.clockTimer);
        window.clearInterval(this.pollTimer);
        this.pollTimer = undefined;
        this.abort?.abort();
    }

    protected updated(changed: PropertyValues<this>): void {
        const relevant = ["orgId", "agentId", "teamId", "token", "region", "apiBase", "channels", "pollInterval", "queueIds"];
        if (!relevant.some((k) => changed.has(k as keyof QueueScroll))) return;

        if (!this.orgId || !this.agentId || !this.teamId || !this.token) {
            this.status = "waiting-config";
            return;
        }

        // A token refresh alone must not reset everything — the next poll just uses the new token.
        const key = [this.orgId, this.agentId, this.teamId, this.baseUrl, this.channels, this.pollInterval, this.queueIds].join("|");
        if (key === this.configKey) return;

        this.configKey = key;
        this.watchIds = [];
        this.queuesLoadedAt = 0;
        this.stats = [];
        this.status = "loading";
        this.tick();
        this.schedulePolling();
    }

    private schedulePolling(): void {
        window.clearInterval(this.pollTimer);
        const ms = Math.max(10, this.pollInterval || 30) * 1000;
        this.pollTimer = window.setInterval(() => this.tick(), ms);
    }

    private get baseUrl(): string {
        return (this.apiBase || `https://api.wxcc-${this.region || "us1"}.cisco.com`).replace(/\/+$/, "");
    }

    // ---------- polling ----------

    private async tick(): Promise<void> {
        if (this.busy) return; // never stack requests if the API is slow
        this.busy = true;
        this.abort = new AbortController();
        try {
            const queuesStale = Date.now() - this.queuesLoadedAt > QUEUE_REFRESH_MS;
            if (this.watchIds.length === 0 || queuesStale) {
                await this.loadQueues();
            }
            if (this.watchIds.length === 0) {
                this.stats = [];
                this.status = "no-queues";
                return;
            }
            await this.loadStats();
            this.status = "ok";
            this.lastUpdated = Date.now();
            this.lastError = "";
            const total = this.stats.reduce((n, s) => n + s.contacts, 0);
            console.info(
                `[queue-scroll] poll OK ${new Date().toLocaleTimeString()} — ${total} waiting in ${this.stats.length} queue(s)`
            );
        } catch (err) {
            const e = err as Error;
            if (e.name === "AbortError" && !this.isConnected) return; // element removed
            this.lastError = e.name === "TimeoutError" ? "request timed out" : e.message;
            console.error("[queue-scroll] poll failed:", this.lastError, err);
            this.status = "error";
        } finally {
            this.busy = false;
        }
    }

    private headers(): HeadersInit {
        return {
            Authorization: `Bearer ${this.token}`,
            Accept: "application/json",
            "Content-Type": "application/json",
        };
    }

    /** Per-request signal: cancelled when the element is removed OR after REQUEST_TIMEOUT_MS. */
    private signal(): AbortSignal {
        const timeout = AbortSignal.timeout(REQUEST_TIMEOUT_MS);
        return this.abort ? AbortSignal.any([this.abort.signal, timeout]) : timeout;
    }

    private async getJson(url: string): Promise<any> {
        const res = await fetch(url, { headers: this.headers(), signal: this.signal(), cache: "no-store" });
        if (!res.ok) throw new HttpError(res.status, url);
        return res.json();
    }

    /** GET an endpoint and follow meta.totalPages if it paginates. Returns every page's raw JSON. */
    private async getAllPages(url: string): Promise<any[]> {
        const first = await this.getJson(url);
        const pages: any[] = [first];
        const totalPages = Number(first?.meta?.totalPages ?? 1);
        for (let page = 1; page < Math.min(totalPages, MAX_PAGES); page++) {
            const sep = url.includes("?") ? "&" : "?";
            pages.push(await this.getJson(`${url}${sep}page=${page}`));
        }
        return pages;
    }

    private async loadQueues(): Promise<void> {
        // Manual override from the layout: skip discovery entirely.
        const manual = this.queueIds
            .split(",")
            .map((q) => q.trim())
            .filter(Boolean);
        if (manual.length) {
            this.watchIds = manual;
            this.queuesLoadedAt = Date.now();
            console.info(`[queue-scroll] using ${manual.length} queue ID(s) from the layout "queueIds" property`);
            return;
        }

        const org = `${this.baseUrl}/organization/${encodeURIComponent(this.orgId!)}`;
        const agent = encodeURIComponent(this.agentId!);
        const team = this.teamId!;

        type Source = { label: string; url: string; pick: (pages: any[]) => string[] };
        const sources: Source[] = [
            {
                label: "agent-based queues",
                url: `${org}/v2/contact-service-queue/by-user-id/${agent}/agent-based-queues`,
                pick: (pages) => pages.flatMap((p) => extractList(p)).map((q) => q?.id).filter(Boolean),
            },
            {
                label: "skill-based queues",
                url: `${org}/v2/contact-service-queue/by-user-id/${agent}/skill-based-queues`,
                pick: (pages) => pages.flatMap((p) => extractList(p)).map((q) => q?.id).filter(Boolean),
            },
            {
                // Response shape varies (flat list or grouped by entity with nested "references"),
                // so collect every id at any depth. Non-queue ids are harmless: they match no task.
                label: "team incoming-references",
                url: `${org}/team/${encodeURIComponent(team)}/incoming-references`,
                pick: (pages) => pages.flatMap((p) => collectIds(p)),
            },
            {
                // Team-based queues: list queues and keep those whose distribution groups mention the team.
                label: "queues distributed to team",
                url: `${org}/v2/contact-service-queue?pageSize=100`,
                pick: (pages) =>
                    pages
                        .flatMap((p) => extractList(p))
                        .filter((q) => q?.id && JSON.stringify(q).includes(team))
                        .map((q) => q.id),
            },
        ];

        const results = await Promise.allSettled(sources.map((src) => this.getAllPages(src.url)));
        const ids = new Set<string>();
        let failures = 0;
        results.forEach((r, i) => {
            const src = sources[i];
            if (r.status === "fulfilled") {
                const found = src.pick(r.value).map(String);
                found.forEach((id) => ids.add(id));
                console.info(`[queue-scroll] ${src.label}: ${found.length} id(s)`, found);
            } else {
                failures++;
                if ((r.reason as Error)?.name !== "AbortError") {
                    console.warn(`[queue-scroll] ${src.label} lookup failed:`, src.url, (r.reason as Error)?.message);
                }
            }
        });

        if (failures === sources.length) throw new Error("All queue lookups failed");
        ids.delete(team); // the team's own id may appear in its references
        this.watchIds = [...ids];
        console.info(`[queue-scroll] watching ${this.watchIds.length} queue/reference id(s)`);
        // Only mark as fresh if everything succeeded; otherwise retry on the next poll.
        this.queuesLoadedAt = failures === 0 ? Date.now() : 0;
    }

    private async loadStats(): Promise<void> {
        const now = Date.now();
        const and: object[] = [
            { isActive: { equals: true } },
            { status: { equals: "parked" } }, // "parked" = waiting in queue
            { or: this.watchIds.map((id) => ({ lastQueue: { id: { equals: id } } })) },
        ];

        const body = JSON.stringify({
            query: STATS_QUERY,
            variables: {
                from: now - LOOKBACK_MS,
                to: now,
                timeComparator: "createdTime",
                filter: { and },
                aggregations: [
                    { field: "id", type: "count", name: "contacts" },
                    { field: "createdTime", type: "min", name: "oldestStart" },
                ],
            },
        });

        const url = `${this.baseUrl}/search`;
        const res = await fetch(url, {
            method: "POST",
            headers: this.headers(),
            body,
            signal: this.signal(),
            cache: "no-store",
        });
        if (!res.ok) throw new HttpError(res.status, url);
        const json = await res.json();
        if (json?.errors?.length) throw new Error(`Search API: ${json.errors.map((e: any) => e.message).join("; ")}`);

        const tasks: any[] = json?.data?.task?.tasks ?? [];
        const stats: QueueStat[] = tasks
            .map((t) => {
                const agg = new Map<string, number>(
                    (t.aggregation ?? []).map((a: any) => [a.name, Number(a.value)] as [string, number])
                );
                return {
                    channel: String(t.channelType ?? ""),
                    id: t.lastQueue?.id ?? "",
                    name: t.lastQueue?.name ?? "Unknown queue",
                    contacts: agg.get("contacts") ?? 0,
                    oldestStart: agg.get("oldestStart") ?? now,
                };
            })
            .filter((s) => s.contacts > 0 && this.channelAllowed(s.channel))
            .sort((a, b) => a.oldestStart - b.oldestStart); // longest wait first

        // Log each new channelType once — useful to confirm how Custom Messaging is labelled.
        tasks.forEach((t) => {
            const c = String(t.channelType ?? "");
            if (!this.seenChannels.has(c)) {
                this.seenChannels.add(c);
                console.info(`[queue-scroll] channelType seen: "${c}" -> shown as "${channelLabel(c)}"`);
            }
        });

        this.stats = stats;
    }

    private channelAllowed(channel: string): boolean {
        const wanted = this.channels
            .split(",")
            .map((c) => c.trim().toLowerCase())
            .filter(Boolean);
        return wanted.length === 0 || wanted.includes(channel.toLowerCase());
    }

    // ---------- rendering ----------

    private severity(s: QueueStat): string {
        const waitSec = (this.now - s.oldestStart) / 1000;
        if (waitSec >= this.alertWaitSeconds) return "alert";
        if (s.contacts >= this.warnContacts) return "warn";
        return "";
    }

    private get containerClass(): string {
        return this.darkmode ? "container dark" : "container";
    }

    private renderSummary() {
        if (!this.showSummary) return html`<li class="summary">${this.renderFreshness()}</li>`;
        const totals = new Map<string, number>();
        this.stats.forEach((s) => {
            const label = channelLabel(s.channel);
            totals.set(label, (totals.get(label) ?? 0) + s.contacts);
        });
        const text = [...totals].map(([label, n]) => `${label} ${n}`).join(" · ");
        return html`<li class="summary">Waiting — ${text} ${this.renderFreshness()}</li>`;
    }

    /** "updated 12s ago", or a red warning when polls are failing / data is old. */
    private renderFreshness() {
        if (!this.lastUpdated) return nothing;
        const age = Math.max(0, Math.round((this.now - this.lastUpdated) / 1000));
        const staleAfter = Math.max(10, this.pollInterval || 30) * 2.5;
        if (this.status === "error" || age > staleAfter) {
            return html`<span class="stale" title=${this.lastError || "No successful update recently"}>
                ⚠ not updating (last ${age}s ago)</span
            >`;
        }
        return html`<span class="updated">· updated ${age}s ago</span>`;
    }

    private renderItems() {
        return this.stats.map(
            (s) => html`<li class=${this.severity(s)} title=${`${s.name} (${channelLabel(s.channel)})`}>
                <span class="chan">${channelLabel(s.channel)}</span>
                <span class="name">${s.name}</span>
                <span class="sep">|</span>
                <span>Waiting: ${s.contacts}</span>
                <span class="sep">|</span>
                <span>Longest: ${formatDuration(this.now - s.oldestStart)}</span>
            </li>`
        );
    }

    render() {
        let message: string | typeof nothing = nothing;
        switch (this.status) {
            case "waiting-config": message = "Queue stats: waiting for sign-in…"; break;
            case "loading": message = "Loading queue stats…"; break;
            case "no-queues": message = "No queues found for this agent/team (see console)"; break;
            case "error": if (this.stats.length === 0) message = "Queue stats unavailable"; break;
            case "ok": if (this.stats.length === 0) message = "No contacts waiting"; break;
        }

        if (message !== nothing) {
            return html`<div class=${this.containerClass} role="status" title="Click to refresh now">
                <span class="message">${message} ${this.status === "ok" ? this.renderFreshness() : nothing}</span>
            </div>`;
        }

        // Items rendered twice so the -50% translate loops seamlessly.
        const duration = Math.max(12, this.stats.length * 8);
        return html`
            <div class=${this.containerClass} role="marquee" aria-label="Queue statistics" title="Click to refresh now">
                <ul class="marquee" style="animation-duration: ${duration}s">
                    ${this.renderSummary()} ${this.renderItems()}
                    ${this.renderSummary()} ${this.renderItems()}
                </ul>
            </div>
        `;
    }
}

/** Every string "id" found anywhere in a JSON value (depth-limited). */
function collectIds(json: any, depth = 0, out: string[] = []): string[] {
    if (depth > 8 || json === null || typeof json !== "object") return out;
    if (Array.isArray(json)) {
        json.forEach((v) => collectIds(v, depth + 1, out));
        return out;
    }
    if (typeof json.id === "string" && json.id) out.push(json.id);
    Object.values(json).forEach((v) => collectIds(v, depth + 1, out));
    return out;
}

function extractList(json: any): any[] {
    if (Array.isArray(json)) return json;
    if (Array.isArray(json?.data)) return json.data;
    return [];
}

function formatDuration(ms: number): string {
    const total = Math.max(0, Math.floor(ms / 1000));
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    const s = total % 60;
    const mm = String(m).padStart(2, "0");
    const ss = String(s).padStart(2, "0");
    return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}

declare global {
    interface HTMLElementTagNameMap {
        "queue-scroll": QueueScroll;
    }
}
