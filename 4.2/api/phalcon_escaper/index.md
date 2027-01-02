---
title: "Phalcon Escaper"
version: "4.2"
---

> Documentation Index
> Fetch the complete documentation index at: https://docs.phalcon.io/llms.txt
> Use this file to discover all available pages before exploring further.

# Phalcon Escaper

:::info[NOTE]
All classes are prefixed with `Phalcon`
:::

## Escaper 

[Source on GitHub](https://github.com/phalcon/cphalcon/blob/4.2.x/phalcon/Escaper.zep)


-   __Namespace__

    - `Phalcon`

-   __Uses__
    
    - `Phalcon\Escaper\EscaperInterface`

-   __Extends__
    

-   __Implements__
    
    - `EscaperInterface`

Phalcon\Escaper

Escapes different kinds of text securing them. By using this component you
may prevent XSS attacks.

This component only works with UTF-8. The PREG extension needs to be compiled
with UTF-8 support.

```php
$escaper = new \Phalcon\Escaper();

$escaped = $escaper->escapeCss("font-family: <Verdana>");

echo $escaped; // font\2D family\3A \20 \3C Verdana\3E
```


### Properties
```php
/**
 * @var bool
 */
protected $doubleEncode = true;

/**
 * @var string
 */
protected $encoding = utf-8;

/**
 * @var int
 */
protected $flags = 3;

```

## Methods

```php
public function attributes( string $attribute = null ): string;
```
Escapes a HTML attribute string


```php
public function css( string $input ): string;
```
Escape CSS strings by replacing non-alphanumeric chars by their
hexadecimal escaped representation


```php
final public function detectEncoding( string $str ): string | null;
```
Detect the character encoding of a string to be handled by an encoder.
Special-handling for chr(172) and chr(128) to chr(159) which fail to be
detected by mb_detect_encoding()


```php
public function escapeCss( string $css ): string;
```
Escape CSS strings by replacing non-alphanumeric chars by their
hexadecimal escaped representation


```php
public function escapeHtml( string $text = null ): string;
```
Escapes a HTML string. Internally uses htmlspecialchars


```php
public function escapeHtmlAttr( string $attribute = null ): string;
```
Escapes a HTML attribute string


```php
public function escapeJs( string $js ): string;
```
Escape JavaScript strings by replacing non-alphanumeric chars by their
hexadecimal escaped representation


```php
public function escapeUrl( string $url ): string;
```
Escapes a URL. Internally uses rawurlencode


```php
public function getEncoding(): string;
```
Returns the internal encoding used by the escaper


```php
public function getFlags(): int;
```
Returns the current flags for htmlspecialchars


```php
public function html( string $input = null ): string;
```
Escapes a HTML string. Internally uses htmlspecialchars


```php
public function js( string $input ): string;
```
Escape javascript strings by replacing non-alphanumeric chars by their
hexadecimal escaped representation


```php
final public function normalizeEncoding( string $str ): string;
```
Utility to normalize a string's encoding to UTF-32.


```php
public function setDoubleEncode( bool $doubleEncode ): void;
```
Sets the double_encode to be used by the escaper

```php
$escaper->setDoubleEncode(false);
```


```php
public function setEncoding( string $encoding ): void;
```
Sets the encoding to be used by the escaper

```php
$escaper->setEncoding("utf-8");
```


```php
public function setFlags( int $flags ): Escaper;
```
Sets the HTML quoting type for htmlspecialchars

```php
$escaper->setFlags(ENT_XHTML);
```


```php
public function setHtmlQuoteType( int $flags ): void;
```
Sets the HTML quoting type for htmlspecialchars

```php
$escaper->setHtmlQuoteType(ENT_XHTML);
```


```php
public function url( string $url ): string;
```
Escapes a URL. Internally uses rawurlencode






## Escaper\EscaperInterface ![Interface](https://docs.phalcon.io/assets/images/interface-blue.svg) 

[Source on GitHub](https://github.com/phalcon/cphalcon/blob/4.2.x/phalcon/Escaper/EscaperInterface.zep)


-   __Namespace__

    - `Phalcon\Escaper`

-   __Uses__
    

-   __Extends__
    

-   __Implements__
    

Interface for Phalcon\Escaper


## Methods

```php
public function escapeCss( string $css ): string;
```
Escape CSS strings by replacing non-alphanumeric chars by their
hexadecimal representation


```php
public function escapeHtml( string $text ): string;
```
Escapes a HTML string


```php
public function escapeHtmlAttr( string $text ): string;
```
Escapes a HTML attribute string


```php
public function escapeJs( string $js ): string;
```
Escape Javascript strings by replacing non-alphanumeric chars by their
hexadecimal representation


```php
public function escapeUrl( string $url ): string;
```
Escapes a URL. Internally uses rawurlencode


```php
public function getEncoding(): string;
```
Returns the internal encoding used by the escaper


```php
public function setEncoding( string $encoding ): void;
```
Sets the encoding to be used by the escaper


```php
public function setHtmlQuoteType( int $quoteType ): void;
```
Sets the HTML quoting type for htmlspecialchars




## Html\Exception 

[Source on GitHub](https://github.com/phalcon/cphalcon/blob/4.2.x/phalcon/Html/Exception.zep)


-   __Namespace__

    - `Phalcon\Html`

-   __Uses__
    

-   __Extends__
    
    `\Exception`

-   __Implements__
    

Exceptions thrown in Phalcon\Escaper will use this class

Source: https://docs.phalcon.io/4.2/api/phalcon_escaper/index.mdx
