# Use of AI in this project <!-- omit from toc -->

- [Overview](#overview)
- [How we keep humans in the loop](#how-we-keep-humans-in-the-loop)
- [Shared context for AI agents](#shared-context-for-ai-agents)
- [Learning and AI](#learning-and-ai)
- [Code quality](#code-quality)
- [LLM restrictions](#llm-restrictions)
- [Examples of rejecting AI advice](#examples-of-rejecting-ai-advice)

## Overview

We have used Claude (through Claude Code) as a tool during development. In short, it was used for:

- **Code review and requirements checks.** Reviewing our own code before pull requests, and checking the project against the functional and technical requirements.
- **Test setup.** Setting up Vitest and React Testing Library and writing the initial tests. We then removed the tests that did not add value and wrote new ones ourselves.
- **Understanding.** Explaining technologies that were new to some of the team members, such as Drizzle and GraphQL. Team members less experienced with React and TypeScript also found AI useful as a resource for asking questions about concepts while learning and working on the project.
- **Documentation.** Drafting parts of the documentation, such as the sustainability document and the project choices, which we then edited and checked against the code.
- **Implementing features.** In the final deliverable, Claude implemented some issues from start to finish, such as the relevant filter options (#158), under the direction of a team member who reviewed, tested and committed the result.

## How we keep humans in the loop

- **AI contributions are marked.** Where AI contributed directly to a piece of code, this is stated either in a comment in the code or in the pull request.
- **All AI-generated code is reviewed.** Every piece of AI-generated code has been reviewed by a team member, and in most cases rewritten or adjusted. We experienced that AI sometimes overdoes a task, so we simplify its suggestions to avoid over-engineering.
- **AI is a tool, not a replacement.** Our use of GitHub issues, pull requests and reviews of each other's work shows that there is always a human in the loop, and that AI supports our development work rather than replacing it.

## Shared context for AI agents

- **[AGENTS.md](../AGENTS.md)**: the instructions every AI agent gets. It is short on purpose. It contains the rules from this document, a short overview of the project, a definition of done, and a table that says which documentation to read before which kind of change. It points to [CONTRIBUTING.md](../CONTRIBUTING.md), the READMEs and the files in `docs/` instead of repeating them, so each rule is written in one place.
- **[CLAUDE.md](../CLAUDE.md)**: Claude Code reads this file and not `AGENTS.md`, so it imports `AGENTS.md` and `CONTRIBUTING.md`, which loads both in every session, and adds the few things that only apply to Claude Code. Other tools, such as Cursor and Codex, read `AGENTS.md` directly.
- **[.claude/settings.json](../.claude/settings.json)**: turns the restrictions described [below](#llms-are-unpredictable---and-their-access-is-restricted-based-on-that) into configuration that is the same for all of us. Claude Code is denied reading `.env` files, running git commands that write, and using `ssh`. It has to ask before commands that delete or change the local database, and may run lint, typecheck, tests and build without asking.
- **Skills** in [.claude/skills](../.claude/skills/): written-down procedures for work we do again and again, which the agent loads when they are needed:
  - `pre-pr-check` runs the pull request checklist from CONTRIBUTING.md and reports what passed and what was not verified.
  - `docs-check` compares a change with our documentation in both directions: that the code follows the documentation, and that the documentation still describes the code.
- **A reminder to run the E2E tests.** The Playwright tests are the only checks that do not run in CI, so a failure there is not caught by a pull request (see #167). `AGENTS.md` and the `pre-pr-check` skill therefore tell the agent to remind us to run `pnpm e2e` before every commit and pull request.

The instructions are context, not a guarantee. An agent can still miss a rule, and the deny rules match the command the agent writes, so they are a guard against mistakes and not a security boundary. This is why the automatic checks, the human review and the restrictions below still apply to everything an agent produces.

Some team members may have used external skills in addition to the ones we have in common here. Examples include [Ponytail](https://github.com/dietrichgebert/ponytail), which aims to guide the AI agent to only change as little code as possible to make efficient edits, and [Superpowers](https://github.com/obra/superpowers), which is a set of multiple skills that can be used in order to plan, execute and review a coding task.

## Learning and AI

There is a strong correlation between using AI and how much you learn and remember. There are multiple studies regarding this, with many reporting somewhat negative results when students (and people in general) are overly reliant on AI.

For example, [Walker, et al. (2026)](https://scale.stanford.edu/ai/evidence-base-review/evidence-base-ai-k12-november-review) reviewed the AI usage in K-12 education and reported that _"AI appears more likely to support learning when students use it to understand new material than when they use it to produce work for them, although neither type of use consistently improves learning."_

[Liu, et al. (2026)](https://arxiv.org/pdf/2604.04721) find that _"Across a variety of tasks, including mathematical reasoning and reading comprehension, we find that although AI assistance improves performance in the short-term, people perform significantly worse without AI and are more likely to give up."_

These studies make it clear that if AI shall be helpful for learning, it must be used correctly. Otherwise, it is likely to cause more harm than good.

Our team members have wildly different levels of expertise in web development, and this is something we understand and accept. Those team members who haven't done much web development before this project avoided AI either completely or a lot of the time. There is a lot of learning in performing the research needed, reading documentation, searching for questions on Google and other search engines, and experimenting with solutions that may not work ideally.

Furthermore, if used correctly, AI can be used to help explain concepts when you're truly stuck - however, there is a balance between using AI as a tutor, and as a fast solution. This is difficult to do in practice, so AI should be used very carefully by members who would like to learn as much as possible.

No matter whether the code was written manually or using help from LLMs, all issues and pull requests must have a proper description, as required by our [CONTRIBUTING.md](../CONTRIBUTING.md) file. This forces all group members to explain their thought process, reasoning for their code, and makes it obvious if someone does not understand the code at all. Fortunately, we have not had such issues in our group, and practically all pull requests have had coherent descriptions which are easy to understand.

## Code quality

All code that LLMs (and humans) write should be checked by ESLint, Prettier and our Vitest tests and E2E tests before pushing to git.
Furthermore, we have checks in CI (GitHub Actions) which run all of these, excluding the E2E tests (see the [project choices and reasoning documentation](./choices-and-reasoning.md) for further details).
These checks confirm whether the code passes these strict requirements, and if it does not, it will not get merged. It's that simple.

Some things cannot be checked automatically, such as some of the practices described in our [CONTRIBUTING.md](../CONTRIBUTING.md) file, so after the automatic checks, we still perform human review on all pull requests. In order for a pull request to be merged, all conversations must be resolved, and it needs at least one explicit approving review.

## LLM restrictions

The LLMs used by our group do not have access to run any write operations using git. This means no automatic committing, pushing or otherwise adding code that has not been quality checked.
Furthermore, the LLMs only have access to the fewest tools they need to get the job done. That means reading and editing only the files they need, and performing only the terminal commands that are needed.
This is important to avoid situations where LLMs do something very stupid, such as modifying git history, deleting important files or otherwise attempting to "escape the box".
Using configuration files, Claude or other LLMs also do not have access to read `.env` or other files containing secrets which shall not be shared. For Claude Code, these restrictions are in the shared [.claude/settings.json](../.claude/settings.json).

Last, but definitively not least:

> [!IMPORTANT]
> **No LLM shall ever have any access to our infrastructure, including our VM, deployed application, database or other systems** where real damage could be done by being careless.
> Automated deployment scripts, such as by using CI/CD via GitHub Actions, can be considered. However, no unpredictable and non-deterministic process may be used in a production environment.

## Examples of rejecting AI advice

While LLMs often have good ideas, they may not always fit what we're trying to achieve in the project, or they may not follow our code style or guidelines.

Some examples include:

- Claude suggested using an undocumented Goodreads API to load image covers of different sizes for books.
  While this may be a good idea on paper, this API can change at any time, which would mean we have to rewrite our own code, or it could lead to unintended side effects.
  This idea was rejected, and the decision is documented in our [sustainability documentation](./sustainability.md).
- LLMs sometimes weren't following our code style and guidelines. In order to document how we should write code and what checks need to run before one can commit new code to the project, we have added the [CONTRIBUTING.md](../CONTRIBUTING.md) file.
  This file is mainly intended for human readers, and [AGENTS.md](../AGENTS.md) tells AI agents to read it before writing code.
- An LLM attempted to use the `DROP TABLE books` SQL command when testing for SQL injection in our app.
  This did not lead to any data loss, because the app wasn't vulnerable and the only database it had access to was the local development database, which does not contain any important data.
  However, this prompted us to write extra guidelines regarding how the app is security-tested to avoid running potentially dangerous commands. These rules are now part of [AGENTS.md](../AGENTS.md), so every team member's agent gets them.
