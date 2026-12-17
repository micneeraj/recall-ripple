# Recall Ripple (Forge app, Codegeist 2026)

Full spec: docs/BUILD_PROMPT.md. Progress: docs/PROGRESS.md. Work only in this folder. Windows PC.

Rules
- Owner Neeraj Kumar, not a coder: do everything yourself. Ask only at the STOP POINTS (forge login, no site/Rovo, Playwright sign-in, anything public).
- Never ask for or store tokens. Keep .claude/, sessions and .env out of git and out of the Forge bundle.
- Commits: author Neeraj Kumar only. No Co-Authored-By, no AI credit anywhere.
- Never "decision memory". We check whether new OUTSIDE EVIDENCE broke an old decision.
- No @forge/llm, no paid services, fewest scopes. Rovo agent reasons; code does matching, quote checks, Jira writes, audit.
- Evidence gate: verbatim quotes only; products/lots come from code match. Approve/Reject are panel buttons only.
- Never type quotes into data files from memory; use saved FDA sources. Report raw counts, never percentages.
- UI: Atlassian tokens, Hallmark only (DESIGN.md), no Taste Skill.
- Do not call anything working unless seen working. Same failure 3 times: stop and explain.
