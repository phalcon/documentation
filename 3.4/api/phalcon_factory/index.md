---
title: "Abstract class Phalcon\\Factory"
version: "3.4"
---

> Documentation Index
> Fetch the complete documentation index at: https://docs.phalcon.io/llms.txt
> Use this file to discover all available pages before exploring further.

# Abstract class Phalcon\Factory

*implements* [Phalcon\FactoryInterface](https://docs.phalcon.io/3.4/api/phalcon_factory/)

<a href="https://github.com/phalcon/cphalcon/tree/v3.4.0/phalcon/factory.zep" class="btn btn-default btn-sm">Source on GitHub</a>

## Methods
protected static  **loadClass** (*mixed* $namespace, *mixed* $config)

...


abstract public static  **load** (*mixed* $config) inherited from [Phalcon\FactoryInterface](https://docs.phalcon.io/3.4/api/phalcon_factory/)

...



<hr />

# Class **Phalcon\Factory\Exception**

*extends* class [Phalcon\Exception](https://docs.phalcon.io/3.4/api/phalcon_exception/)

*implements* [Throwable](https://php.net/manual/en/class.throwable.php)

<a href="https://github.com/phalcon/cphalcon/tree/v3.4.0/phalcon/factory/exception.zep" class="btn btn-default btn-sm">Source on GitHub</a>

## Methods
final private [Exception](https://php.net/manual/en/class.exception.php) **__clone** () inherited from [Exception](https://php.net/manual/en/class.exception.php)

Clone the exception



public  **__construct** ([*mixed* $message], [*mixed* $code], [*mixed* $previous]) inherited from [Exception](https://php.net/manual/en/class.exception.php)

Exception constructor



public  **__wakeup** () inherited from [Exception](https://php.net/manual/en/class.exception.php)

...


final public *string* **getMessage** () inherited from [Exception](https://php.net/manual/en/class.exception.php)

Gets the Exception message



final public *int* **getCode** () inherited from [Exception](https://php.net/manual/en/class.exception.php)

Gets the Exception code



final public *string* **getFile** () inherited from [Exception](https://php.net/manual/en/class.exception.php)

Gets the file in which the exception occurred



final public *int* **getLine** () inherited from [Exception](https://php.net/manual/en/class.exception.php)

Gets the line in which the exception occurred



final public *array* **getTrace** () inherited from [Exception](https://php.net/manual/en/class.exception.php)

Gets the stack trace



final public [Exception](https://php.net/manual/en/class.exception.php) **getPrevious** () inherited from [Exception](https://php.net/manual/en/class.exception.php)

Returns previous Exception



final public [Exception](https://php.net/manual/en/class.exception.php) **getTraceAsString** () inherited from [Exception](https://php.net/manual/en/class.exception.php)

Gets the stack trace as a string



public *string* **__toString** () inherited from [Exception](https://php.net/manual/en/class.exception.php)

String representation of the exception




<hr />

# Interface **Phalcon\FactoryInterface**

<a href="https://github.com/phalcon/cphalcon/tree/v3.4.0/phalcon/factoryinterface.zep" class="btn btn-default btn-sm">Source on GitHub</a>

## Methods
abstract public static  **load** (*mixed* $config)

...

Source: https://docs.phalcon.io/3.4/api/phalcon_factory/index.mdx
