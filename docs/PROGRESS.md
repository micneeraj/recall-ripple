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
