---
title: "Changelog"
description: "The changes of each release of Phalcon 6.1."
version: "6.1"
---

> Documentation Index
> Fetch the complete documentation index at: https://docs.phalcon.io/llms.txt
> Use this file to discover all available pages before exploring further.

# Changelog

The changes of each release that this documentation covers, newest first. The source is [`CHANGELOG.md`](https://github.com/phalcon/phalcon/blob/v6.0.x/CHANGELOG.md) of the repository.

## [6.1.0](https://github.com/phalcon/phalcon/releases/tag/v6.1.0) (2026-12-25)

### Added

- `Phalcon\Storage\Adapter\Stream` options `dirChunkLength` and `dirDepth` to set the length of the folder names and the number of folder levels. [#17842](https://github.com/phalcon/cphalcon/issues/17842)

### Fixed

- `Phalcon\Support\Helper\Str\Increment::__invoke()` and `Phalcon\Support\Helper\Str\Decrement::__invoke()` losing part of the text when it contains the separator. [#17855](https://github.com/phalcon/cphalcon/issues/17855)
- `Phalcon\Filter\Validation\Validator\Identical` rejecting every value when the expected value is `0` or `"0"`. [#17849](https://github.com/phalcon/cphalcon/issues/17849)
- `Phalcon\Filter\Validation` checking `allowEmpty` only on the first field of a combined fields validator. [#17832](https://github.com/phalcon/cphalcon/issues/17832)
- `Phalcon\Support\Helper\Arr\Order::__invoke()` removing the items that are not arrays or objects, which cphalcon keeps. [#17847](https://github.com/phalcon/cphalcon/issues/17847)
- `Phalcon\Cli\Dispatcher::callActionMethod()` failing for CLI options that the action cannot accept by name. [#17846](https://github.com/phalcon/cphalcon/issues/17846)
- `Phalcon\Storage\Adapter\Stream` keeping the dots of a key in the folder names, so that a key could make a `..` folder. [#17842](https://github.com/phalcon/cphalcon/issues/17842)
- `Phalcon\Db\Adapter\Pdo\Sqlite::describeColumns()` marking the columns of a composite primary key as auto-increment. [#940](https://github.com/phalcon/phalcon/issues/940)
- `Phalcon\Support\Helper\Arr\Order::__invoke()` dropping items with an equal attribute value, or with floats that have the same integer part. [#17847](https://github.com/phalcon/cphalcon/issues/17847)
- `Phalcon\Mvc\Model` throwing an `Error` for typed properties that were never set in `save()`, `delete()` and `getChangedFields()`. [#939](https://github.com/phalcon/phalcon/issues/939)
- `Phalcon\Annotations\AttributesReader` requiring the `phalcon/annotations` package to read PHP attributes. [#938](https://github.com/phalcon/phalcon/issues/938)
- `Phalcon\Mvc\Model\Manager::getModelSource()` ignoring `Source` attributes when `AttributesReader` is configured. [#937](https://github.com/phalcon/phalcon/issues/937)
- Unused imports and docblock errors reported by static analysis. [#928](https://github.com/phalcon/phalcon/issues/928)
- `Phalcon\Db\Adapter\Pdo\Sqlite::describeColumns()` dropping a column default of `0`. [#939](https://github.com/phalcon/phalcon/issues/939)
- `Phalcon\Http\Request::getJsonRawBody()` throwing a `TypeError` when the body is a JSON scalar or `null`. [#930](https://github.com/phalcon/phalcon/issues/930)
- `Phalcon\Mvc\View\Engine\Volt\Compiler::compileFile()` writing partial compiled files when several processes compile at the same time. [#17839](https://github.com/phalcon/cphalcon/issues/17839)
- `Phalcon\Mvc\Model::cloneResult()` failing for protected properties. [#17834](https://github.com/phalcon/cphalcon/issues/17834)
- `Phalcon\Support\Helper\Str\Dynamic::__invoke()` failing when the text or a delimiter contains a `/` character. [#17831](https://github.com/phalcon/cphalcon/issues/17831)

### Upgrade Notes

- `Phalcon\Support\Helper\Str\Increment::__invoke()` and `Phalcon\Support\Helper\Str\Decrement::__invoke()` now use the last part of the text as the number only when it has digits only. Before, they cast the second part to an integer, so `increment('file_2a')` gave `file_3` and now gives `file_2a_1`. `Decrement` now returns a text without a number unchanged. Before, `file` became `file_0` and `''` became `_0`. [#17855](https://github.com/phalcon/cphalcon/issues/17855)
- `Phalcon\Filter\Validation\Validator\Identical` without `allowEmpty` now always fails for a missing field (`null`). Before, the per-field form (`['accepted' => ['terms' => '']]`) accepted a missing field when the expected value was `null`, `""`, `false` or `0`. [#17849](https://github.com/phalcon/cphalcon/issues/17849)
- A combined fields validator (for example `Uniqueness`) with `allowEmpty` is now skipped if any of its fields is empty. Before, only the first field decided. [#17832](https://github.com/phalcon/cphalcon/issues/17832)
- `Phalcon\Support\Helper\Arr\Order::__invoke()` now returns all the items of the collection. Before, it kept only the last item for each attribute value. Code that used it to remove duplicates must now do that itself. [#17847](https://github.com/phalcon/cphalcon/issues/17847)
- `Phalcon\Http\Request::getJsonRawBody()` and `Phalcon\Http\RequestInterface::getJsonRawBody()` now declare the return type `mixed`. Before, they declared `array | bool | stdClass`. For a JSON body that is a scalar or `null`, the method now returns the decoded value (`null`, `int`, `float` or `string`). Before, it threw a `TypeError`. A class that implements `RequestInterface` or extends `Request` with the old return type still works. Check the type of the returned value before you use it as an array or an object. [#930](https://github.com/phalcon/phalcon/issues/930)

Source: https://docs.phalcon.io/6.1/changelog/index.mdx
