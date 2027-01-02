---
title: "Filter"
version: "5"
---

> Documentation Index
> Fetch the complete documentation index at: https://docs.phalcon.io/llms.txt
> Use this file to discover all available pages before exploring further.

# Filter

## Overview

Sanitizing user input is a critical part of software development. Trusting or neglecting to sanitize user input could lead to unauthorized access to the content of your application, mainly user data, or even the server your application is hosted on.

![](https://docs.phalcon.io/assets/images/content/filter-sql.png)

[Full image on XKCD](https://xkcd.com/327)

Sanitizing content can be achieved using the [Phalcon\Filter\Filter][filter-filter] and [Phalcon\Filter\FilterFactory][filter-filterfactory] classes.

## FilterFactory

This component creates a new locator with predefined filters attached to it. Each filter is lazy-loaded for maximum performance. To instantiate the factory and retrieve the [Phalcon\Filter\Filter][filter-filter] with the preset sanitizers you need to call `newInstance()`

```php
<?php

use Phalcon\Filter\FilterFactory;

$factory = new FilterFactory();

$locator = $factory->newInstance();
```

You can now use the locator wherever you need and sanitize content as per the needs of your application.

## Filter

The [Phalcon\Filter\Filter][filter-filter] component implements a locator service and can be used as a stand-alone component, without initializing the built-in filters.

```php
<?php

use MyApp\Sanitizers\HelloSanitizer;
use Phalcon\Filter\Filter;

$services = [
    'hello' => HelloSanitizer::class,
];

$locator = new Filter($services);

$text = $locator->hello('World');
```

:::info[NOTE]
The [Phalcon\Di\FactoryDefault][factorydefault] container already has a [Phalcon\Filter\Filter][filter-filter] object loaded with the predefined sanitizers. The component can be accessed using the `filter` name.
:::

(5.14+) The built-in sanitizer registry is exposed by the static `Filter::getDefaultMapper()` method. It returns the name to class map used by the `FilterFactory`, and can be used to construct a stand-alone locator that combines the built-in sanitizers with your own:

```php
<?php

use MyApp\Sanitizers\HelloSanitizer;
use Phalcon\Filter\Filter;

$services = Filter::getDefaultMapper();

$services['hello'] = HelloSanitizer::class;

$locator = new Filter($services);
```

## Built-in

:::warning[WARNING]
Where appropriate, the sanitizers will cast the value to the type expected. For example, the `absint` sanitizer will remove all non-numeric characters from the input, cast the input to an integer, and return its absolute value.
:::

:::warning[WARNING]
To use the predefined filters, you will need to obtain an instance of `Phalcon\Filter\Filter` using the `Phalcon\Filter\FilterFactory` as shown above.
:::

The following are the built-in filters provided by this component:

#### `absint`

```php
AbsInt( mixed $input ): int
```

Removes any non-numeric characters, casts the value to an integer, and returns its absolute value. Internally it uses [filter_var] for the integer part, [intval][intval] for casting, and [absint][absint].

#### `alnum`

```php
Alnum( mixed $input ): string | array
```

Removes all characters that are not numbers or characters of the alphabet. It uses [preg_replace][preg_replace] which can also accept arrays of strings as the parameters.

#### `alpha`

```php
Alpha( mixed $input ): string | array
```

Removes all characters that are not characters of the alphabet. It uses [preg_replace][preg_replace] which can also accept arrays of strings as the parameters.

#### `bool`

```php
BoolVal( mixed $input ): bool
```

Casts the value to a boolean.

It also returns `true` if the value is:

* `true`
* `on`
* `yes`
* `y`
* `1`

It also returns `false` if the value is:

* `false`
* `off`
* `no`
* `n`
* `0`

(Changed in 5.7) The filter ignores the letter case and the spaces around the text, thus `'No'` and `' off '` also give `false`. A `float` always gives `false`. Before 5.7, the filter compared the text without a change, and cast each value that is not in the two lists with `(bool)`: `'No'`, `' off '` and `1.5` gave `true`.

#### `email`

```php
Email( mixed $input ): string
```

Removes all characters except letters, digits and ``!#$%&'*+-=?^_`{|}~@.[]``. Internally it uses [filter_var][filter_var] with `FILTER_FLAG_EMAIL_UNICODE`.

#### `float`

```php
FloatVal( mixed $input ): float
```

Removes all characters except digits, dots, plus and minus signs and casts the value as a `double`. Internally it uses [filter_var][filter_var] and `(double)`.

#### `int`

```php
IntVal( mixed $input ): int
```

Remove all characters except digits, plus and minus sign, and casts the value as an integer. Internally it uses [filter_var][filter_var] and `(int)`.

#### `ip`

```php
Ip( string $input, int $filter = 0 ): string|false
```

(5.10+) Sanitizes an IP address or CIDR IP range. Internally it uses [filter_var][filter_var] for IP validation. CIDR masks are validated according to IP family (`0-32` for IPv4, `0-128` for IPv6). Returns `false` for invalid values.

```
FILTER_FLAG_IPV4
FILTER_FLAG_IPV6
FILTER_FLAG_NO_RES_RANGE
FILTER_FLAG_NO_PRIV_RANGE
```

By default, it will detect the IPv4 or IPv6 protocol if you do not use a predefined filter and sanitize the input. It will return `false` for invalid IP address or CIDR IP range.

(Changed in 5.11) The flags `FILTER_FLAG_IPV4` and `FILTER_FLAG_IPV6` permit only that protocol, and the method removes the spaces around an IP address. Before 5.11 (5.10), these two flags had no effect, thus the method also returned an address of the other protocol. It returned `false` for an address with a space around it, and it accepted a mask that is not an integer, for example `/2.5`.

(Changed in 5.21) The method also removes the spaces around a CIDR IP range. Before 5.21 (5.11 to 5.20), it returned `false` for such a range.

#### `lower`

```php
Lower( mixed $input ): string
```

Converts all characters to lowercase. If the [mbstring][mbstring] extension is loaded, it will use [mb_convert_case][mb_convert_case] to perform the transformation. As a fallback, it uses the [strtolower][strtolower] PHP function, with [utf8_decode][utf8_decode].

#### `lowerFirst`

```php
LowerFirst( mixed $input ): string
```

Converts the first character of the input to lowercase. Internally it uses [lcfirst][lcfirst].

#### `regex`

```php
Regex( mixed $input, mixed $pattern, mixed $replace ): string
```

Performs a regex replacement on the input using a `pattern` and the `replace` parameter. Internally it uses [preg_replace][preg_replace].

#### `remove`

```php
Remove( mixed $input, mixed $replace ): string
```

Performs a replacement on the input, replacing the `replace` parameter with an empty string, effectively removing it. Internally it uses [str_replace][str_replace].

#### `replace`

```php
Replace( mixed $input, mixed $from, mixed $to ): string
```

Performs a replacement on the input based on the `from` and `to` passed parameters. Internally it uses [str_replace][str_replace].

#### `special`

```php
Special( mixed $input ): string
```

Escapes all HTML characters of the input, as well as `'"<>&`, and characters with ASCII values less than 32. Internally it uses [filter_var][filter_var].

#### `specialFull`

```php
SpecialFull( mixed $input ): string
```

Converts all the special characters of the input to HTML entities (both double and single quotes). Internally it uses [filter_var][filter_var].

#### `string`

```php
StringVal( mixed $input ): string
```

Encode HTML entities. Internally it uses [htmlspecialchars][htmlspecialchars].

#### `stringlegacy`

```php
StringValLegacy( mixed $input ): string
```

This filter will work only for PHP versions lower than 8.1. It is available for backward compatibility. Internally it uses [filter_var][filter_var].

#### `striptags`

```php
StripTags( mixed $input ): int
```

Removes all HTML and PHP tags from the input. Internally it uses [strip_tags][strip_tags].

#### `trim`

```php
Trim( mixed $input ): string
```

Removes all leading and trailing whitespace from the input. Internally it uses [trim][trim].

#### `upper`

```php
Upper( mixed $input ): string
```

Converts all characters to uppercase. If the [mbstring][mbstring] extension is loaded, it will use [mb_convert_case][mb_convert_case] to perform the transformation. As a fallback, it uses the [strtoupper][strtoupper] PHP function, with [utf8_decode][utf8_decode].

#### `upperFirst`

```php
UpperFirst( mixed $input ): string
```

Converts the first character of the input to upper case. Internally it uses [ucfirst][ucfirst].

#### `upperWords`

```php
UpperWords( mixed $input ): string
```

Converts into uppercase the first character of each word from the input. Internally it uses [ucwords][ucwords].

#### `url`

```php
Url( mixed $input ): string
```

Sanitizes a URL. Internally it uses [filter_var][filter_var]. For a URL with a dangerous scheme such as `javascript:`, see [Sanitizing Data](#sanitizing-data).

## Constants

Constants are available and can be used to define the type of sanitizing required. (5.10+) The constant `FILTER_IP` is also available:

```php
<?php

const FILTER_ABSINT        = 'absint';
const FILTER_ALNUM         = 'alnum';
const FILTER_ALPHA         = 'alpha';
const FILTER_BOOL          = 'bool';
const FILTER_EMAIL         = 'email';
const FILTER_FLOAT         = 'float';
const FILTER_INT           = 'int';
const FILTER_IP            = 'ip';
const FILTER_LOWER         = 'lower';
const FILTER_LOWERFIRST    = 'lowerfirst';
const FILTER_REGEX         = 'regex';
const FILTER_REMOVE        = 'remove';
const FILTER_REPLACE       = 'replace';
const FILTER_SPECIAL       = 'special';
const FILTER_SPECIALFULL   = 'specialfull';
const FILTER_STRING        = 'string';
const FILTER_STRING_LEGACY = 'stringlegacy';
const FILTER_STRIPTAGS     = 'striptags';
const FILTER_TRIM          = 'trim';
const FILTER_UPPER         = 'upper';
const FILTER_UPPERFIRST    = 'upperfirst';
const FILTER_UPPERWORDS    = 'upperwords';
const FILTER_URL           = 'url';
```

## Methods

The [Phalcon\Filter\Filter][filter-filter] acts as a service locator and implements the `__call()` method. As a result, you can use any filter as a method directly on the locator. The names of the methods are the same as the ones defined by the constants. To use the built-in filters, you will need to obtain an instance of `Phalcon\Filter\Filter` using the `Phalcon\Filter\FilterFactory`.

```php
<?php

use Phalcon\Filter\FilterFactory;

$factory = new FilterFactory();
$filter  = $factory->newInstance();
$source  = -123;

echo $filter->absint($source); // 123
```

These methods are available. (5.10+) The method `ip()` is also available:

```php
<?php

$filter->absint(mixed $input): int
$filter->alnum(mixed $input): string
$filter->alpha(mixed $input): string
$filter->bool(mixed $input): bool
$filter->email(string $input): string
$filter->float(mixed $input): float
$filter->int(string $input): int
$filter->ip(string $input, int $filter = FILTER_FLAG_NONE): string|false
$filter->lower(string $input): string
$filter->lowerfirst(string $input): string
$filter->regex(mixed $input, mixed $pattern, mixed $replace): mixed
$filter->remove(mixed $input, mixed $replace): mixed
$filter->replace(mixed $input, mixed $source, mixed $target): mixed
$filter->special(string $input): string
$filter->specialfull(string $input): string
$filter->string(string $input): string
$filter->stringlegacy(mixed $input): string
$filter->striptags(string $input): string
$filter->trim(string $input): string
$filter->upper(string $input): string
$filter->upperfirst(string $input): string
$filter->upperwords(string $input): string|null
$filter->url(string $input): string|null
 ```

## Sanitizing Data

Sanitizing is the process that removes specific characters from a value, that are not required or desired by the user or application. By sanitizing input, we ensure that application integrity will be intact.

:::warning[SECURITY]
Sanitizers are best-effort transforms, not validators. Validate untrusted input in addition to sanitizing it.

(Changed in 5.20) The `url` sanitizer drops dangerous schemes such as `javascript:` and `data:`, but does not guarantee a well-formed URL. Before 5.20, it did not drop these schemes.

The `special` sanitizer does not encode the single quote, so use `specialFull` or `stringVal` for a value placed inside an HTML attribute. The `striptags` sanitizer removes tags, but its output is not guaranteed to be safe against cross-site scripting. The `email` sanitizer removes disallowed characters, but does not validate the address. An unknown or misspelled sanitizer name returns the input unchanged and emits a notice. Do not build a sanitizer name from untrusted input.
:::

```php
<?php

use Phalcon\Filter\FilterFactory;

$factory = new FilterFactory();
$locator = $factory->newInstance();

// 'someone@example.com'
$locator->sanitize('some(one)@exa\mple.com', 'email');

// 'hello'
$locator->sanitize('hello<<', 'string');

// '100019'
$locator->sanitize('!100a019', 'int');

// '100019.01'
$locator->sanitize('!100a019.01a', 'float');
```

### Sanitizing Arrays

When the value passed to `sanitize()` is an array, each element is sanitized individually and an array is returned. The recursion is one level deep only: an element that is itself an array is passed to the sanitizer as a single value, which raises a `TypeError` for sanitizers that type their value parameter (such as `trim`). Passing `true` as the third parameter (`$noRecursive`) disables the per-element behavior and hands the whole array to the sanitizer as one value. (Changed in 5.1) This is also true for a list of sanitizers. Before 5.1, `sanitize()` with a list of sanitizers and `$noRecursive` returned the array without a change.

```php
<?php

use Phalcon\Filter\FilterFactory;

$factory = new FilterFactory();
$locator = $factory->newInstance();

// ['hello', 'world']
$locator->sanitize(['  hello ', ' world  '], 'trim');

// TypeError: the nested array is passed to `trim` as-is
$locator->sanitize(['  hello ', [' world  ']], 'trim');
```

## Controllers

You can access the [Phalcon\Filter\Filter][filter-filter] object from your controllers when accessing `GET` or `POST` input data (through the request object). The first parameter is the name of the variable to be obtained; the second is the sanitizer to be applied on it. The second parameter can also be an array with any number of sanitizers that you want to apply.

```php
<?php

use Phalcon\Filter\Filter;
use Phalcon\Http\Request;
use Phalcon\Mvc\Controller;

/**
 * Class ProductsController
 * 
 * @property Request $request
 */
class ProductsController extends Controller
{
    public function saveAction()
    {
        if (true === $this->request->isPost()) {
            $price = $this->request->getPost('price', 'double');

            $email = $this->request->getPost(
                'customerEmail',
                Filter::FILTER_EMAIL
            );
        }
    }
}
```

## Action Parameters

If you have used the [Phalcon\Di\FactoryDefault][factorydefault] as your DI container, the [Phalcon\Filter\Filter][filter-filter] is already registered for you with the default sanitizers. To access it we can use the name `filter`. If you do not use the [Phalcon\Di\FactoryDefault][factorydefault] container, you will need to set the service up in it, so that it can be accessible in your controllers.

We can sanitize values passed into controller actions as follows:

```php
<?php

use Phalcon\Filter\Filter;
use Phalcon\Mvc\Controller;

/**
 * Class ProductsController
 * 
 * @property Filter $filter
 */
class ProductsController extends Controller
{
    public function showAction($productId)
    {
        // $productId = $this->filter->sanitize($productId, Filter::FILTER_ABSINT);
        $productId = $this->filter->sanitize($productId, 'absint');
    }
}
```

## Filtering Data

The [Phalcon\Filter\Filter][filter-filter] both filters and sanitizes data, depending on the sanitizers used. For instance, the `trim` sanitizer will remove all leading and trailing whitespace, leaving the remaining input unchanged. The description of each sanitizer (see [Built-in Sanitizers](#built-in)) can help you to understand and use the sanitizers according to your needs.

```php
<?php

use Phalcon\Filter\FilterFactory;

$factory = new FilterFactory();

$locator = $factory->newInstance();

// 'Hello'
$locator->sanitize('<h1>Hello</h1>', 'striptags');

// 'Hello'
$locator->sanitize('  Hello   ', 'trim');
```

## Adding Sanitizers

You can add your own sanitizers to [Phalcon\Filter\Filter][filter-filter]. The sanitizer can be an anonymous function when initializing the locator:

```php
<?php

use Phalcon\Filter\Filter;

$services = [
    'md5' => function ($input) {
        return md5($input);
    },
];

$locator = new Filter($services);

$sanitized = $locator->sanitize($value, 'md5');
```

If you already have an instantiated filter locator object (for instance if you have used the [Phalcon\Filter\FilterFactory][filter-filterfactory] and `newInstance()`), then you can add the custom filter:

```php
<?php

use Phalcon\Filter\FilterFactory;

$factory = new FilterFactory();

$locator = $factory->newInstance();

$locator->set(
    'md5',
    function ($input) {
        return md5($input);
    }
);

$sanitized = $locator->sanitize($value, 'md5');
```

Or, if you prefer, you can implement the filter in a class:

```php
<?php

use Phalcon\Filter\FilterFactory;

class IPv4
{
    public function __invoke($value)
    {
        return filter_var($value, FILTER_VALIDATE_IP, FILTER_FLAG_IPV4);
    }
}

$factory = new FilterFactory();

$locator = $factory->newInstance();

$locator->set(
    'ipv4',
    new Ipv4()
);

// Sanitize with the 'ipv4' filter
$filteredIp = $locator->sanitize('127.0.0.1', 'ipv4');
```

## Combining Sanitizers

There are times when one sanitizer is not enough for your data. For instance, a very common usage is the `striptags` and `trim` sanitizers for text input. The [Phalcon\Filter\Filter][filter-filter] component offers the ability to accept an array of names for sanitizers to be applied to the input value. The following example demonstrates this:

```php
<?php

use Phalcon\Filter\FilterFactory;

$factory = new FilterFactory();

$locator = $factory->newInstance();

// Returns 'Hello'
$locator->sanitize(
    '   <h1> Hello </h1>   ',
    [
        'striptags',
        'trim',
    ]
);
```

Note that this feature also works on the [Phalcon\Http\Request][http-request] object, when calling methods to retrieve data from `GET` and `POST`, namely `getQuery()` and `getPost()`.

```php
<?php

use Phalcon\Filter\Filter;
use Phalcon\Http\Request;
use Phalcon\Mvc\Controller;

/**
 * Class ProductsController
 * 
 * @property Request $request
 */
class ProductsController extends Controller
{
    public function saveAction()
    {
        if (true === $this->request->isPost()) {
            $message =  $this->request->getPost(
                '   <h1> Hello </h1>   ',
                [
                    'striptags',
                    'trim',
                ]
            );

        }
    }
}
```

## Custom Sanitizer

A custom sanitizer can be implemented as an anonymous function. If however, you prefer to use a class per sanitizer, all you need to do is make it callable by implementing the [__invoke][invoke] method with the relevant parameters.

```php
<?php

use Phalcon\Filter\FilterFactory;

$factory = new FilterFactory();

$locator = $factory->newInstance();

$locator->set(
    'md5',
    function ($input) {
        return md5($input);
    }
);

$sanitized = $locator->sanitize($value, 'md5');
```

Or, if you prefer, you can implement the sanitizer in a class:

```php
<?php

use Phalcon\Contracts\Filter\Sanitizer;
use Phalcon\Filter\FilterFactory;

class IPv4 implements Sanitizer
{
    public function __invoke($value)
    {
        return filter_var($value, FILTER_VALIDATE_IP, FILTER_FLAG_IPV4);
    }
}

$factory = new FilterFactory();

$locator = $factory->newInstance();

$locator->set(
    'ipv4',
    new IPv4()
);

// Sanitize with the 'ipv4' filter
$filteredIp = $locator->sanitize('127.0.0.1', 'ipv4');
```

(5.14+) The class can implement the `Phalcon\Contracts\Filter\Sanitizer` contract, as in this example. The contract is optional: a class that has only the `__invoke()` method works in all minors.

## The `Phalcon\Contracts\Filter\Sanitizer` Contract

(5.14+)

Every built-in sanitizer class in `Phalcon\Filter\Sanitize` implements the `Phalcon\Contracts\Filter\Sanitizer` interface. The interface defines the sanitizer contract:

- A sanitizer is an invokable object: it exposes a public `__invoke()` method that receives the value to sanitize as its first parameter and returns the sanitized value.
- Sanitizer-specific parameters (for example the pattern and replacement of `regex`) are declared after the value parameter. `Filter::sanitize()` forwards them in order.
- A sanitizer operates on a single value. Array handling (see *Sanitizing Arrays*) is performed by `Filter::sanitize()`, not by the sanitizer.

The interface intentionally declares no method. Implementations type their value parameter differently (`string` for text-only sanitizers, untyped for coercing ones), and PHP parameter variance does not allow an implementation to narrow a parameter declared by an interface. Implementing the interface on custom class-based sanitizers is recommended but not required; the locator accepts an invokable object, an anonymous function, an array callable or the name of a class. It reads each string as the name of a class: for the function `strrev`, use `fn ($input) => strrev($input)`. (Changed in 5.22) `sanitize()` can call an array callable, for example `[$object, 'method']`. Before 5.22 (only in 5.21), it threw an error for an array callable.

## Exceptions

Any exception thrown in the Filter component will be of type `Phalcon\Filter\Exception`. You can use this exception to selectively catch exceptions thrown only from this component.

### Granular Exceptions

(5.14+)

The component raises granular subclasses of `Phalcon\Filter\Exception` so callers can catch a specific failure mode. Existing `catch (Phalcon\Filter\Exception $e)` blocks continue to work unchanged.

| Class                                           | Parent                     | Thrown when                                                    |
|-------------------------------------------------|----------------------------|----------------------------------------------------------------|
| `Phalcon\Filter\Exceptions\FilterNotRegistered` | `Phalcon\Filter\Exception` | A filter requested by name is not registered with the locator. |

[absint]: https://www.php.net/manual/en/function.absint.php
[factorydefault]: https://docs.phalcon.io/5/api/phalcon_di/#difactorydefault
[filter]: https://www.php.net/manual/en/book.filter.php
[filter-exception]: https://docs.phalcon.io/5/api/phalcon_filter/#filterexception
[filter-filter]: https://docs.phalcon.io/5/api/phalcon_filter/
[filter-filterfactory]: https://docs.phalcon.io/5/api/phalcon_filter/#filterfilterfactory
[filter-filterinterface]: https://docs.phalcon.io/5/api/phalcon_filter/#filterfilterinterface
[filter-sanitize-absint]: https://docs.phalcon.io/5/api/phalcon_filter/#filtersanitizeabsint
[filter-sanitize-alnum]: https://docs.phalcon.io/5/api/phalcon_filter/#filtersanitizealnum
[filter-sanitize-alpha]: https://docs.phalcon.io/5/api/phalcon_filter/#filtersanitizealpha
[filter-sanitize-boolval]: https://docs.phalcon.io/5/api/phalcon_filter/#filtersanitizeboolval
[filter-sanitize-email]: https://docs.phalcon.io/5/api/phalcon_filter/#filtersanitizeemail
[filter-sanitize-floatval]: https://docs.phalcon.io/5/api/phalcon_filter/#filtersanitizefloatval
[filter-sanitize-intval]: https://docs.phalcon.io/5/api/phalcon_filter/#filtersanitizeintval
[filter-sanitize-ip]: https://docs.phalcon.io/5/api/phalcon_filter/#filtersanitizeip
[filter-sanitize-lower]: https://docs.phalcon.io/5/api/phalcon_filter/#filtersanitizelower
[filter-sanitize-lowerfirst]: https://docs.phalcon.io/5/api/phalcon_filter/#filtersanitizelowerfirst
[filter-sanitize-regex]: https://docs.phalcon.io/5/api/phalcon_filter/#filtersanitizeregex
[filter-sanitize-remove]: https://docs.phalcon.io/5/api/phalcon_filter/#filtersanitizeremove
[filter-sanitize-replace]: https://docs.phalcon.io/5/api/phalcon_filter/#filtersanitizereplace
[filter-sanitize-special]: https://docs.phalcon.io/5/api/phalcon_filter/#filtersanitizespecial
[filter-sanitize-specialfull]: https://docs.phalcon.io/5/api/phalcon_filter/#filtersanitizespecialfull
[filter-sanitize-stringval]: https://docs.phalcon.io/5/api/phalcon_filter/#filtersanitizestringval
[filter-sanitize-striptags]: https://docs.phalcon.io/5/api/phalcon_filter/#filtersanitizestriptags
[filter-sanitize-trim]: https://docs.phalcon.io/5/api/phalcon_filter/#filtersanitizetrim
[filter-sanitize-upper]: https://docs.phalcon.io/5/api/phalcon_filter/#filtersanitizeupper
[filter-sanitize-upperfirst]: https://docs.phalcon.io/5/api/phalcon_filter/#filtersanitizeupperfirst
[filter-sanitize-upperwords]: https://docs.phalcon.io/5/api/phalcon_filter/#filtersanitizeupperwords
[filter-sanitize-url]: https://docs.phalcon.io/5/api/phalcon_filter/#filtersanitizeurl
[filter_var]: https://www.php.net/manual/en/function.filter-var.php
[htmlspecialchars]: https://www.php.net/manual/en/function.htmlspecialchars.php
[http-request]: https://docs.phalcon.io/5/api/phalcon_http/#httprequest
[intval]: https://www.php.net/manual/en/function.intval.php
[invoke]: https://www.php.net/manual/en/language.oop5.magic.php#object.invoke
[lcfirst]: https://www.php.net/manual/en/function.lcfirst.php
[mb_convert_case]: https://www.php.net/manual/en/function.mb-convert-case.php
[mbstring]: https://www.php.net/manual/en/book.mbstring.php
[preg_replace]: https://www.php.net/manual/en/function.preg-replace.php
[str_replace]: https://www.php.net/manual/en/function.str-replace.php
[strip_tags]: https://www.php.net/manual/en/function.strip-tags.php
[strtolower]: https://www.php.net/manual/en/function.strtolower.php
[strtoupper]: https://www.php.net/manual/en/function.strtoupper.php
[trim]: https://www.php.net/manual/en/function.trim.php
[ucfirst]: https://www.php.net/manual/en/function.ucfirst.php
[ucwords]: https://www.php.net/manual/en/function.ucwords.php
[utf8_decode]: https://www.php.net/manual/en/function.utf8-decode.php

Source: https://docs.phalcon.io/5/filter-filter/index.mdx
