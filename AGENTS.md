# AGENTS.md — colecalfee.com

Instructions for every agent here, Codex and Claude Code alike; `CLAUDE.md` points to this file. The site itself is documented in [README.md](README.md): read it before changing anything, especially **Permanent requirements**, **Deploy** and **Tests**.

## Common ground (register AGENTS.md §16)

GitHub is the shared record. Nothing that matters may live only in a chat, a session or a local folder.

- **Canonical state** is the Studio Register, the private repository `colemanvii/studio-register`: ART-001 (this site) and ART-002 (Prints) in `REGISTER.md`, with open items in `DECISIONS.md`. If you cannot read it, say so and work from this file and the open pull requests.
- **Before you start:** `git fetch --prune origin`; read the open pull requests and the branch you build from; check the record's *Current assignment*.
- **Branches:** one task, one branch, one worktree: `codex/<task>` or `claude/<task>` (`git worktree add ../personal-<task> -b codex/<task> origin/main`). Never commit to another agent's branch.
- **Before you stop:** push, and write the handoff in the pull request description: done, not done, the preview address, open questions by D-number.

## Safeguards

- **`main` is production.** Cloudflare Pages deploys it to colecalfee.com. Merging needs Cole's approval.
- Every branch gets a preview at `<branch>.personal-7jh.pages.dev`; name it in your handoff.
- Change `src/`, run `npm run build`, and commit `src/` and `site/` together. Never edit `site/` by hand.
- `npm test` must pass. The home page's single stationary viewport is a permanent requirement.
- Prints: record only verified facts, and never change an edition's size or history (README, **Prints**).
