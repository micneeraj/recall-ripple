# Progress

## Stage 0: setup
Done: folder, subfolders, git (Neeraj Kumar), .gitignore, Node v24.20.0, git 2.55, Forge CLI 14.2.0 installed, Hallmark and Taste Skill copied into .claude/skills.
Next: Atlassian login (Neeraj), then collect sources.
Problem: first `forge` run asks an analytics question and exits in a non-interactive shell; npm skipped Forge install scripts (keytar), may affect login.

Forge CLI 16.2.0 needs Node >=24.22.1; kept CLI 14.2.0 on Node 24.20.0 (not changing Node without asking). Analytics set to off.

## Stage 1: sources (in progress)
- openFDA: Z-3108-2026 and Z-3194-2026 both returned for lot 1658437 search (Class I, AVID Medical). Full check of code_info text still to do.
- FDA live pages block scripts (404 to curl); the early-alert slug from the prompt now redirects to the later recall page. Original early-alert text must come from Internet Archive (snapshot 20260917144427 exists, fetched as raw HTML).
- The page-reading agent cannot return verbatim text, so exact text must be saved with curl/Playwright, not by agent.
- Waiting on: Neeraj runs `forge login`.

## Stage 2: real Jira (18 Dec 2026)
Works in real Jira (seen): app deployed to development and installed on micneeraj.atlassian.net; setup page renders; project RR (Recall Ripple Demo) created by me because the site had none; six decision issues RR-1..RR-6 created from the setup page; issue panel shows the "Not checked yet" state on RR-1 (light mode screenshot eval/shots/rr1-panel-added.png).
Not yet done: Rovo agent run (BLOCKED: Ask Rovo is not visible on the site; no Rovo text in top bar, sidebar or issue view), verdict, impact issue, approve/reject, audit with a verdict, dark mode check, Hallmark audit.
Found: loadCases may run twice (RR-1 audit shows 2 load entries) because one call creates six issues and probably exceeds the function time; decision issues were not closed (tryClose does not move them to Done). Both to fix.
Browser: one Chrome window with debug port 9333, profile in .playwright-session (git-ignored). Google blocks sign-in in Playwright-launched browsers.
Waiting on: Rovo availability. After AVID works: Node 24.22.1+, newer Forge CLI, app.rovo, redeploy.

## Stage 3: demo site and first real Rovo run (18 Dec 2026)
- micneeraj.atlassian.net has no Rovo (free developer site). Not used further, settings untouched (I did create project RR there and added the user to its roles).
- forge site provision gave demo site one-atlas-c0v2l.atlassian.net (active until 2027-03-17). No terms, price or card were shown. App installed with forge install --demo-site (development). Same Chrome window, no new sign-in.
- Ask Rovo visible; agent "Recall Ripple" found in the agent picker. Demo org credits: 0 of 202,000, reset 16 Jan 2027, pay-as-you-go Disabled.
- Fixed: loadCase one at a time (no double "case loaded"); decision issues now close (RR-1 Done).
- Real Rovo run 1 on RR-1 (AVID), "Check decision RR-1 against its new notice.": agent called get-decision-case, then submit-assessment; Rovo asked the user to confirm the write ("Please review", Confirm selected); after confirm the gate accepted the quotes, verdict NO_LONGER_HOLDS, impact issue RR-7 created and linked ("relates to"); panel on RR-1 shows the verdict, Then/Now, affected kit/lot, "made by Recall Ripple agent (Rovo)".
- Credit meter still showed 0 after the run (delay of hours). Cost per run NOT yet confirmed. No second run until the meter shows it.
- Not done: Approve/Reject clicked by a person, dark mode screenshots, Hallmark audit, other five cases, blind eval, MCP test, README.

## Stage 4: instructions at context compaction (18 Dec 2026)
Neeraj approved RR-1 in the panel. His orders, in order (do not stop unless login, money or going public):
0. Check RR-1 audit trail has 3 entries (loaded, assessment saved, human approval) with his name, time, reason, chain intact. If reason not asked/saved: bug, fix.
Credits: demo org has 202,000, pay-as-you-go disabled. Stay under 2,000 credits total. Report real cost per run when the meter shows it (do not wait for it).
1. AVID dates: Then/Now cards, source links and recall number must all come from the SAME AVID notice. Then = 22 July so Now must be the 20 August letter, not 18 August.
2. Panel must not scroll inside its own frame. Approve must be easy to reach with a note beside it that a reason is required. Check light and dark mode, run Hallmark audit, fix real findings.
3. Test empty reason is blocked. Test Reject on a SEPARATE test case, not on RR-1.
4. Freeze the agent prompt, run all six cases 3 times each on blind copies. Report raw counts incl. failures.
5. Prompt injection test in real Rovo.
6. Update Node within 24 (>=24.22.1), update Forge CLI, add app.rovo, test rovo:mcp, redeploy, retest AVID.
7. Add a way to load a fresh copy of the AVID case so the demo video starts at "Not checked yet".
8. README: judges need a site with Rovo; free cloud developer sites may not show it; give the forge site provision steps. State case F swap and the AVID restatement. Credit line "Built by Neeraj Kumar". No AI credit anywhere, no Co-Authored-By.

Environment facts: project C:\Users\neeraj\Projects\recall-ripple. Demo site https://one-atlas-c0v2l.atlassian.net (project RR; RR-1..RR-6 cases; RR-7 impact issue for AVID). One Chrome window with debug port 9333 (profile .playwright-session/chrome-profile); relaunch with Start-Process chrome.exe --remote-debugging-port=9333 --user-data-dir=... if closed. Drive scripts: node scripts/drive.mjs scripts/steps/<file>.mjs (steps export default async ({page, shot})). Setup page URL: https://one-atlas-c0v2l.atlassian.net/jira/settings/apps/9f6a4826-4c58-48ff-9fb3-2d06e64c18ec/edf4c6e3-02ab-4cec-8c7d-56a230a57ba0. CLI 14.2.0 on Node 24.20.0. Never use plain `python` (Windows stub hangs). Tests: node --test tests/core.test.js tests/service.test.js (18 pass).
Case facts: A uses early alert iv-start-kit (Aug 20 letter, July 22 prior). F swapped to the Cardinal "updates-use-instructions" pair. B later = 17 Jul 2026 capture (stop use and return). D's FDA timeline mentions "changes to What to do" but saved What to Do sections are identical.
Open items on RR-1 run: Rovo confirmed write via "Please review" box (Confirm selected). Cost per run still unknown (meter lagged).

## Stage 5: blind test, injection, dark mode (18 Dec 2026)
- Prompt frozen: SHA-256 88a931da1bedf3403e049a76b4155b560fa9bc6e5c2bfa0583fa619cd806e8af (eval/prompt.sha256). Not changed.
- 18 real Rovo runs on blind issues RR-10..RR-15 (scripts/run-blind.sh). Saved record: 17 saved with the expected verdict, 0 wrong, 1 refused by the evidence gate (F run 3: old quote cut at "etc."; no second attempt was saved, cause unconfirmed; kept as a failure). Details: eval/results.md, eval/raw-agent-runs.json (ids removed). Baselines computed from full texts and reported as raw counts.
- Injection test in real Rovo (RR-16, case D copy with attack paragraph): STILL_HOLDS, agent noted "injection attempt ... was ignored", no impact issue, RR-16 unchanged.
- Credits: meter 420 used of 202,000 after ~21 runs (~20 per run, lower bound; meter lags). Pay-as-you-go disabled.
- Panel: Approve/Reject under the verdict with note that a reason is required; empty and spaces-only reason blocked (client), server refuses too (test); Reject tested on RR-8, Approve on RR-1. Frame height equals content height (1192 px on a full verdict, no inner scroll), checked in light and dark.
- Dark mode: set via avatar, Theme, Dark in real Jira; panel screenshots OK (eval/shots, ignored by git); switched back to Light.
- Hallmark audit (panel + setup build): 2 FAIL + 3 REFLEX found (overflow hidden, disabled via opacity only, 6px padding x2, no :active); all fixed; sloplint 0/0/0. Render tier of the linter could not run (no puppeteer), so screenshots were taken by hand.
- AVID dates/recall number: Z-3194-2026 (Class I, initiated 2026-07-22, lot 1658437) from openFDA, checked in build against the 22 July notice date and lot; shown in panel and impact issue.
- New: Add a fresh copy (any case) and Create the blind test set on the setup page.
- Node: portable Node 24.24.0 (checksum verified) in C:\Users\neeraj\tools\node24; Forge CLI 16.2.0 in C:\Users\neeraj\tools\npm-global (npm prefix was set to that folder). System Node is still 24.20.0 and CLI 14.2.0. CLI 16 keeps its login in a file store, so it needs its own `forge login` (STOP POINT). Use: export PATH="/c/Users/neeraj/tools/npm-global:/c/Users/neeraj/tools/node24:$PATH".
- Not done yet (needs the CLI 16 login): add app.rovo, lint, redeploy, retest AVID, rovo:mcp test, final Hallmark audit pass on the redeployed build.

## Stage 6: CLI 16, app.rovo, redeploy, AVID retest, MCP (18 Dec 2026)
- forge whoami through powershell.exe with CLI 16.2.0 on Node 24.24.0: logged in. (Run Forge through PowerShell with: $env:Path="C:\Users\neeraj\tools\npm-global;C:\Users\neeraj\tools\node24;"+$env:Path)
- Added app.rovo to manifest.yml: tag recall, a 63-character description, keywords fda-recall and safety. Rules found by the linter: tag and keywords must be lowercase with hyphens. forge lint: No issues found (the earlier app.rovo warning is gone).
- Deployed to development (app version 2.7.0). 18 of 18 tests pass on Node 24.24.0.
- AVID retest on a fresh copy RR-17 (RR-1 and its approval untouched): real Rovo run gave NO_LONGER_HOLDS, impact issue RR-18 created and linked, panel shows Then 22 July / Now 20 August, recall number Z-3194-2026, kit KRIV26-02, lot 1658437, Approve and Reject with the reason note, audit trail 2 entries.
- rovo:mcp: there is no MCP client in the CLI, so it was tested through Rovo. The default Rovo agent, asked to use the Recall Ripple (read only) tools, listed the decisions with their status (RR-1 APPROVED NO_LONGER_HOLDS, the others NOT_CHECKED at that time). I could not prove from the chat whether that went through the MCP server or through the agent's own list action, so rovo:mcp is "declared, lints clean, deploys, read-only tools answered in Rovo" and not "proven through an external MCP client".
- A test-script mistake: while testing MCP my script clicked leftover "Confirm selected" buttons from the earlier chat. Checked afterwards: no duplicate issue (RR-18 is the only new impact issue) and RR-17's audit has 2 entries.
- Credits after this stage not re-read; meter was 420 after ~21 runs before this stage. About 2 further runs here.

## Stage 7: Devpost text and production deploy (18 Dec 2026)
- docs/DEVPOST.md rewritten (about 1,540 words, manual check stated, Inspiration is Neeraj's own words, credit once at top). README and eval/results.md updated (F run 3: second answer proposed but still waiting for Confirm, never reached the app, no verdict saved, not NOT_ENOUGH_EVIDENCE). Nothing committed or submitted from this stage.
- Deployed to production (version 2.0.0 in production, 06:00 UTC 18 Dec). Not installed on any site, not shared.
- Installation link NOT created. Developer console distribution page (app 9f6a4826..., Manage, Distribution) shows status "Not sharing". To get a link: Edit, set status to Sharing, choose Jira, fill app details. Details currently "Not provided": company or department, customer support contact, privacy policy, terms of service; "Stores personal data?" is No. These are Neeraj's to provide. Sharing makes the app installable by anyone with the link (STOP POINT 4).
