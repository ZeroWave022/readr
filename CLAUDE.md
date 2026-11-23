@AGENTS.md
@CONTRIBUTING.md

## Claude Code

Claude Code reads this file, not `AGENTS.md`, so the lines above import our shared instructions for agents and our contribution guidelines. That way the rules are loaded in every session without being written twice. Put instructions that apply to every agent in `AGENTS.md`, rules for everyone in `CONTRIBUTING.md`, and only Claude Code specifics here.

- **Permissions.** [.claude/settings.json](./.claude/settings.json) denies reading `.env` files, git write operations and `ssh`, and asks before the commands that delete or change the local database. Do not try to work around a denied command. Ask the team member to run it instead.
- **Skills.** Our shared skills are in [.claude/skills](./.claude/skills/):
  - `/pre-pr-check`: run the pull request checklist from CONTRIBUTING.md and report the result.
  - `/docs-check`: check the current changes against our documentation, in both directions.
- **Personal preferences** go in `CLAUDE.local.md` or `.claude/settings.local.json`, which are not committed.
