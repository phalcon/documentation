---
title: "Escaper"
version: "5"
---

> Documentation Index
> Fetch the complete documentation index at: https://docs.phalcon.io/llms.txt
> Use this file to discover all available pages before exploring further.

# Escaper

## Overview

Websites and web applications are vulnerable to [XSS][xss] attacks and although PHP provides escaping functionality, in some contexts, it is not sufficient/appropriate. [Phalcon\Html\Escaper][escaper] provides contextual escaping and is written in [Zephir][zephir], providing minimal overhead when escaping different kinds of texts.

We designed this component based on the [XSS (Cross-Site Scripting) Prevention Cheat Sheet][xss_cheat_sheet] created by the [OWASP][owasp]. Additionally, this component relies on [mbstring][mbstring] to support almost any charset.

(5.13+) [Phalcon\Html\Escaper][escaper] is a façade over five per-context escapers, each living in the `Phalcon\Html\Escaper` namespace:

| Class                                             | Used by        |
|---------------------------------------------------|----------------|
| [Phalcon\Html\Escaper\HtmlEscaper][html-esc]      | `html()`       |
| [Phalcon\Html\Escaper\AttributeEscaper][attr-esc] | `attributes()` |
| [Phalcon\Html\Escaper\CssEscaper][css-esc]        | `css()`        |
| [Phalcon\Html\Escaper\JsEscaper][js-esc]          | `js()`         |
| [Phalcon\Html\Escaper\UrlEscaper][url-esc]        | `url()`        |

(5.13+) All five extend [Phalcon\Html\Escaper\AbstractEscaper][abstract-esc], which carries the encoding/flags/double-encode state. The façade exposes `getXxxEscaper()` and `setXxxEscaper()` accessors so individual contexts can be swapped without subclassing the façade itself. The legacy `setEncoding()`, `setFlags()`, and `setDoubleEncode()` setters fan out to all sub-escapers automatically, so existing code keeps working.

To illustrate how this component works and why it is important, consider the following example:

```php
<?php

use Phalcon\Html\Escaper;

$escaper = new Escaper();

$title = '</title><script>alert(1)</script>';
echo $escaper->html($title);
// &lt;/title&gt;&lt;script&gt;alert(1)&lt;/script&gt;

$css = ';`(';
echo $escaper->css($css);
// \3b \60 \28

$fontName = 'Verdana\"</style>';
echo $escaper->css($fontName);
// Verdana\5c \22 \3c \2f style\3e

$js = "';</script>Hello";
echo $escaper->js($js);
// \x27;\x3c/script\x3eHello
```

## HTML

You can escape text before printing it to your views using `html()`. Without escaping you could potentially echo unsafe data in your HTML output. Passing `null` returns an empty string. (Changed in 5.1) The text `0` gives `0`. Before 5.1, `html()`, and thus the `escape` filter of Volt, returned an empty string for it.

```php
<?php

use Phalcon\Html\Escaper;

$escaper = new Escaper();

$title = '</title><script>alert(1)</script>';
echo $escaper->html($title);
// &lt;/title&gt;&lt;script&gt;alert(1)&lt;/script&gt;
```

HTML syntax:

```html
<?php echo $this->escaper->html($title); ?>
```

Volt syntax:

```twig
{{ title | escape }}
```

## HTML Attributes

Escaping attributes is different from escaping HTML content. The escaper changes the characters `&`, `"`, `'`, `<` and `>` to a safe format. It uses [htmlspecialchars][htmlspecialchars] internally. This kind of escaping is intended escape excluding complex ones such as `href` or `url`. To escape attributes, you can use the `attributes()` method. This method has been renamed. The old method `escapeHtmlAttr()` will be removed in the future and emit a `@deprecated` warning.

The method also accepts an array as a parameter. The keys are the attribute names and the values are attribute values. A value of `true` renders the attribute as a bare key, while a value of `null` or `false` skips the attribute entirely:

```
['disabled' => true]  -> 'disabled'
['checked'  => false] -> ''
```

The resulting string will have attribute pairs separated by a space. Passing `null` instead of a string or array returns an empty string.

```php
<?php

use Phalcon\Html\Escaper;

$escaper = new Escaper();

$attr = '"><h1>Hello</table';
echo $escaper->attributes($attr);
// &quot;&gt;&lt;h1&gt;Hello&lt;/table
```

HTML syntax:

```html
<?php echo $this->escaper->attributes($attr); ?>
```

Volt syntax:

```twig
{{ attr | escape_attr }}
```

## URLs

`url()` can be used to escape attributes such as `href` or `url`. This method has been renamed. The old method `escapeUrl()` will be removed in the future and emit a `@deprecated` warning.

```php
<?php

use Phalcon\Html\Escaper;

$escaper = new Escaper();

$url = '"><script>alert(1)</script><a href="#';
echo $escaper->url($url);
// %22%3E%3Cscript%3Ealert%281%29%3C%2Fscript%3E%3Ca%20href%3D%22%23
```

HTML syntax:

```html
<?php echo $this->escaper->url($url); ?>
```

## CSS

CSS identifiers/values can be escaped by using `css()`. This method has been renamed. The old method `escapeCss()` will be removed in the future and emits a `@deprecated` warning.

(Changed in 5.12) When the input is an empty string or `"0"`, or contains a null codepoint, `css()` returns an empty string. Before 5.12, it returned `false` for an empty string and for a null codepoint, and `"0"` for `"0"`.

```php
<?php

use Phalcon\Html\Escaper;

$escaper = new Escaper();

$css = '"><script>alert(1)</script><a href="#';
echo $escaper->css($css);
// \22 \3e \3c script\3e alert\28 1\29 \3c \2f script\3e \3c a\20 href\3d \22 \23 
```

HTML syntax:

```html
<?php echo $this->escaper->css($css); ?>
```

Volt syntax:

```twig
{{ css | escape_css }}
```

## JavaScript

Content printed into javascript code must be properly escaped. `js()` helps with this task. This method has been renamed. The old method `escapeJs()` will be removed in the future and emits a `@deprecated` warning.

(Changed in 5.12) When the input is an empty string or `"0"`, or contains a null codepoint, `js()` returns an empty string. Thus do not use the method for a number: use `(int)` or `(float)`. Before 5.12, it returned `false` for an empty string and for a null codepoint, and `"0"` for `"0"`.

(Changed in 5.20) `js()` also escapes the backslash. Before 5.20, it did not: a backslash at the end of the input could remove the effect of the quote that closes the string.

```php
<?php

use Phalcon\Html\Escaper;

$escaper = new Escaper();

$js = "'; alert(100); var x='";
echo $escaper->js($js);
// \x27; alert(100); var x\x3d\x27
```

HTML syntax:

```html
<?php echo $this->escaper->js($js); ?>
```

Volt syntax:

```twig
{{ js | escape_js }}
```

## Encoding

[Phalcon\Html\Escaper][escaper] also offers methods regarding the encoding of the text to be escaped.

### `detectEncoding()`

Detects the character encoding of a string to be handled by an encoder. Special-handling for `chr(172)` and `chr(128)` to `chr(159)` which fail to be detected [mb_detect_encoding][mb_detect_encoding]. The method returns a `string` with the detected encoding or `null`

```php
<?php

use Phalcon\Html\Escaper;

$escaper = new Escaper();

echo $escaper->detectEncoding('ḂḃĊċḊḋḞḟĠġṀṁ'); // UTF-8
```

### `getEncoding()`

Returns the internal encoding used by the escaper

```php
<?php

use Phalcon\Html\Escaper;

$escaper = new Escaper();

echo $escaper->getEncoding();
```

### `normalizeEncoding()`

Utility method that normalizes a string's encoding to UTF-32.

```php
<?php

use Phalcon\Html\Escaper;

$escaper = new Escaper();

echo $escaper->normalizeEncoding('ḂḃĊċḊḋḞḟĠġṀṁ');  
```

### `setEncoding()`

Sets the encoding to be used by the escaper

```php
<?php

use Phalcon\Html\Escaper;

$escaper = new Escaper();

$escaper->setEncoding('utf-8');

echo $escaper->getEncoding(); // 'utf-8'
```

### `setDoubleEncode()`

Sets the escaper to use double encoding or not (default `true`)

```php
<?php

use Phalcon\Html\Escaper;

$escaper = new Escaper();

$escaper->setDoubleEncode(false);
```

### `setFlags(int $flags)`

You can set the quote type to be used by the escaper. This method has been renamed. The old method `setHtmlQuoteType()` will be removed in the future and emit a `@deprecated` warning.

The passed variable is one of the constants that [htmlspecialchars][htmlspecialchars] accepts:

- `ENT_COMPAT`
- `ENT_QUOTES`
- `ENT_NOQUOTES`
- `ENT_IGNORE`
- `ENT_SUBSTITUTE`
- `ENT_DISALLOWED`
- `ENT_HTML401`
- `ENT_XML1`
- `ENT_XHTML`
- `ENT_HTML5`

```php
<?php

use Phalcon\Html\Escaper;

$escaper = new Escaper();

$escaper->setFlags(ENT_XHTML);
```

## Per-Context Escapers

(5.13+)

Each method on [Phalcon\Html\Escaper][escaper] delegates to a dedicated sub-escaper. You can read the current sub-escaper, replace it with a custom subclass, or use it directly without going through the façade.

### Accessing a Sub-Escaper

```php
<?php

use Phalcon\Html\Escaper;

$escaper = new Escaper();

$htmlEscaper = $escaper->getHtmlEscaper();
$attrEscaper = $escaper->getAttributeEscaper();
$cssEscaper  = $escaper->getCssEscaper();
$jsEscaper   = $escaper->getJsEscaper();
$urlEscaper  = $escaper->getUrlEscaper();

echo $htmlEscaper->escape('</title><script>alert(1)</script>');
// &lt;/title&gt;&lt;script&gt;alert(1)&lt;/script&gt;
```

### Swapping a Sub-Escaper

You can replace any single sub-escaper without subclassing the façade. This is useful for adding logging, alternative algorithms, or custom flag handling for one context only.

```php
<?php

namespace MyApp\Escaper;

use Phalcon\Html\Escaper\HtmlEscaper as PhalconHtmlEscaper;

class LoggingHtmlEscaper extends PhalconHtmlEscaper
{
    public function escape(?string $input = null): string
    {
        error_log('Escaping HTML: ' . $input);

        return parent::escape($input);
    }
}
```

```php
<?php

use MyApp\Escaper\LoggingHtmlEscaper;
use Phalcon\Html\Escaper;

$escaper = new Escaper();
$escaper->setHtmlEscaper(new LoggingHtmlEscaper());

echo $escaper->html('<b>hello</b>');
// Logs the input and returns &lt;b&gt;hello&lt;/b&gt;
```

The available accessor pairs are:

| Sub-escaper        | Getter                  | Setter                  |
|--------------------|-------------------------|-------------------------|
| `HtmlEscaper`      | `getHtmlEscaper()`      | `setHtmlEscaper()`      |
| `AttributeEscaper` | `getAttributeEscaper()` | `setAttributeEscaper()` |
| `CssEscaper`       | `getCssEscaper()`       | `setCssEscaper()`       |
| `JsEscaper`        | `getJsEscaper()`        | `setJsEscaper()`        |
| `UrlEscaper`       | `getUrlEscaper()`       | `setUrlEscaper()`       |

### Shared Configuration

Calling `setEncoding()`, `setFlags()`, or `setDoubleEncode()` on the façade fans the value out to every sub-escaper, so the change is applied uniformly:

```php
<?php

use Phalcon\Html\Escaper;

$escaper = new Escaper();

$escaper->setEncoding('utf-8');
$escaper->setFlags(ENT_QUOTES | ENT_HTML5);
$escaper->setDoubleEncode(false);

// All five sub-escapers now share these settings.
```

A sub-escaper that you set after these calls does not get the values.

### Direct Use Without the Façade

Each sub-escaper can be used standalone if you do not need the façade aggregation:

```php
<?php

use Phalcon\Html\Escaper\AttributeEscaper;
use Phalcon\Html\Escaper\CssEscaper;
use Phalcon\Html\Escaper\HtmlEscaper;
use Phalcon\Html\Escaper\JsEscaper;
use Phalcon\Html\Escaper\UrlEscaper;

$html = (new HtmlEscaper())->escape('<b>hi</b>');
$attr = (new AttributeEscaper())->escape('"><h1>Hi');
$css  = (new CssEscaper())->escape(';`(');
$js   = (new JsEscaper())->escape("'; alert(1)");
$url  = (new UrlEscaper())->escape('"><script>alert(1)</script>');
```

## Exceptions

Any exceptions thrown in the Escaper component will be of type [Phalcon\Html\Escaper\Exception][escaper-exception]. It is thrown when the data supplied to the component is not valid. You can use these exceptions to selectively catch exceptions thrown only from this component.

```php
<?php

use Phalcon\Html\Escaper;
use Phalcon\Html\Escaper\Exception;
use Phalcon\Mvc\Controller;

/**
 * @property Escaper $escaper
 */
class IndexController extends Controller
{
    public function index()
    {
        try {
            echo $this->escaper->normalizeEncoding('ḂḃĊċḊḋḞḟĠġṀṁ');  
        } catch (Exception $ex) {
            echo $ex->getMessage();
        }
    }
}
```

## Dependency Injection

If you use the [Phalcon\Di\FactoryDefault][di-factorydefault] container, the [Phalcon\Html\Escaper][escaper] is already registered for you with the name `escaper`.

An example of the registration of the service as well as accessing it is below:

```php
<?php

use Phalcon\Di\Di;
use Phalcon\Html\Escaper;

$container = new Di();

$container->set(
    'escaper',
    function () {
        return new Escaper();
    }
);
```

You can now use the component in a controller (or a component that implements Phalcon\Di\Injectable)

```php
<?php

namespace MyApp;

use Phalcon\Html\Escaper;
use Phalcon\Mvc\Controller;

/**
 * Invoices controller
 *
 * @property Escaper $escaper
 */
class InvoicesController extends Controller
{
    public function indexAction()
    {

    }

    public function saveAction()
    {
        echo $this->escaper->html('The post was correctly saved!');
    }
}
```

## Custom

Phalcon also offers the [Phalcon\Html\Escaper\EscaperInterface][escaper-escaperinterface] which can be implemented in a custom class. The class can offer the escaper functionality you require.

```php
<?php

namespace MyApp\Escaper;

use Phalcon\Html\Escaper\EscaperInterface;

class Custom implements EscaperInterface
{
    public function css(string $css): string
    {
        // ...
    }

    public function html(string $text): string
    {
        // ...
    }

    public function attributes(string $text): string
    {
        // ...
    }

    public function js(string $js): string
    {
        // ...
    }

    public function url(string $url): string
    {
        // ...
    }

    public function getEncoding(): string
    {
        // ...
    }

    public function setEncoding(string $encoding): EscaperInterface
    {
        // ...
    }

    public function setFlags(int $flags): EscaperInterface
    {
        // ...
    }
}
```

[abstract-esc]: https://docs.phalcon.io/5/api/phalcon_html/#htmlescaperabstractescaper
[attr-esc]: https://docs.phalcon.io/5/api/phalcon_html/#htmlescaperattributeescaper
[css-esc]: https://docs.phalcon.io/5/api/phalcon_html/#htmlescapercssescaper
[di-factorydefault]: https://docs.phalcon.io/5/api/phalcon_di/#difactorydefault
[escaper]: https://docs.phalcon.io/5/api/phalcon_html/#htmlescaper
[escaper-escaperinterface]: https://docs.phalcon.io/5/api/phalcon_html/#htmlescaperescaperinterface
[escaper-exception]: https://docs.phalcon.io/5/api/phalcon_html/#htmlescaperexception
[html-esc]: https://docs.phalcon.io/5/api/phalcon_html/#htmlescaperhtmlescaper
[htmlspecialchars]: https://www.php.net/manual/en/function.htmlspecialchars.php
[js-esc]: https://docs.phalcon.io/5/api/phalcon_html/#htmlescaperjsescaper
[mb_detect_encoding]: https://www.php.net/manual/en/function.mb-detect-encoding.php
[mbstring]: https://www.php.net/manual/en/book.mbstring.php
[owasp]: https://www.owasp.org
[url-esc]: https://docs.phalcon.io/5/api/phalcon_html/#htmlescaperurlescaper
[xss]: https://owasp.org/www-community/attacks/xss/
[xss_cheat_sheet]: https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html
[zephir]: https://zephir-lang.com

Source: https://docs.phalcon.io/5/html-escaper/index.mdx
