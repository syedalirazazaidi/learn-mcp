# Step 00 — Readiness Check Notes

## Tool versions

| Tool | Version |
|---|---|
| Node.js | `v24.24.0` |
| npm | `11.6.2` |
| Git | `2.52.0.windows.1` |
| Wrangler | `4.173.0` |

## Readiness checks

| Check | Passed? | What I read |
|---|---|---|
| 1. Git and GitHub | Passed. Forked, cloned, committed, tagged step-00-done and pushed with GitHub Desktop. Quiz (5/5) was taken with ChatGPT. | None, passed the test. |
| 2. Terminal | Passed (6/6); tool versions and PowerShell environment-variable behavior checked. | Completed the assigned Step 00 reading sections. |
| 3. Reading TypeScript | Passed (6/6 after a retest). | Completed the assigned Step 00 reading sections. |
| 4. HTTP and JSON | Passed (6/6); GitHub API request returned HTTP 200 and JSON content type. | Completed the assigned Step 00 reading sections. |
| 5. SQL basics | Passed (6/6). | Completed the assigned Step 00 reading sections. |
| 6. Keeping secrets safe | Quiz passed (6/6); root `.gitignore` checked and includes `.dev.vars`, `.dev.vars.*`, `.env`, and `.env.*` ignore rules while allowing example files. | Completed the assigned Step 00 reading sections. |
| 7. Working with Claude in a Claude Project | Not tested. Claude Code needs a paid plan. I plan to use the free OpenCode agent instead. | None. |

## Other setup verification

- Forked and cloned the `learn-mcp` repository.
- Verified `origin` points to my GitHub fork: `https://github.com/syedalirazazaidi/learn-mcp.git`.
- Confirmed the new PowerShell terminal does not retain a session-only environment variable from the previous terminal.
- Reviewed the root `.gitignore` and confirmed local secret files are ignored.
- Committed, tagged `step-00-done` and pushed to my fork using GitHub Desktop.

## Step 00 reflections

1. Most of Step 00 was review for me, because I already knew Git, the terminal, HTTP and SQL. The new part for me was how this course works: one NOTES.md per step, tags like step-00-done, and pushing with GitHub Desktop.
2. I did not find Step 00 hard. The only problem was that I had Node.js v25, so I installed Node 24 LTS (v24.24.0) as the course needs.
3. Next I will learn Cloudflare Workers and how to build and deploy a remote MCP server in Step 01.