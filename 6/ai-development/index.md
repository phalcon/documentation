---
title: "AI Development"
version: "6"
---

> Documentation Index
> Fetch the complete documentation index at: https://docs.phalcon.io/llms.txt
> Use this file to discover all available pages before exploring further.

# AI Development

# Using AI Coding Assistants

The Phalcon project welcomes contributions developed with the assistance of AI coding assistants (also referred to as Large Language Models, or LLMs). Like any other tool a contributor uses, an AI assistant is just that: a tool. The contributor remains fully responsible for every line of code they submit, regardless of how it was produced.

This page describes how to use AI assistants effectively when contributing to Phalcon, the quality bar your contribution must meet, and the attribution we require.

:::info[Applies to every Phalcon repository]
This guidance is not limited to `cphalcon`. It applies to every repository in the [Phalcon organization][phalcon-org], including the PHP framework, the sample applications, the incubator, and the tooling repositories. Some examples below are specific to the [phalcon/phalcon][phalcon] repository (PHP source) or to the [cphalcon][cphalcon] repository (Zephir source, generated C files), but the quality bar and the `Assisted-by:` attribution apply to a contribution to any Phalcon repository.
:::

## Recommendations for Use

AI assistants work best when they are configured against the authoritative sources for the project. Before using an assistant on a Phalcon contribution, point it at the following references:

- The source repository. Phalcon v6 is the [phalcon/phalcon][phalcon] repository: the framework is written in PHP, and the source files live in the `src/` folder. The Phalcon v5 C extension is the [cphalcon][cphalcon] repository: the framework is written in [Zephir][zephir], the source files live in the `phalcon/` folder, and the generated C files live in the `ext/` folder. Pull requests must not modify generated files directly.
- The [Phalcon documentation][phalcon-documentation] (this site) for public APIs, behavior, and usage examples.
- The [Zephir language documentation][zephir-docs] when authoring or modifying `*.zep` files in cphalcon.
- The [Phalcon coding standard][coding-standard], which is based on [PSR-12][psr-12] and applies to all PHP code (including tests).
- The project's testing layout. Tests live under `tests/` and run through [Talon][talon], the Phalcon test runner. Talon ties each suite (`unit`, `mariadb`, `mysql`, `pgsql`, `sqlite`) to its PHPUnit configuration in `resources/`, so the assistant generates tests in the right place and shape and runs them with `talon run <suite>`.

Treat the output of an AI assistant the way you would treat a patch from a stranger on the internet: review it carefully, verify any API references against the actual source, and run the tests before submitting.

## Quality Expectations

A contribution developed with AI assistance is held to exactly the same quality bar as any other contribution. Specifically:

- Tests must be added or updated, and must pass on the relevant [Talon][talon] suites: `talon run unit`, and the database suites (`talon run mariadb`, `talon run mysql`, `talon run pgsql`, `talon run sqlite`) where applicable.
- Static analysis must pass: [PHPCS][psr-12] for PHP code style and [PHPStan][phpstan] where applicable.
- No fabricated APIs, classes, methods, or behaviors. AI assistants will sometimes invent references that look plausible but do not exist. Verify every symbol against the current source before submitting.
- The pull request guidelines in the [Contributing][contributions] page apply unchanged.

If your contribution does not meet these requirements, the fact that an AI assistant helped produce it does not change the outcome of the review.

## Attribution

Phalcon follows a model similar to the [Linux kernel's coding-assistants policy][kernel-ai]: when an AI coding assistant has materially contributed to a commit, the commit must carry a trailer identifying the assistant.

### The `Assisted-by:` trailer

Add an `Assisted-by:` trailer to the commit message for every commit where an AI assistant materially contributed:

```
Assisted-by: Claude Code
```

The token after `Assisted-by:` is the name of the assistant (for example `Claude Code`, `GitHub Copilot`, `Cursor`, `Gemini`). Versioning is optional and tends to age poorly, so a plain name is preferred.

The trailer goes at the bottom of the commit message, alongside any other trailers (such as `Signed-off-by:` or `Co-authored-by:`):

```
mvc: fix dispatcher event ordering when forwarding

A short explanation of the change.

Assisted-by: Claude Code
```

The trailer is required at the **commit** level, not at the pull request level. Commits get cherry-picked, backported, and read in isolation through `git log` and `git blame`, so the attribution must travel with the commit. A pull request series may legitimately mix commits that carry the trailer with commits that do not.

### What counts as "material" assistance

The trailer is required when the assistant has contributed in a way that meaningfully shaped the change: generating the implementation, generating the tests, designing the approach, refactoring the structure, or writing significant portions of the code or documentation.

The trailer is **not** required for trivial mechanical edits, such as:

- Typo fixes
- Whitespace and formatting adjustments
- Mechanical renames

When in doubt, add the trailer. Over-attribution is harmless; under-attribution is not.

[coding-standard]: https://docs.phalcon.io/6/coding-standard/
[contributions]: https://docs.phalcon.io/6/contributions/
[cphalcon]: https://github.com/phalcon/cphalcon
[kernel-ai]: https://docs.kernel.org/process/coding-assistants.html
[phalcon]: https://github.com/phalcon/phalcon
[phalcon-documentation]: https://github.com/phalcon/documentation
[phalcon-org]: https://github.com/phalcon
[phpstan]: https://phpstan.org
[psr-12]: https://www.php-fig.org/psr/psr-12/
[talon]: https://talon.phalcon.io
[zephir]: https://zephir-lang.com
[zephir-docs]: https://docs.zephir-lang.com

Source: https://docs.phalcon.io/6/ai-development/index.mdx
