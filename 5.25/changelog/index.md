---
title: "Changelog"
description: "The changes of each release of Phalcon 5.25."
version: "5.25"
---

> Documentation Index
> Fetch the complete documentation index at: https://docs.phalcon.io/llms.txt
> Use this file to discover all available pages before exploring further.

# Changelog

The changes of each release that this documentation covers, newest first. The source is [`CHANGELOG-5.0.md`](https://github.com/phalcon/cphalcon/blob/master/CHANGELOG-5.0.md) of the repository.

## [5.25.0](https://github.com/phalcon/cphalcon/releases/tag/v5.25.0) (2026-12-25)

### Tools

- Zephir 1.11.0

### Added

- `Phalcon\Storage\Adapter\Stream` options `dirChunkLength` and `dirDepth` to set the length of the folder names and the number of folder levels. [#17842](https://github.com/phalcon/cphalcon/issues/17842) [[doc]](https://docs.phalcon.io/5.25/storage/)

### Fixed

- `Phalcon\Support\Helper\Str\Increment::__invoke()` and `Phalcon\Support\Helper\Str\Decrement::__invoke()` losing part of the text when it contains the separator. [#17855](https://github.com/phalcon/cphalcon/issues/17855) [[doc]](https://docs.phalcon.io/5.25/support-helper/)
- `Phalcon\Filter\Validation\Validator\Identical` rejecting every value when the expected value is `0` or `"0"`. [#17849](https://github.com/phalcon/cphalcon/issues/17849) [[doc]](https://docs.phalcon.io/5.25/filter-validation/)
- `Phalcon\Filter\Validation` checking `allowEmpty` only on the first field of a combined fields validator. [#17832](https://github.com/phalcon/cphalcon/issues/17832) [[doc]](https://docs.phalcon.io/5.25/filter-validation/)
- `Phalcon\Cli\Dispatcher::callActionMethod()` failing for CLI options that the action cannot accept by name. [#17846](https://github.com/phalcon/cphalcon/issues/17846) [[doc]](https://docs.phalcon.io/5.25/application-cli/)
- `Phalcon\Db\Adapter\Pdo\Sqlite::describeColumns()` marking the columns of a composite primary key as auto-increment. [#940](https://github.com/phalcon/phalcon/issues/940) [[doc]](https://docs.phalcon.io/5.25/db-layer/)
- `Phalcon\Support\Helper\Arr\Order::__invoke()` dropping items with an equal attribute value, or with floats that have the same integer part. [#17847](https://github.com/phalcon/cphalcon/issues/17847) [[doc]](https://docs.phalcon.io/5.25/support-helper/)
- `Phalcon\Db\Adapter\Pdo\Sqlite::describeColumns()` dropping a column default of `0`. [#939](https://github.com/phalcon/phalcon/issues/939) [[doc]](https://docs.phalcon.io/5.25/db-layer/)
- `Phalcon\Mvc\View\Engine\Volt\Compiler::compileFile()` writing partial compiled files when several processes compile at the same time. [#17839](https://github.com/phalcon/cphalcon/issues/17839) [[doc]](https://docs.phalcon.io/5.25/volt/)
- `Phalcon\Mvc\Model::cloneResult()` failing for protected properties. [#17834](https://github.com/phalcon/cphalcon/issues/17834) [[doc]](https://docs.phalcon.io/5.25/db-models/)
- `Phalcon\Support\Helper\Str\Dynamic::__invoke()` failing when the text or a delimiter contains a `/` character. [#17831](https://github.com/phalcon/cphalcon/issues/17831) [[doc]](https://docs.phalcon.io/5.25/support-helper/)

### Upgrade Notes

- `Phalcon\Support\Helper\Str\Increment::__invoke()` and `Phalcon\Support\Helper\Str\Decrement::__invoke()` now use the last part of the text as the number only when it has digits only. Before, they cast the second part to an integer, so `increment('file_2a')` gave `file_3` and now gives `file_2a_1`. `Decrement` now returns a text without a number unchanged. Before, `file` became `file_0` and `''` became `_0`. [#17855](https://github.com/phalcon/cphalcon/issues/17855) [[doc]](https://docs.phalcon.io/5.25/support-helper/)
- `Phalcon\Filter\Validation\Validator\Identical` without `allowEmpty` now always fails for a missing field (`null`). Before, the per-field form (`['accepted' => ['terms' => '']]`) accepted a missing field when the expected value was `null`, `""`, `false` or `0`. [#17849](https://github.com/phalcon/cphalcon/issues/17849) [[doc]](https://docs.phalcon.io/5.25/filter-validation/)
- A combined fields validator (for example `Uniqueness`) with `allowEmpty` is now skipped if any of its fields is empty. Before, only the first field decided. [#17832](https://github.com/phalcon/cphalcon/issues/17832) [[doc]](https://docs.phalcon.io/5.25/filter-validation/)
- `Phalcon\Support\Helper\Arr\Order::__invoke()` now returns all the items of the collection. Before, it kept only the last item for each attribute value. Code that used it to remove duplicates must now do that itself. [#17847](https://github.com/phalcon/cphalcon/issues/17847) [[doc]](https://docs.phalcon.io/5.25/support-helper/)

[keep_a_changelog]: https://keepachangelog.com/en/1.1.0/
[semantic_versioning]: https://semver.org/spec/v2.0.0.html

Source: https://docs.phalcon.io/5.25/changelog/index.mdx
