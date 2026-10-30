# Use of AI in this project

We have used Claude (through Claude Code) as a tool during development. In short, it was used for:

- **Code review and requirements checks.** Reviewing our own code before pull requests, and checking the project against the functional and technical requirements.
- **Test setup.** Setting up Vitest and React Testing Library and writing the initial tests. We then removed the tests that did not add value and wrote new ones ourselves.
- **Understanding.** Explaining technologies that were new to some of the team members, such as Drizzle and GraphQL. Team members less experienced with React and TypeScript also found AI useful as a resource for asking questions about concepts while learning and working on the project.
- **Documentation.** Drafting parts of the documentation, such as the sustainability document and the project choices, which we then edited and checked against the code.

## How we keep humans in the loop

- **AI contributions are marked.** Where AI contributed directly to a piece of code, this is stated either in a comment in the code or in the commit message.
- **All AI-generated code is reviewed.** Every piece of AI-generated code has been reviewed by a team member, and in most cases rewritten or adjusted. We experienced that AI sometimes overdoes a task, so we simplify its suggestions to avoid over-engineering.
- **AI is a tool, not a replacement.** Our use of GitHub issues, pull requests and reviews of each other's work shows that there is always a human in the loop, and that AI supports our development work rather than replacing it.
