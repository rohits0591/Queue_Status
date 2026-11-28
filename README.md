# WxCC Queue Scroll Widget

A Webex Contact Center Agent Desktop header widget (`<queue-scroll>`) that shows a
scrolling ticker of **contacts waiting** and **longest wait** for every queue the
logged-in agent can receive work from — **voice, chat, email, social/messaging and
Custom Messaging (BYOC)**.

```
 Waiting — Chat 3 · Voice 2 · Messaging 1 | CHAT WebChat_Q | Waiting: 3 | Longest: 02:32 | VOICE Voice_Q | ...
```

> Adapted from the Webex `wxcc-queue-scroll-widget` playbook, itself based on
> [kevsimps/scrolling-queue-info](https://github.com/kevsimps/scrolling-queue-info) (MIT).

---

## Contents

1. [How it works](#how-it-works)
2. [Agent ID / Org ID / Team ID — picked up automatically](#agent-id--org-id--team-id--picked-up-automatically)
3. [Channels (voice, chat, messaging, Custom Messaging)](#channels)
4. [Properties](#properties)
5. [Step-by-step integration](#step-by-step-integration)
6. [Step-by-step testing](#step-by-step-testing)
7. [Troubleshooting](#troubleshooting)
8. [Production notes](#production-notes)

---

## How it works

1. The Agent Desktop renders `<queue-scroll>` in the header and passes the agent's
   `orgId`, `agentId`, `teamId` and access `token` from its internal store (`$STORE`).
2. The widget discovers the agent's queues (all channel types):
   - `GET /organization/{orgId}/v2/contact-service-queue/by-user-id/{agentId}/agent-based-queues`
   - `GET /organization/{orgId}/v2/contact-service-queue/by-user-id/{agentId}/skill-based-queues`
   - `GET /organization/{orgId}/team/{teamId}/incoming-references`
3. Every `pollInterval` seconds it queries the Search GraphQL API (`POST /search`) for
   active tasks with status `parked` (= waiting in queue) in those queues, grouped by
   **queue + channelType**, with `count(id)` and `min(createdTime)`.
4. The ticker re-renders every second, so wait times count up between polls. A summary
   (per-channel totals) is shown first, then each queue, longest wait first.

Colour coding: **amber** when contacts waiting ≥ `warnContacts`; **red** when the
longest wait ≥ `alertWaitSeconds`. Hover pauses the scroll.

> "Longest wait" is measured from the contact's `createdTime`, so it **includes IVR /
> flow / bot time** before the contact was queued.

---

## Agent ID / Org ID / Team ID — picked up automatically

Inside the Agent Desktop **nothing is typed in**. The layout entry binds the widget to
the desktop's own login data:

| Widget property | Layout binding | Filled in when… |
|---|---|---|
| `orgId` | `$STORE.agent.orgId` | agent signs in |
| `agentId` | `$STORE.agent.agentDbId` | agent signs in |
| `teamId` | `$STORE.agent.teamId` | agent selects a team at login (re-evaluated if the team changes) |
| `token` | `$STORE.auth.accessToken` | agent signs in; refreshed by the desktop automatically |

The widget waits until all four values are present before calling any API, reloads the
queue list if the agent's team changes, and always uses the latest token.

Only the **standalone test harness** (running outside the desktop) needs values in
`.env.local`. Even there the org ID is read automatically from the end of the access
token (Webex tokens end in `_<orgId>`).

---

## Channels

By default (`channels: ""`) **every channel** is shown. The channel label comes from
the Search API's `channelType` for each waiting contact:

| `channelType` | Shown as |
|---|---|
| `telephony` | Voice |
| `chat` | Chat |
| `email` | Email |
| `social` | Messaging (WhatsApp, SMS, Facebook, Apple Messages, and typically Custom Messaging / BYOC) |
| any other value | shown as-is (e.g. a new Cisco channel type) |

To limit the ticker, set a comma-separated list, e.g. `"telephony,chat,social"`.
Filtering is done in the browser, so an unknown channel type is never dropped by the API.

**Confirming how Custom Messaging is labelled in your tenant:** the widget logs each new
channel type it sees to the browser console once, e.g.
`[queue-scroll] channelType seen: "social" -> shown as "Messaging"`. Queue a BYOC
conversation (step 6.4) and check this line. If it shows a different value, add it to
`CHANNEL_LABELS` in `src/queue-scroll.ts` (and to `channels` if you use a filter).

---

## Properties

| Property | Layout value | Default | Notes |
|---|---|---|---|
| `orgId` | `$STORE.agent.orgId` | — | required, automatic |
| `agentId` | `$STORE.agent.agentDbId` | — | required, automatic |
| `teamId` | `$STORE.agent.teamId` | — | required, automatic |
| `token` | `$STORE.auth.accessToken` | — | required, automatic; never written to the DOM |
| `region` | `us1`, `eu1`, `eu2`, `anz1`, `ca1`, `jp1`, `sg1`… | `us1` | builds `https://api.wxcc-<region>.cisco.com` |
| `apiBase` | full URL | — | overrides `region` (e.g. a backend proxy) |
| `channels` | `""` or e.g. `"telephony,chat,social"` | `""` (all) | case-insensitive |
| `showSummary` | `true` / `false` | `true` | per-channel totals at the start |
| `pollInterval` | seconds | `30` | minimum 10 |
| `warnContacts` | number | `3` | amber threshold |
| `alertWaitSeconds` | number | `120` | red threshold |
| `darkmode` (attribute) | `$STORE.app.darkMode` | `false` | follows desktop dark mode |

---

## Step-by-step integration

### Step 1 — Prerequisites

- Node.js **20.19+ or 22.12+** and npm.
- Control Hub admin access (to edit Desktop Layouts).
- A test agent assigned to at least one **voice**, one **chat** and one **messaging /
  Custom Messaging** queue (directly, by skill, or via team), and a multimedia profile
  that allows those channels.
- Your tenant's datacenter (Control Hub → Contact Center → Settings, or the
  `api.wxcc-<region>.cisco.com` host your other integrations use).

### Step 2 — Build

```bash
npm install
npm run build        # type-checks, then writes dist/queue-scroll.js
```

### Step 3 — Host the bundle

Upload **`dist/queue-scroll.js`** to an HTTPS location the agents' browsers can reach:

- Azure Static Web Apps / Azure Blob static website
- AWS S3 + CloudFront
- an internal IIS / Nginx server

Requirements: HTTPS, CORS allowing the Agent Desktop origin
(`https://desktop.wxcc-<region>.cisco.com`), and either a short cache time or a
versioned file name (`queue-scroll.v2.js`) so updates reach agents.

Quick check: open the URL in a browser — you should see JavaScript, not a 404 or login page.

### Step 4 — Edit the desktop layout

1. **Control Hub → Contact Center → Desktop Layouts** → open the layout assigned to the
   test team (create a copy of the Global Layout if the team uses the default).
2. Download the layout JSON.
3. Find `agent` → `area` → `advancedHeader` (an array). **Add** the object from
   `layout/advancedHeader-queue-scroll.json` to the array — keep the existing entries:

   ```json
   "advancedHeader": [
     "...existing entries stay here...",
     {
       "comp": "queue-scroll",
       "script": "https://YOUR-HOST.example.com/queue-scroll.js",
       "attributes": { "darkmode": "$STORE.app.darkMode" },
       "properties": {
         "orgId": "$STORE.agent.orgId",
         "agentId": "$STORE.agent.agentDbId",
         "teamId": "$STORE.agent.teamId",
         "token": "$STORE.auth.accessToken",
         "region": "us1",
         "channels": "",
         "showSummary": true,
         "pollInterval": 30,
         "warnContacts": 3,
         "alertWaitSeconds": 120
       }
     }
   ]
   ```

4. Change `script` to your hosted URL and `region` to your datacenter.
5. Validate the file (any JSON validator / `python -m json.tool layout.json`).
6. Upload it back to the layout, make sure the layout is assigned to the test team, save.

### Step 5 — Sign in as the agent

Sign out of the Agent Desktop, close the browser, sign in again and choose the test team.
The ticker appears in the header showing **"No contacts waiting"** (or live stats).

---

## Step-by-step testing

### 6.1 Optional: test standalone first (no layout change needed)

```bash
cp env.template .env.local
# fill VITE_AGENT_ID, VITE_TEAM_ID, VITE_ACCESS_TOKEN, VITE_REGION
npm run dev          # open http://localhost:5173/
```

Get a 12-hour token from developer.webex.com (sign in as an admin or the test agent).
Agent ID / team ID: Control Hub → Contact Center → Users / Teams (the ID in the URL or
details pane). Org ID is read from the token automatically.

### 6.2 Optional: test inside the real desktop before hosting

```bash
npm run demo         # serves http://localhost:4173/queue-scroll.js and rebuilds on change
```

Temporarily set `"script": "http://localhost:4173/queue-scroll.js"` in the layout. Works
only on the machine running `npm run demo`. Switch to the hosted URL afterwards.

### 6.3 Test checklist

Use a **second agent or no agent available** on the test queues so contacts stay
queued. (Put the test agent in an Idle state but keep the widget visible.)

| # | Test | Expected |
|---|---|---|
| 1 | Sign in, no contacts queued | "No contacts waiting" |
| 2 | Place a **voice** call to the entry point | Within one poll: `Waiting — Voice 1` and `VOICE <queue> Waiting: 1`, timer counting up |
| 3 | Start a **web chat** (Webex Connect live chat widget) | `Chat 1` added to summary and a `CHAT` item |
| 4 | Send a **WhatsApp / SMS / Facebook** message to the asset | `Messaging 1` item |
| 5 | Send a **Custom Messaging (BYOC)** message through your middleware | Item appears; console shows `channelType seen: "<value>"` — note the value |
| 6 | Queue 3+ contacts in one queue | That item turns **amber** |
| 7 | Leave one waiting > 2 minutes | That item turns **red** |
| 8 | Agent goes Available and accepts the contact | Item disappears at the next poll |
| 9 | Set `"channels": "chat,social"`, re-upload, re-login | Voice no longer shown |
| 10 | Toggle desktop dark mode | Widget colours switch |
| 11 | Leave the desktop open > 1 hour | Widget keeps updating (token refresh) |
| 12 | Sign in with a team that has no queues | "No queues assigned" |

### 6.4 Where to look while testing

Open browser DevTools (F12) on the Agent Desktop:

- **Console**, filter `queue-scroll` — channel types seen, queue lookup warnings, errors.
- **Network**, filter `search` — the GraphQL call every `pollInterval`; the response
  `data.task.tasks` lists queue, channelType and aggregations.
- **Network**, filter `contact-service-queue` / `incoming-references` — queue discovery
  (runs at sign-in and every 15 minutes).

---

## Troubleshooting

| Symptom | Cause / fix |
|---|---|
| Widget not visible | Wrong layout/team, JSON not under `agent.area.advancedHeader`, or `script` URL unreachable (check Network tab for the `.js` request). |
| "Queue stats: waiting for sign-in…" stays | A `$STORE` value is empty — check the four bindings are spelled exactly as above. |
| "Queue stats unavailable" + `401/403` in console | The agent's token isn't allowed to call the Search/Config API. Use a backend proxy with a service-app token (`apiBase`). |
| CORS error | Wrong `region`, or (for `apiBase`) your proxy isn't returning CORS headers. |
| "No queues assigned" but agent gets contacts | Queues are linked another way; check the three queue lookups in the Network tab and that `region` is correct. |
| Chat / messaging contacts missing | Agent's multimedia profile/queues don't include that channel, or the contact is still in the bot/flow (not yet queued), or `channels` filter excludes it. |
| Custom Messaging shows an odd label | Add its `channelType` value to `CHANNEL_LABELS` in `src/queue-scroll.ts`, rebuild, re-host. |

---

## Production notes

- **API load.** Each signed-in agent polls independently (1 Search query per
  `pollInterval`, plus queue discovery every 15 minutes). For hundreds of agents, run a
  small backend that polls once with a service-app token and serves cached results;
  point `apiBase` at it. This also avoids any permission limits on agent tokens.
- Keep `pollInterval` ≥ 30 s at scale (platform rate limits).
- Scroll animation is disabled when the OS requests reduced motion.

## Changes from the upstream playbook

- Multi-channel: groups by queue + `channelType`, labels each item, per-channel summary,
  client-side channel filter (so Custom Messaging is never filtered out by the API).
- Fixed the `forEach(async…)` race in queue discovery; waits for all `$STORE` values.
- Reads aggregations by name; guards undefined data, HTTP and GraphQL errors; retries.
- Pagination + de-duplication of queue IDs; reloads queues on team change.
- Configurable datacenter, poll interval, thresholds; dark mode; header-sized styling.
- Fixed build config (missing `src/` include target and `tsconfig.node.json`); Vite
  library mode always outputs `dist/queue-scroll.js`.

## License / disclaimer

Upstream source is MIT licensed. Provided as a starting point — test thoroughly before
production use.
