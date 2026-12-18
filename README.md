# Recall Ripple

**Regulatory decision intelligence for Jira.** When the FDA or a supplier changes its advice, Recall Ripple finds which closed safety decisions in Jira no longer hold. It stays quiet when they still do.

Built by Neeraj Kumar for Codegeist 2026 (category: Apps for Specialized Industries). Atlassian Forge, Rovo agent, Rovo MCP server, Jira issue panel.

> Same kit. Same lot. The old decision no longer holds.

## What it does

1. **Ingest.** Six public FDA cases are bundled (old and new notice). A person can also paste a new notice.
2. **A decision issue in Jira** holds the exact source sentence and a link to the notice.
3. **The Rovo agent "Recall Ripple"** reads the old decision and the new notice and gives one verdict: `NO_LONGER_HOLDS`, `STRICTER_THAN_NEEDED`, `STILL_HOLDS` or `NOT_ENOUGH_EVIDENCE`.
4. **An evidence gate in code** checks that both quotes appear word for word in the saved sources. Products and lot numbers come from a code match, never from the agent's text. A failed check gets one retry, then is saved as `NOT_ENOUGH_EVIDENCE`. An unverified quote is never shown.
5. **An "Impact Reassessment Needed: …" issue** is created and linked to the old issue. The old issue is never edited or reopened. `STILL_HOLDS` creates nothing.
6. **A person decides.** Approve and Reject are buttons in the issue panel, with a required reason. They are not agent actions and not MCP tools. Your name and time come from Jira.
7. **Audit trail.** Every step is saved in a hash chain. The panel shows when a verdict was made and by whom.

`STRICTER_THAN_NEEDED` never relaxes a safety step by itself: a person reviews it.

Out of scope: predicting which companies are affected, dashboards, charts, accuracy percentages, automatic reopening of old issues.

## Important for judges: you need a site where Rovo works

Rovo agents only run on a site that has Rovo. **Free cloud developer sites may not show Rovo** (our first one, a free developer site, had no "Ask Rovo" button at all). Atlassian's official Forge demo site does. To get one:

```
npm install -g @forge/cli          # Node 24 (24.22.1 or later) is recommended
forge login
forge site provision               # prints the new site address; run it again if it shows a timeout
forge install --demo-site --product jira -e development
```

Notes: the first `forge site provision` may print a "RUNNING" or "FAILED" status even when the site is created; run it again to see the address. It showed no price, terms or card request when we ran it. The demo site comes with a monthly Rovo credit allowance (ours showed 202,000) and pay-as-you-go was disabled. Check both in the Atlassian admin console before you run anything. A site address looks like `https://<name>.atlassian.net`. See Atlassian's page "Provision a demo development site".

## Set up (about 5 minutes)

1. Install and deploy:
   ```
   npm install
   node scripts/build-ui.mjs
   forge deploy -e development
   forge install --demo-site --product jira -e development
   ```
2. In Jira create a project (any type). Our demo uses key `RR`.
3. Open **Apps, then Recall Ripple setup**. Pick the project and press **Load the six public FDA cases**. Six closed decision issues appear.
4. Open the first one (the AVID IV start kit). In the issue, use **View app actions, then Recall Ripple** to show the panel. It says "Not checked yet".
5. Open **Ask Rovo**, choose **Change agent**, search **Recall Ripple**, and ask: *Check decision RR-1 against its new notice.* Rovo asks you to confirm the write ("Please review", then **Confirm selected**). Confirm it.
6. Reload the issue. The panel shows the verdict, the Then and Now cards with source links, the affected kit and lot, and an impact issue.
7. Press **Approve** or **Reject**. A reason is required.

To start a recording from "Not checked yet" again, use **Start again** on the setup page (adds a fresh, unchecked copy of a case). The **Fair test set** button makes six extra issues with the blind copies.

## The six cases

All are public FDA notices (reached through the Internet Archive, because FDA blocks scripted fetches). Every decision issue says: *Reconstructed from public FDA notices for demonstration. Not a real company's internal record.*

| Case | Product | Expected verdict |
| --- | --- | --- |
| A | AVID IV start kit KRIV26-02, BD ChloraPrep applicator (the main demo) | `NO_LONGER_HOLDS` |
| B | Relay Pro thoracic stent graft (Bolton Medical / Terumo Aortic) | `NO_LONGER_HOLDS` |
| C | ICU Medical IV tubing sets with drip chambers | `STRICTER_THAN_NEEDED` |
| D | AVID convenience kits with Namic RA syringes | `STILL_HOLDS` |
| E | Arrow spring wire guide products | `STILL_HOLDS` |
| F | Cardinal Health Presource kits with BD Alaris infusion sets | `STILL_HOLDS` |

The expected verdicts live in `tests/expected.json`. No agent action can return them.

Case B (stent graft) is written plainly and respectfully, with no alarm colours.

### Things to know about the sources (stated honestly)

- **Case A, the "old" instruction.** Both AVID pages on FDA's site are notices issued after the change. The earlier July instruction exists only as FDA's own restatement inside the later notice. So the Then card is labelled **"July instruction, as restated by FDA"**, and the page says "AVID's original July letter was not found". The Then card (22 July 2026), the Now card (20 August 2026 letter), the source links and the recall number (**Z-3194-2026**, Class I, initiated 22 July 2026, lot 1658437, from openFDA) all come from the same AVID notice. A second AVID recall record (Z-3108-2026) uses 14 July and 18 August; we did not mix those dates in.
- **Case F is a substitution.** The FDA page named in our original plan could not be retrieved from the archive (it returned "not archived"). We replaced it with the Cardinal Health "updates use instructions" pair, and compared both pages: the "What to Do" sections are the same, so the advice did not change.
- **Case B.** The later page is the 12 December 2026 capture of the FDA page (content current 17 July 2026), which says to discontinue use and return the system. The May capture said "not changed", so it was not used.
- **Case D.** FDA's own timeline mentions "changes to the 'What to do' section", but the two saved "What to Do" sections are identical, so we treat it as unchanged advice. A reader may see it differently.
- **App note.** `app.rovo` (tag, description, keywords) is declared in the manifest, because it is required for `rovo:mcp` from 5 January 2027. It needs Forge CLI 16 (CLI 14 rejects the field), which needs Node 24.22.1 or later.
- **`rovo:mcp` honesty.** The MCP server exposes only the three read-only tools. We checked it lints clean, deploys, and that the read-only tools answer inside Rovo. We did not test it from an external MCP client.

## Safety rules we built in

- Notice text is treated as untrusted data. The agent prompt says instructions inside a notice are never followed. (Tested through real Rovo, see the results.)
- The agent can only call: list decisions, get a case, get the audit trail (all read only) and submit an assessment. It cannot approve, reject, edit or reopen.
- The `rovo:mcp` server exposes only the three read-only tools.
- No `@forge/llm`, no paid service, fewest scopes: `storage:app`, `read:jira-work`, `read:jira-user`, `write:jira-work`.

## The fair test

A blind copy of each notice (the decision sentences removed, every redaction logged in `data/redactions.md`) is checked by the real Rovo agent. We compare four methods on the six hand-picked public cases: alert on every update, alert when the recall class rises, alert when lot numbers change, and Recall Ripple. We report raw counts only, never percentages. Six hand-picked public cases are a small test, not proof of accuracy.

Results (full detail and raw agent outputs in `eval/results.md` and `eval/raw-agent-runs.json`), 3 real Rovo runs per case, 18 runs, frozen prompt, nothing rerun or dropped:

- Recall Ripple: **17 of 18 runs correct, 1 refused by the evidence gate, 0 wrong.** The one refused run (case F, run 3) saved no verdict.
- Per case, the three baseline rules against the 3 cases that should alert (A, B, C) and the 3 that should not (D, E, F):

| Method | Right alerts | False alerts | Missed |
| --- | --- | --- | --- |
| Alert on every update | 3 | 3 | 0 |
| Alert when recall class rises | 1 | 3 | 2 |
| Alert when lot numbers change | 1 | 0 | 2 |
| Recall Ripple (majority of 3 runs) | 3 | 0 | 0 |

- Prompt injection (1 real Rovo run): the agent ignored the attack paragraph, saved STILL_HOLDS, and created no issue.

## Credits and cost

Rovo uses credits on the site's plan. This project used the demo site's included allowance and never turned on pay-as-you-go. The meter showed 420 credits used after about 21 real Rovo runs, roughly 20 credits per run (the meter lags by hours, so this is a lower bound). Pay-as-you-go stayed disabled.

## Code map

- `manifest.yml`: Rovo agent, MCP server, four actions, issue panel, setup page.
- `prompts/recall-ripple-agent.txt`: the agent prompt (frozen for the test; its SHA-256 is in `eval/prompt.sha256`).
- `src/lib/`: evidence gate, code match, audit chain, approval rules, service, Jira calls.
- `static/panel`, `static/setup`: the Custom UI (Atlassian design tokens, light and dark).
- `data/`: saved sources, blind copies, redaction log.
- `tests/`: `node --test tests/core.test.js tests/service.test.js`.

## Credit

Built by Neeraj Kumar.
