# Six Hours Unsupervised: Eval Loops for Long-Running Coding Agents

*When you stop sitting next to the agent, something else has to tell it whether the work is done — and whether it just broke something that worked yesterday. What I've learned building agentic projects about evals, test subsets, stop criteria and QA agents.*

![Banner](banner.jpg)

## When you leave the loop, who checks the work?

[Vibe-coding](../vibe-coding/vibe-coding.md) has a built-in quality gate: you. You prompt, you look at the result, you notice it's wrong, you prompt again. The human *is* the eval loop — slow, inconsistent, but always present.

Agentic software development removes that gate on purpose. Large projects implemented by agents live on **long-running agents**: work packages that run for hours, touch dozens of files, and only come back to you when they're finished. That's where the productivity comes from. It's also where the risk comes from. Over six unsupervised hours, an agent can introduce regressions, produce code that passes its own checks but misses the spec, or quietly make the codebase worse in ways no single diff reveals.

The way through is not to watch more closely. It's to **write down what a good result looks like, in a form a machine can check** — and then build the loops, the test strategy, the stop criteria and the independent reviewers around it. Together, that's the *harness*: the instructions, skills, workflows, tools and evals around the model. Everyone has access to the same models. The harness is what you build yourself.

This post is what I've learned building agentic projects that way. Where the big vendors have published the same lesson, I've added it as a reference.

---

## 1. "Done" is a ladder of evals

The first thing to accept: "done" is not one check. It's a ladder, from cheap and deterministic to expensive and judgment-based.

!["Done" is a ladder of evals: scripted evals, AI judge, browser walk](eval-ladder.jpg)

**Rung 1 — Scripted, technical evals.** The trivial one first: *the test suite runs green.* Then performance metrics like database and web response times. These belong in the eval loop too, so inefficient code doesn't make it to the customer just because it's functionally correct. Everything on this rung can be executed by a script and returns a number or a pass/fail.

**Rung 2 — AI judges.** Some things a script can't decide: Does the implementation meet the specification? Does it serve the project's goals? Here an LLM judge evaluates the result against **acceptance criteria**. The criteria have to exist *before* the work starts — if the agent writes its own acceptance criteria after the fact, it's grading itself against its own homework.

**Rung 3 — The browser walk.** In my experience, the best judge for UX is a browser driven over MCP — [Playwright MCP](https://github.com/microsoft/playwright-mcp) or [Chrome DevTools MCP](https://github.com/ChromeDevTools/chrome-devtools-mcp). The agent walks through the application like a user and checks it against rules that were defined beforehand. In my projects those rules live in a **UX manifesto** that's handed to the browser walk. No manifesto, no judgment — just an agent clicking around and saying "looks fine".

The vendors agree on the direction. Anthropic found that prompting end-to-end browser testing "as a human user would" let Claude find bugs that weren't obvious from the code alone ([Anthropic, Nov 2025](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents)). OpenAI goes further: a per-worktree bootable app, the Chrome DevTools Protocol wired into the agent runtime, and an observability stack the agent can query, so targets like "service startup completes in under 800ms" become checkable ([OpenAI, Feb 2026](https://openai.com/index/harness-engineering/)).

## 2. Read red tests correctly

A failing test is not just "something is broken". *Where* it fails tells you what kind of problem you have — and an agent can be taught to read that:

![Read red tests correctly: touched code vs. untouched code](red-tests.jpg)

| Red test in… | Means | Agent should… |
|---|---|---|
| **Code the agent touched** | The test is wrong, the test hasn't been updated yet, or the implementation has a bug | Decide which of the three — and justify it |
| **Code the agent did *not* touch** | **Regression.** The new code broke something that worked before | Treat as a hard stop: fix the regression, not the test |

This distinction matters most in the second row. An agent that "fixes" a regression by editing the old test has turned a red light green by removing the light. Anthropic's long-running harness is blunt about this in its prompts: *"It is unacceptable to remove or edit tests because this could lead to missing or buggy functionality."* ([Anthropic](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents))

Make the feedback actionable, too. OpenAI writes custom linter error messages so that they "inject remediation instructions into agent context" ([OpenAI](https://openai.com/index/harness-engineering/)); Anthropic's skill guidance says the same about validation scripts — verbose, specific errors, then *run validator → fix → repeat* ([Anthropic docs](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices)). An error message is a prompt. Write it like one.

## 3. Focused tests during the run, the full suite after

Agentically written projects end up with *very* high test coverage. That's good — and it creates a problem: you can't run the full suite after every implementation step. The loop would spend more time testing than building.

So the agent runs **focused test subsets** while it works, and the full suite runs at the end of a full agentic run — say, after six hours. For that to work, the test setup has to be *addressable*:

![Focused test subsets during the six-hour run, the full suite at the end](test-cadence.jpg)

- **Tags** classify tests (unit, integration, e2e, slow, a domain area) so the harness can select by tag.
- **Test suites with their own `AGENTS.md`** tell the agent *when* that suite is the right one to run. The instruction file next to the tests becomes the routing table.
- **Dependency-aware selection** like [`nx affected`](https://nx.dev/ci/features/affected) in a monorepo is the most elegant option if your tooling offers it: the build graph, not the agent, decides which projects are touched.

The last point is subtle and important. The more the *harness* decides which tests are relevant, the less room the agent has to pick only the tests that happen to pass. The full run at the end is the safety net for everything the subsets missed.

## 4. Every loop needs a way to end

"Loop until all tests are green" has a natural end. Most eval loops don't.

Take a loop that optimizes database latency. At some point it **saturates**: each round buys less, and an ambitious target turns the loop into an endless iteration. You need an explicit stop criterion, and the one I use is simple: **no meaningful improvement in N rounds.**

![Every loop needs a way to end: optimization loop, stop rule, human checkpoint](stop-loop.jpg)

But a stop criterion only answers *when* to stop, not *whether the last rounds were worth it*. The quieter danger is **technology overkill**. An elaborate caching layer in the SPA might shave off a few more milliseconds — and make the code dramatically more complicated. Measure and effect have to stay in proportion, and an agent optimizing a number has no feel for that proportion.

So when the loop saturates, I put a human back in, with a well-shaped question:

> *Name five measures for further improvement and estimate the implementation effort for each.*

That turns "keep going?" into a decision I can make in two minutes. The agent does the analysis; I decide what complexity the project can afford.

## 5. The QA agent is not the implementation agent

An agent that wrote the code will mostly tell you the code is fine. Anthropic puts it plainly: *"agents reliably skew positive when grading their own work"* — and tuning a standalone evaluator to be skeptical turned out to be far more tractable than making a generator self-critical ([Anthropic, Mar 2026](https://www.anthropic.com/engineering/harness-design-long-running-apps)).

![Builder and tester are different agents](qa-agent.jpg)

For my projects, I build **dedicated test and QA agents** with the project's quality requirements as their evaluation criteria. My favourite trick there: **reference standards instead of spelling them out.** A line from one of my QA agents:

> *Further goals are the five SOLID principles, KISS and DRY (DRY not only within the work package but across the whole project).*

That's one line. I don't explain the Single Responsibility Principle or what "Don't Repeat Yourself" means — the model already knows these methods in depth. A short instruction with a large effect. The parenthetical does real work, too: an implementation agent focused on its work package will happily duplicate a helper that already exists three directories away. The QA agent is the one that looks across the whole project.

The same goes for whatever else the project demands: coding standards, documentation standards, security baselines. All of it belongs in the QA agent, not scattered across implementation prompts.

Two refinements from the research worth adopting:

- **Give the reviewer the whole repo and the ability to run code**, not just the diff. OpenAI found diff-only review misses codebase context and produces more false alarms, and that for usability *"precision is more important than recall"* — a reviewer that cries wolf gets ignored ([OpenAI, Dec 2025](https://openai.com/safety-alignment/scaling-code-verification/)).
- **Calibrate the judge against your own judgment.** Anthropic's loop: read the evaluator's logs, find where its verdict diverged from yours, fix the QA prompt, repeat — several rounds before it grades reasonably ([Anthropic](https://www.anthropic.com/engineering/harness-design-long-running-apps)).

## 6. Short instruction files, long skills — no contradiction

The common advice is to keep `AGENTS.md` and `CLAUDE.md` short. OpenAI's team says theirs is about 100 lines and works as a *table of contents* — a big one "crowds out the task" and "rots instantly" ([OpenAI](https://openai.com/index/harness-engineering/)). Yet I once wrote about [a 600-line prompt that replaced JIRA](../how-i-replaced-jira-with-claude-code/how-i-replaced-jira-with-claude-code.md). Contradiction?

No — the difference is **how the text gets loaded**:

| | Instruction files (`AGENTS.md`, `CLAUDE.md`) | Skills, workflows, commands |
|---|---|---|
| **Loaded** | *Implicitly*, whenever the harness enters the directory | *Explicitly*, when invoked for a task |
| **Cost** | Paid on every task that touches the directory, relevant or not | Paid only when the task needs it |
| **Length** | Short. A map, not a manual | As long as the task genuinely requires |

Implicitly loaded text competes with the actual task for attention every single time. An explicitly invoked skill *is* the task. Keep the first short and let the second be as detailed as it needs to be.

How should the short files grow? Only from failures. OpenAI's guidance: add rules *"only after you notice repeated mistakes"*, and when Codex makes the same mistake twice, ask it for a retrospective and update `AGENTS.md` ([OpenAI](https://developers.openai.com/codex/learn/best-practices)). Anthropic says the highest-signal part of any skill is its **Gotchas** section, built up from real failure points ([Anthropic, Jun 2026](https://claude.com/blog/lessons-from-building-claude-code-how-we-use-skills)).

## 7. Learn from failures — generalize, don't memorize

My own clearest harness failure: a **security agent** whose job was to harden a project before a penetration test. The pentest still had findings — ones the agent should have caught.

The tempting fix is to paste the pentester's findings into the security agent. Don't. If you formulate the *specific* problem in the agent, it optimizes for exactly that problem — next project, different endpoint, same class of hole, and the agent sails past it. What I did instead was **generalize each finding into a class of check** and put that into the agent. The goal wasn't to make *this* project's issues disappear, but to make sure the pentester's kind of finding doesn't show up in the *next* project.

![Generalize the fix, don't memorize the finding](generalize.jpg)

That's the same rule the eval researchers arrive at. Lance Martin's guidance on hillclimbing evals is literally titled *"Never paste failures into the prompt"* — specific fixes make the score go up and production go nowhere ([Claude blog, Sep 2026](https://claude.dev/blog/automating-eval-design-and-hillclimbing/)).

And the harness doesn't stay right forever. Anthropic's observation: *"every component in a harness encodes an assumption about what the model can't do on its own."* With each model upgrade they removed components one at a time and measured what still earned its keep — context resets went with Opus 4.5, sprint decomposition with Opus 4.6 ([Anthropic](https://www.anthropic.com/engineering/harness-design-long-running-apps)). Version your harness with your code, and re-check it when the model changes.

---

## What I'm trying next: evals for the harness itself

Everything above evaluates the *product* the agent builds. The next step is evaluating the *harness* — measuring whether a change to a skill, a QA prompt or a model choice actually makes things better.

Anthropic recently shipped two commands for exactly that in the `claude-api` skill in Claude Code ([Claude blog](https://claude.dev/blog/automating-eval-design-and-hillclimbing/)). `/claude-api build-eval` builds an eval set from real transcripts, bug reports and hand-written cases, prefers programmatic graders over LLM judges, and checks the grader's own consistency. `/claude-api hillclimb` then improves a prompt, skill or model setting one change per round, with a train/test split — keep a change only if *both* improve, revert if only train does — and stops to sort failures by cause when the score stalls. In their customer-support example, held-out accuracy went from 78.6% to 90.5% at about a fifth of the cost.

I haven't run these on my own projects yet. But the design reads like a formalized version of sections 4 and 7: explicit stop criteria, and a hard guard against overfitting to known failures. That's where I'm heading next.

## What to do on Monday

If you're moving from vibe-coding to agentic development, in this order:

1. **Write down "done" before the agent starts** — test suite green, performance budgets, acceptance criteria, UX rules. Not after.
2. **Teach the agent to read red tests:** touched code → decide test vs. implementation; untouched code → regression, fix the code.
3. **Make your tests addressable** by tag, by suite (with an `AGENTS.md` saying when to run it), or by `nx affected`. Focused subsets during the run, full suite after.
4. **Give every optimization loop a stop rule** — no meaningful improvement in N rounds — and a human checkpoint: *five measures, with effort estimates.*
5. **Build a separate QA agent** with your standards by name: SOLID, KISS, DRY across the whole project, plus your coding and documentation standards.
6. **Keep implicit instruction files short; let skills be long.**
7. **When the harness fails, generalize the fix into a class.** Never paste the specific failure.

## The takeaway

In vibe-coding, you were the eval loop. In agentic development, you write it. The six hours an agent runs without you are only as good as the definition of done, the tests it can address, the point at which it stops, and the reviewer that doesn't share its blind spots.

The model will keep getting better on its own. The harness gets better only when you learn from its failures — in general terms, not by patching the last one.

---

## Sources

- Lance Martin — *Automating eval design and hillclimbing with Claude* (Claude blog, Sep 2026) — [claude.dev](https://claude.dev/blog/automating-eval-design-and-hillclimbing/)
- Anthropic Engineering — *Effective harnesses for long-running agents* (Nov 2025) — [anthropic.com](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents)
- Anthropic Engineering — *Harness design for long-running apps* (Prithvi Rajasekaran, Mar 2026) — [anthropic.com](https://www.anthropic.com/engineering/harness-design-long-running-apps)
- Anthropic — *Lessons from building Claude Code: how we use skills* (Thariq Shihipar, Jun 2026) — [claude.com](https://claude.com/blog/lessons-from-building-claude-code-how-we-use-skills)
- Anthropic — *Skill authoring best practices* — [platform.claude.com](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices)
- OpenAI — *Harness engineering* (Ryan Lopopolo, Feb 2026) — [openai.com](https://openai.com/index/harness-engineering/)
- OpenAI — *Scaling code verification* (Dec 2025) — [openai.com](https://openai.com/safety-alignment/scaling-code-verification/)
- OpenAI — *Codex best practices* — [developers.openai.com](https://developers.openai.com/codex/learn/best-practices)
