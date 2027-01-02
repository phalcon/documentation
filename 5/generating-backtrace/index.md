---
title: "Generating a Backtrace"
version: "5"
---

> Documentation Index
> Fetch the complete documentation index at: https://docs.phalcon.io/llms.txt
> Use this file to discover all available pages before exploring further.

# Generating a Backtrace

Phalcon's v5 distribution is compiled into a C extension loaded on your web server. Because of that, bugs can lead to segmentation faults, causing Phalcon to crash some of your web server processes.

:::info[NOTE]
This guide applies to the Phalcon v5 C extension. The Phalcon v6 `phalcon/phalcon` package is pure PHP and does not produce segmentation faults, so a C backtrace is not needed there.
:::

For debugging these segmentation faults a stack trace is required. Creating a stack trace requires a special build of PHP and some steps need to be done to generate a trace that allows the Phalcon team to debug this behavior.

Please follow this guide to understand how to generate the backtrace.

[https://bugs.php.net/bugs-generating-backtrace.php](https://bugs.php.net/bugs-generating-backtrace.php)

[https://bugs.php.net/bugs-generating-backtrace-win32.php](https://bugs.php.net/bugs-generating-backtrace-win32.php)

If you have a clone of the [cphalcon][cphalcon] repository, you can use its debug image to get the backtrace. The image has a PHP build with debug information, gdb, and valgrind. See the [Debugging][debugging] section of the testing environment page.

[cphalcon]: https://github.com/phalcon/cphalcon
[debugging]: https://docs.phalcon.io/5/testing-environment/#debugging

Source: https://docs.phalcon.io/5/generating-backtrace/index.mdx
