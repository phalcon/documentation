---
title: "Phalcon Http"
version: "4.2"
---

> Documentation Index
> Fetch the complete documentation index at: https://docs.phalcon.io/llms.txt
> Use this file to discover all available pages before exploring further.

# Phalcon Http

:::info[NOTE]
All classes are prefixed with `Phalcon`
:::

## Http\Cookie 

[Source on GitHub](https://github.com/phalcon/cphalcon/blob/4.2.x/phalcon/Http/Cookie.zep)


-   __Namespace__

    - `Phalcon\Http`

-   __Uses__
    
    - `Phalcon\Di\AbstractInjectionAware`
    - `Phalcon\Di\DiInterface`
    - `Phalcon\Encryption\Crypt\CryptInterface`
    - `Phalcon\Encryption\Crypt\Mismatch`
    - `Phalcon\Filter\FilterInterface`
    - `Phalcon\Http\Cookie\CookieInterface`
    - `Phalcon\Http\Cookie\Exception`
    - `Phalcon\Http\Response\Exception`
    - `Phalcon\Session\ManagerInterface`

-   __Extends__
    
    `AbstractInjectionAware`

-   __Implements__
    
    - `CookieInterface`

Provide OO wrappers to manage a HTTP cookie.


### Properties
```php
/**
 * @var string
 */
protected $domain;

/**
 * @var int
 */
protected $expire;

//
protected $filter;

/**
 * @var bool
 */
protected $httpOnly;

/**
 * @var string
 */
protected $name;

/**
 * @var array
 */
protected $options;

/**
 * @var string
 */
protected $path;

/**
 * @var bool
 */
protected $read = false;

/**
 * @var bool
 */
protected $restored = false;

/**
 * @var bool
 */
protected $secure;

/**
 * The cookie's sign key.
 *
 * @var string|null
 */
protected $signKey;

/**
 * @var bool
 */
protected $useEncryption = false;

/**
 * @var mixed
 */
protected $value;

```

### Methods

```php
public function __construct( string $name, mixed $value = null, int $expire = int, string $path = string, bool $secure = null, string $domain = null, bool $httpOnly = bool, array $options = [] );
```
Phalcon\Http\Cookie constructor.


```php
public function __toString(): string;
```
Magic __toString method converts the cookie's value to string


```php
public function delete();
```
Deletes the cookie by setting an expire time in the past


```php
public function getDomain(): string;
```
Returns the domain that the cookie is available to


```php
public function getExpiration(): string;
```
Returns the current expiration time


```php
public function getHttpOnly(): bool;
```
Returns if the cookie is accessible only through the HTTP protocol


```php
public function getName(): string;
```
Returns the current cookie's name


```php
public function getOptions(): array;
```
Returns the current cookie's options


```php
public function getPath(): string;
```
Returns the current cookie's path


```php
public function getSecure(): bool;
```
Returns whether the cookie must only be sent when the connection is
secure (HTTPS)


```php
public function getValue( mixed $filters = null, mixed $defaultValue = null ): mixed;
```
Returns the cookie's value.


```php
public function isUsingEncryption(): bool;
```
Check if the cookie is using implicit encryption


```php
public function restore(): CookieInterface;
```
Reads the cookie-related info from the SESSION to restore the cookie as
it was set.

This method is automatically called internally so normally you don't
need to call it.


```php
public function send(): CookieInterface;
```
Sends the cookie to the HTTP client.

Stores the cookie definition in session.


```php
public function setDomain( string $domain ): CookieInterface;
```
Sets the domain that the cookie is available to


```php
public function setExpiration( int $expire ): CookieInterface;
```
Sets the cookie's expiration time


```php
public function setHttpOnly( bool $httpOnly ): CookieInterface;
```
Sets if the cookie is accessible only through the HTTP protocol


```php
public function setOptions( array $options ): CookieInterface;
```
Sets the cookie's options


```php
public function setPath( string $path ): CookieInterface;
```
Sets the cookie's path


```php
public function setSecure( bool $secure ): CookieInterface;
```
Sets if the cookie must only be sent when the connection is secure (HTTPS)


```php
public function setSignKey( string $signKey = null ): CookieInterface;
```
Sets the cookie's sign key.

The `$signKey` MUST be at least 32 characters long
and generated using a cryptographically secure pseudo random generator.

Use NULL to disable cookie signing.


```php
public function setValue( mixed $value ): CookieInterface;
```
Sets the cookie's value


```php
public function useEncryption( bool $useEncryption ): CookieInterface;
```
Sets if the cookie must be encrypted/decrypted automatically


```php
protected function assertSignKeyIsLongEnough( string $signKey ): void;
```
Assert the cookie's key is enough long.

@throws \Phalcon\Http\Cookie\Exception




## Http\Cookie\CookieInterface ![Interface](https://docs.phalcon.io/assets/images/interface-blue.svg) 

[Source on GitHub](https://github.com/phalcon/cphalcon/blob/4.2.x/phalcon/Http/Cookie/CookieInterface.zep)


-   __Namespace__

    - `Phalcon\Http\Cookie`

-   __Uses__
    

-   __Extends__
    

-   __Implements__
    

Interface for Phalcon\Http\Cookie


### Methods

```php
public function delete();
```
Deletes the cookie


```php
public function getDomain(): string;
```
Returns the domain that the cookie is available to


```php
public function getExpiration(): string;
```
Returns the current expiration time


```php
public function getHttpOnly(): bool;
```
Returns if the cookie is accessible only through the HTTP protocol


```php
public function getName(): string;
```
Returns the current cookie's name


```php
public function getOptions(): array;
```
Returns the current cookie's options


```php
public function getPath(): string;
```
Returns the current cookie's path


```php
public function getSecure(): bool;
```
Returns whether the cookie must only be sent when the connection is
secure (HTTPS)


```php
public function getValue( mixed $filters = null, mixed $defaultValue = null ): mixed;
```
Returns the cookie's value.


```php
public function isUsingEncryption(): bool;
```
Check if the cookie is using implicit encryption


```php
public function send(): CookieInterface;
```
Sends the cookie to the HTTP client


```php
public function setDomain( string $domain ): CookieInterface;
```
Sets the domain that the cookie is available to


```php
public function setExpiration( int $expire ): CookieInterface;
```
Sets the cookie's expiration time


```php
public function setHttpOnly( bool $httpOnly ): CookieInterface;
```
Sets if the cookie is accessible only through the HTTP protocol


```php
public function setOptions( array $options ): CookieInterface;
```
Sets the cookie's options


```php
public function setPath( string $path ): CookieInterface;
```
Sets the cookie's expiration time


```php
public function setSecure( bool $secure ): CookieInterface;
```
Sets if the cookie must only be sent when the connection is secure
(HTTPS)


```php
public function setValue( mixed $value ): CookieInterface;
```
Sets the cookie's value


```php
public function useEncryption( bool $useEncryption ): CookieInterface;
```
Sets if the cookie must be encrypted/decrypted automatically




## Http\Cookie\Exception 

[Source on GitHub](https://github.com/phalcon/cphalcon/blob/4.2.x/phalcon/Http/Cookie/Exception.zep)


-   __Namespace__

    - `Phalcon\Http\Cookie`

-   __Uses__
    

-   __Extends__
    
    `\Exception`

-   __Implements__
    

Phalcon\Http\Cookie\Exception

Exceptions thrown in Phalcon\Http\Cookie will use this class.



## Http\Message\AbstractCommon ![Abstract](https://docs.phalcon.io/assets/images/abstract-green.svg) 

[Source on GitHub](https://github.com/phalcon/cphalcon/blob/4.2.x/phalcon/Http/Message/AbstractCommon.zep)

-   __Namespace__

    - `Phalcon\Http\Message`

-   __Uses__
    
    - `Phalcon\Http\Message`
    - `Phalcon\Http\Message\Exception\InvalidArgumentException`
    
-   __Extends__
    

-   __Implements__
    

Common methods


### Methods

```php
final protected function checkStringParameter( mixed $element ): void;
```
Checks the element passed if it is a string


```php
final protected function cloneInstance( mixed $element, string $property ): mixed;
```
Returns a new instance having set the parameter


```php
final protected function processWith( mixed $element, string $property ): mixed;
```
Checks the element passed; assigns it to the property and returns a
clone of the object back




## Http\Message\AbstractMessage ![Abstract](https://docs.phalcon.io/assets/images/abstract-green.svg) 

[Source on GitHub](https://github.com/phalcon/cphalcon/blob/4.2.x/phalcon/Http/Message/AbstractMessage.zep)

-   __Namespace__

    - `Phalcon\Http\Message`

-   __Uses__
    
    - `Phalcon\Collection`
    - `Phalcon\Collection\CollectionInterface`
    - `Phalcon\Http\Message\Exception\InvalidArgumentException`
    - `Psr\Http\Message\StreamInterface`
    - `Psr\Http\Message\UriInterface`
    
-   __Extends__
    
    - `AbstractCommon`
    
-   __Implements__


Message methods


### Properties
```php
/**
 * Gets the body of the message.
 *
 * @var StreamInterface
 */
protected $body;

/**
 * @var Collection|CollectionInterface
 */
protected $headers;

/**
 * Retrieves the HTTP protocol version as a string.
 *
 * The string MUST contain only the HTTP version number (e.g., '1.1',
 * '1.0').
 *
 * @return string HTTP protocol version.
 *
 * @var string
 */
protected $protocolVersion = 1.1;

/**
 * Retrieves the URI instance.
 *
 * This method MUST return a UriInterface instance.
 *
 * @see https://tools.ietf.org/html/rfc3986#section-4.3
 *
 * @var UriInterface
 */
protected $uri;

```

### Methods

```php
public function getBody(): StreamInterface
```



```php
public function getHeader( mixed $name ): array;
```
Retrieves a message header value by the given case-insensitive name.

This method returns an array of all the header values of the given
case-insensitive header name.

If the header does not appear in the message, this method MUST return an
empty array.


```php
public function getHeaderLine( mixed $name ): string;
```
Retrieves a comma-separated string of the values for a single header.

This method returns all of the header values of the given
case-insensitive header name as a string concatenated together using
a comma.

NOTE: Not all header values may be appropriately represented using
comma concatenation. For such headers, use getHeader() instead
and supply your own delimiter when concatenating.

If the header does not appear in the message, this method MUST return
an empty string.


```php
public function getHeaders(): array;
```
Retrieves all message header values.

The keys represent the header name as it will be sent over the wire, and
each value is an array of strings associated with the header.

// Represent the headers as a string
foreach (\$message->getHeaders() as \$name => \$values) \{
echo \$name . ': ' . implode(', ', \$values);
}

// Emit headers iteratively:
foreach (\$message->getHeaders() as \$name => \$values) \{
foreach (\$values as \$value) \{
header(sprintf('%s: %s', \$name, \$value), false);
}
}

While header names are not case-sensitive, getHeaders() will preserve the
exact case in which headers were originally specified.


```php
public function getProtocolVersion(): string
```



```php
public function getUri(): UriInterface
```



```php
public function hasHeader( mixed $name ): bool;
```
Checks if a header exists by the given case-insensitive name.


```php
public function withAddedHeader( mixed $name, mixed $value ): mixed;
```
Return an instance with the specified header appended with the given
value.

Existing values for the specified header will be maintained. The new
value(s) will be appended to the existing list. If the header did not
exist previously, it will be added.

This method MUST be implemented in such a way as to retain the
immutability of the message, and MUST return an instance that has the
new header and/or value.


```php
public function withBody( StreamInterface $body ): mixed;
```
Return an instance with the specified message body.

The body MUST be a StreamInterface object.

This method MUST be implemented in such a way as to retain the
immutability of the message, and MUST return a new instance that has the
new body stream.


```php
public function withHeader( mixed $name, mixed $value ): mixed;
```
Return an instance with the provided value replacing the specified
header.

While header names are case-insensitive, the casing of the header will
be preserved by this function, and returned from getHeaders().

This method MUST be implemented in such a way as to retain the
immutability of the message, and MUST return an instance that has the
new and/or updated header and value.


```php
public function withProtocolVersion( mixed $version ): mixed;
```
Return an instance with the specified HTTP protocol version.

The version string MUST contain only the HTTP version number (e.g.,
'1.1', '1.0').

This method MUST be implemented in such a way as to retain the
immutability of the message, and MUST return an instance that has the
new protocol version.


```php
public function withoutHeader( mixed $name ): mixed;
```
Return an instance without the specified header.

Header resolution MUST be done without case-sensitivity.

This method MUST be implemented in such a way as to retain the
immutability of the message, and MUST return an instance that removes
the named header.


```php
final protected function checkHeaderHost( CollectionInterface $collection ): CollectionInterface;
```
Ensure Host is the first header.

@see: https://tools.ietf.org/html/rfc7230#section-5.4


```php
final protected function checkHeaderName( mixed $name ): void;
```
Check the name of the header. Throw exception if not valid

@see https://tools.ietf.org/html/rfc7230#section-3.2


```php
final protected function checkHeaderValue( mixed $value ): void;
```
Validates a header value

Most HTTP header field values are defined using common syntax
components (token, quoted-string, and comment) separated by
whitespace or specific delimiting characters.  Delimiters are chosen
from the set of US-ASCII visual characters not allowed in a token
(DQUOTE and '(),/:;&lt;=>?@[\]\{\}').

token          = 1\*tchar

tchar          = '!' / '#' / '\$' / '%' / '&' / ''' / '\*'
/ '+' / '-' / '.' / '^' / '\_' / '\`' / '|' / '\~'
/ DIGIT / ALPHA
; any VCHAR, except delimiters

A string of text is parsed as a single value if it is quoted using
double-quote marks.

quoted-string  = DQUOTE( qdtext / quoted-pair ) DQUOTE
qdtext         = HTAB / SP /%x21 / %x23-5B / %x5D-7E / obs-text
obs-text       = %x80-FF

Comments can be included in some HTTP header fields by surrounding
the comment text with parentheses.  Comments are only allowed in
fields containing 'comment' as part of their field value definition.

comment        = '('( ctext / quoted-pair / comment ) ')'
ctext          = HTAB / SP / %x21-27 / %x2A-5B / %x5D-7E / obs-text

The backslash octet ('\') can be used as a single-octet quoting
mechanism within quoted-string and comment constructs.  Recipients
that process the value of a quoted-string MUST handle a quoted-pair
as if it were replaced by the octet following the backslash.

quoted-pair    = '' ( HTAB / SP / VCHAR / obs-text )

A sender SHOULD NOT generate a quoted-pair in a quoted-string except
where necessary to quote DQUOTE and backslash octets occurring within
that string.  A sender SHOULD NOT generate a quoted-pair in a comment
except where necessary to quote parentheses ['(' and ')'] and
backslash octets occurring within that comment.

@see https://tools.ietf.org/html/rfc7230#section-3.2.6


```php
final protected function getHeaderValue( mixed $values ): array;
```
Returns the header values checked for validity


```php
final protected function getUriHost( UriInterface $uri ): string;
```
Return the host and if applicable the port


```php
final protected function populateHeaderCollection( array $headers ): CollectionInterface;
```
Populates the header collection


```php
final protected function processBody( mixed $body = string, string $mode = string ): StreamInterface;
```
Set a valid stream


```php
final protected function processHeaders( mixed $headers ): CollectionInterface;
```
Sets the headers


```php
final protected function processProtocol( mixed $protocol = string ): string;
```
Checks the protocol



## Http\Message\AbstractRequest ![Abstract](https://docs.phalcon.io/assets/images/abstract-green.svg) 

[Source on GitHub](https://github.com/phalcon/cphalcon/blob/4.2.x/phalcon/Http/Message/AbstractRequest.zep)

-   __Namespace__

    - `Phalcon\Http\Message`

-   __Uses__
    
    - `Phalcon\Http\Message\Exception\InvalidArgumentException`
    - `Psr\Http\Message\UriInterface`
    
-   __Extends__
    
    - `AbstractMessage`
    
-   __Implements__

Request methods


### Properties
```php
/**
 * Retrieves the HTTP method of the request.
 *
 * @var string
 */
protected $method = 'GET';

/**
 * The request-target, if it has been provided or calculated.
 *
 * @var null|string
 */
protected $requestTarget;

/**
 * Retrieves the URI instance.
 *
 * This method MUST return a UriInterface instance.
 *
 * @see https://tools.ietf.org/html/rfc3986#section-4.3
 *
 * @var UriInterface
 */
protected $uri;

```

### Methods

```php
public function getMethod(): string
```



```php
public function getRequestTarget(): string;
```
Retrieves the message's request target.

Retrieves the message's request-target either as it will appear (for
clients), as it appeared at request (for servers), or as it was
specified for the instance (see withRequestTarget()).

In most cases, this will be the origin-form of the composed URI, unless a
value was provided to the concrete implementation (see
withRequestTarget() below).


```php
public function getUri(): UriInterface
```



```php
public function withMethod( mixed $method ): mixed;
```
Return an instance with the provided HTTP method.

While HTTP method names are typically all uppercase characters, HTTP
method names are case-sensitive and thus implementations SHOULD NOT
modify the given string.

This method MUST be implemented in such a way as to retain the
immutability of the message, and MUST return an instance that has the
changed request method.


```php
public function withRequestTarget( mixed $requestTarget ): mixed;
```
Return an instance with the specific request-target.

If the request needs a non-origin-form request-target — e.g., for
specifying an absolute-form, authority-form, or asterisk-form —
this method may be used to create an instance with the specified
request-target, verbatim.

This method MUST be implemented in such a way as to retain the
immutability of the message, and MUST return an instance that has the
changed request target.

@see https://tools.ietf.org/html/rfc7230#section-5.3 (for the various
    request-target forms allowed in request messages)


```php
public function withUri( UriInterface $uri, mixed $preserveHost = bool ): mixed;
```
Returns an instance with the provided URI.

This method MUST update the Host header of the returned request by
default if the URI contains a host component. If the URI does not
contain a host component, any pre-existing Host header MUST be carried
over to the returned request.

You can opt-in to preserving the original state of the Host header by
setting `$preserveHost` to `true`. When `$preserveHost` is set to
`true`, this method interacts with the Host header in the following
ways:

- If the Host header is missing or empty, and the new URI contains
  a host component, this method MUST update the Host header in the
  returned request.
- If the Host header is missing or empty, and the new URI does not
contain a host component, this method MUST NOT update the Host header in
the returned request.
- If a Host header is present and non-empty, this method MUST NOT update
  the Host header in the returned request.

This method MUST be implemented in such a way as to retain the
immutability of the message, and MUST return an instance that has the
new UriInterface instance.

@see https://tools.ietf.org/html/rfc3986#section-4.3


```php
final protected function processMethod( mixed $method = string ): string;
```
Check the method


```php
final protected function processUri( mixed $uri ): UriInterface;
```
Sets a valid Uri




## Http\Message\Exception\InvalidArgumentException

[Source on GitHub](https://github.com/phalcon/cphalcon/blob/4.2.x/phalcon/Http/Message/Exception/InvalidArgumentException.zep)

-   __Namespace__

    - `Phalcon\Http\Message\Exception`

-   __Uses__
    
    - `Throwable`
    
-   __Extends__
    
    - `InvalidArgumentException`

-   __Implements__

    - `Throwable`
    

## Http\Message\Request ![Final](https://docs.phalcon.io/assets/images/final-red.svg) 

[Source on GitHub](https://github.com/phalcon/cphalcon/blob/4.2.x/phalcon/Http/Message/Request.zep)

-   __Namespace__

    - `Phalcon\Http\Message`

-   __Uses__
    
    - `Phalcon\Http\Message\Stream\Input`
    - `Phalcon\Http\Message\AbstractRequest`
    - `Psr\Http\Message\RequestInterface`
    - `Psr\Http\Message\StreamInterface`
    - `Psr\Http\Message\UriInterface`
    
-   __Extends__
    
    - `AbstractRequest`
    
-   __Implements__

    - `RequestInterface`

PSR-7 Request


### Methods

```php
public function __construct( string $method = string, mixed $uri = null, mixed $body = string, mixed $headers = [] );
```
Request constructor.



## Http\Message\RequestFactory ![Final](https://docs.phalcon.io/assets/images/final-red.svg) 

[Source on GitHub](https://github.com/phalcon/cphalcon/blob/4.2.x/phalcon/Http/Message/RequestFactory.zep)

-   __Namespace__

    - `Phalcon\Http\Message`

-   __Uses__
    
    - `Psr\Http\Message\RequestInterface`
    - `Psr\Http\Message\RequestFactoryInterface`    
    - `Psr\Http\Message\UriInterface`
    
-   __Extends__
    
    
-   __Implements__

    - `RequestFactoryInterface`
    

PSR-17 RequestFactory


### Methods

```php
public function createRequest( string $method, mixed $uri ): RequestInterface;
```
Create a new request.



## Http\Message\Response ![Final](https://docs.phalcon.io/assets/images/final-red.svg) 

[Source on GitHub](https://github.com/phalcon/cphalcon/blob/4.2.x/phalcon/Http/Message/Response.zep)

-   __Namespace__

    - `Phalcon\Http\Message`

-   __Uses__
    
    - `Phalcon\Helper\Number`
    - `Phalcon\Http\Message\AbstractMessage`
    - `Phalcon\Http\Message\Exception\InvalidArgumentException`
    - `Psr\Http\Message\ResponseInterface`
    
-   __Extends__
    
    - `AbstractMessage`
    
-   __Implements__

    - `ResponseInterface`


PSR-7 Response


### Properties
```php
/**
 * Gets the response reason phrase associated with the status code.
 *
 * Because a reason phrase is not a required element in a response
 * status line, the reason phrase value MAY be empty. Implementations MAY
 * choose to return the default RFC 7231 recommended reason phrase (or
 * those
 * listed in the IANA HTTP Status Code Registry) for the response's
 * status code.
 *
 * @see https://tools.ietf.org/html/rfc7231#section-6
 * @see https://www.iana.org/assignments/http-status-codes/http-status-codes.xhtml
 *
 * @var string
 */
protected $reasonPhrase = '';

/**
 * Gets the response status code.
 *
 * The status code is a 3-digit integer result code of the server's attempt
 * to understand and satisfy the request.
 *
 * @var int
 */
protected $statusCode = 200;

```

### Methods

```php
public function __construct( mixed $body = string, int $code = int, array $headers = [] );
```
Response constructor.


```php
public function getReasonPhrase(): string
```



```php
public function getStatusCode(): int
```



```php
public function withStatus( mixed $code, mixed $reasonPhrase = string ): Response;
```
Return an instance with the specified status code and, optionally,
reason phrase.

If no reason phrase is specified, implementations MAY choose to default
to the RFC 7231 or IANA recommended reason phrase for the response's
status code.

This method MUST be implemented in such a way as to retain the
immutability of the message, and MUST return an instance that has the
updated status and reason phrase.

@see https://tools.ietf.org/html/rfc7231#section-6
@see https://www.iana.org/assignments/http-status-codes/http-status-codes.xhtml


```php
protected function getPhrases(): array;
```
Returns the list of status codes available


```php
protected function processCode( mixed $code, mixed $phrase = string ): void;
```
Set a valid status code and phrase




## Http\Message\ResponseFactory ![Final](https://docs.phalcon.io/assets/images/final-red.svg) 

[Source on GitHub](https://github.com/phalcon/cphalcon/blob/4.2.x/phalcon/Http/Message/ResponseFactory.zep)

-   __Namespace__

    - `Phalcon\Http\Message`

-   __Uses__
    
    - `Psr\Http\Message\ResponseInterface`
    - `Psr\Http\Message\ResponseFactoryInterface`
    
-   __Extends__
    
-   __Implements__

    - `ResponseFactoryInterface`


PSR-17 ResponseFactory


### Methods

```php
public function createResponse( int $code = int, string $reasonPhrase = string ): ResponseInterface;
```
Create a new response.



## Http\Message\ServerRequest ![Final](https://docs.phalcon.io/assets/images/final-red.svg) 

[Source on GitHub](https://github.com/phalcon/cphalcon/blob/4.2.x/phalcon/Http/Message/ServerRequest.zep)

-   __Namespace__

    - `Phalcon\Http\Message`

-   __Uses__
    
    - `Phalcon\Collection`
    - `Phalcon\Collection\CollectionInterface`
    - `Phalcon\Http\Message\Exception\InvalidArgumentException`
    - `Phalcon\Http\Message\Stream\Input`
    - `Psr\Http\Message\ServerRequestInterface`
    - `Psr\Http\Message\StreamInterface`
    - `Psr\Http\Message\UploadedFileInterface`
    - `Psr\Http\Message\UriInterface`
    
-   __Extends__

    - `AbstractRequest
    
-   __Implements__

    - `ServerRequestInterface`


PSR-7 ServerRequest


### Properties
```php
/**
 * @var Collection|CollectionInterface
 */
protected $attributes;

/**
 * Retrieve cookies.
 *
 * Retrieves cookies sent by the client to the server.
 *
 * The data MUST be compatible with the structure of the $_COOKIE
 * superglobal.
 *
 * @var array
 */
protected $cookieParams;

/**
 * Retrieve any parameters provided in the request body.
 *
 * If the request Content-Type is either application/x-www-form-urlencoded
 * or multipart/form-data, and the request method is POST, this method MUST
 * return the contents of $_POST.
 *
 * Otherwise, this method may return any results of deserializing
 * the request body content; as parsing returns structured content, the
 * potential types MUST be arrays or objects only. A null value indicates
 * the absence of body content.
 *
 * @var mixed
 */
protected $parsedBody;

/**
 * Retrieve query string arguments.
 *
 * Retrieves the deserialized query string arguments, if any.
 *
 * Note: the query params might not be in sync with the URI or server
 * params. If you need to ensure you are only getting the original
 * values, you may need to parse the query string from
 * `getUri()->getQuery()` or from the `QUERY_STRING` server param.
 *
 * @var array
 */
protected $queryParams;

/**
 * Retrieve server parameters.
 *
 * Retrieves data related to the incoming request environment,
 * typically derived from PHP's $_SERVER superglobal. The data IS NOT
 * REQUIRED to originate from $_SERVER.
 *
 * @var array
 */
protected $serverParams;

/**
 * Retrieve normalized file upload data.
 *
 * This method returns upload metadata in a normalized tree, with each leaf
 * an instance of Psr\Http\Message\UploadedFileInterface.
 *
 * These values MAY be prepared from $_FILES or the message body during
 * instantiation, or MAY be injected via withUploadedFiles().
 *
 * @var array
 */
protected $uploadedFiles;

```

### Methods

```php
public function __construct( string $method = string, mixed $uri = null, array $serverParams = [], mixed $body = string, mixed $headers = [], array $cookies = [], array $queryParams = [], array $uploadFiles = [], mixed $parsedBody = null, string $protocol = string );
```
ServerRequest constructor.


```php
public function getAttribute( mixed $name, mixed $defaultValue = null ): mixed;
```
Retrieve a single derived request attribute.

Retrieves a single derived request attribute as described in
getAttributes(). If the attribute has not been previously set, returns
the default value as provided.

This method obviates the need for a hasAttribute() method, as it allows
specifying a default value to return if the attribute is not found.


```php
public function getAttributes(): array;
```
Retrieve attributes derived from the request.

The request 'attributes' may be used to allow injection of any
parameters derived from the request: e.g., the results of path
match operations; the results of decrypting cookies; the results of
deserializing non-form-encoded message bodies; etc. Attributes
will be application and request specific, and CAN be mutable.


```php
public function getCookieParams(): array
```



```php
public function getParsedBody(): mixed
```



```php
public function getQueryParams(): array
```



```php
public function getServerParams(): array
```



```php
public function getUploadedFiles(): array
```



```php
public function withAttribute( mixed $name, mixed $value ): ServerRequest;
```
Return an instance with the specified derived request attribute.

This method allows setting a single derived request attribute as
described in getAttributes().

This method MUST be implemented in such a way as to retain the
immutability of the message, and MUST return an instance that has the
updated attribute.


```php
public function withCookieParams( array $cookies ): ServerRequest;
```
Return an instance with the specified cookies.

The data IS NOT REQUIRED to come from the $_COOKIE superglobal, but MUST
be compatible with the structure of $_COOKIE. Typically, this data will
be injected at instantiation.

This method MUST NOT update the related Cookie header of the request
instance, nor related values in the server params.

This method MUST be implemented in such a way as to retain the
immutability of the message, and MUST return an instance that has the
updated cookie values.


```php
public function withParsedBody( mixed $data ): ServerRequest;
```
Return an instance with the specified body parameters.

These MAY be injected during instantiation.

If the request Content-Type is either application/x-www-form-urlencoded
or multipart/form-data, and the request method is POST, use this method
ONLY to inject the contents of $_POST.

The data IS NOT REQUIRED to come from $_POST, but MUST be the results of
deserializing the request body content. Deserialization/parsing returns
structured data, and, as such, this method ONLY accepts arrays or
objects, or a null value if nothing was available to parse.

As an example, if content negotiation determines that the request data
is a JSON payload, this method could be used to create a request
instance with the deserialized parameters.

This method MUST be implemented in such a way as to retain the
immutability of the message, and MUST return an instance that has the
updated body parameters.


```php
public function withQueryParams( array $query ): ServerRequest;
```
Return an instance with the specified query string arguments.

These values SHOULD remain immutable over the course of the incoming
request. They MAY be injected during instantiation, such as from PHP's
$_GET superglobal, or MAY be derived from some other value such as the
URI. In cases where the arguments are parsed from the URI, the data
MUST be compatible with what PHP's parse_str() would return for
purposes of how duplicate query parameters are handled, and how nested
sets are handled.

Setting query string arguments MUST NOT change the URI stored by the
request, nor the values in the server params.

This method MUST be implemented in such a way as to retain the
immutability of the message, and MUST return an instance that has the
updated query string arguments.


```php
public function withUploadedFiles( array $uploadedFiles ): ServerRequest;
```
Create a new instance with the specified uploaded files.

This method MUST be implemented in such a way as to retain the
immutability of the message, and MUST return an instance that has the
updated body parameters.


```php
public function withoutAttribute( mixed $name ): ServerRequest;
```
Return an instance that removes the specified derived request attribute.

This method allows removing a single derived request attribute as
described in getAttributes().

This method MUST be implemented in such a way as to retain the
immutability of the message, and MUST return an instance that removes
the attribute.



## Http\Message\ServerRequestFactory ![Final](https://docs.phalcon.io/assets/images/final-red.svg) 

[Source on GitHub](https://github.com/phalcon/cphalcon/blob/4.2.x/phalcon/Http/Message/ServerRequestFactory.zep)

-   __Namespace__

    - `Phalcon\Http\Message`

-   __Uses__
    
    - `Phalcon\Collection`
    - `Phalcon\Collection\CollectionInterface`
    - `Phalcon\Helper\Arr`
    - `Phalcon\Http\Message\Exception\InvalidArgumentException`
    - `Psr\Http\Message\ServerRequestFactoryInterface`
    - `Psr\Http\Message\ServerRequestInterface`
    - `Psr\Http\Message\UploadedFileInterface`
    - `Psr\Http\Message\UriInterface`
    
-   __Extends__

    
-   __Implements__

    - `ServerRequestFactoryInterface`


PSR-17 ServerRequestFactory


### Methods

```php
public function createServerRequest( string $method, mixed $uri, array $serverParams = [] ): ServerRequestInterface;
```
Create a new server request.

Note that server-params are taken precisely as given - no
parsing/processing of the given values is performed, and, in particular,
no attempt is made to determine the HTTP method or URI, which must be
provided explicitly.


```php
public function load( array $server = null, array $get = null, array $post = null, array $cookies = null, array $files = null ): ServerRequest;
```
Create a request from the supplied superglobal values.

If any argument is not supplied, the corresponding superglobal value will
be used.


```php
protected function getHeaders();
```
Returns the apache_request_headers if it exists




## Http\Message\Stream

[Source on GitHub](https://github.com/phalcon/cphalcon/blob/4.2.x/phalcon/Http/Message/Stream.zep)

-   __Namespace__

    - `Phalcon\Http\Message`

-   __Uses__
    
    - `Exception`
    - `Phalcon\Helper\Arr`
    - `Psr\Http\Message\StreamInterface`
    - `RuntimeException`
    
-   __Extends__

    
-   __Implements__

    - `StreamInterface`

PSR-7 Stream


### Properties
```php
/**
 * @var resource | null
 */
protected $handle;

/**
 * @var resource | string
 */
protected $stream;

```

### Methods

```php
public function __construct( mixed $stream, string $mode = string );
```
Stream constructor.


```php
public function __destruct();
```
Closes the stream when the destructed.


```php
public function __toString(): string;
```
Reads all data from the stream into a string, from the beginning to end.

This method MUST attempt to seek to the beginning of the stream before
reading data and read the stream until the end is reached.

Warning: This could attempt to load a large amount of data into memory.

This method MUST NOT raise an exception in order to conform with PHP's
string casting operations.

@see https://php.net/manual/en/language.oop5.magic.php#object.tostring


```php
public function close(): void;
```
Closes the stream and any underlying resources.


```php
public function detach(): resource | null;
```
Separates any underlying resources from the stream.

After the stream has been detached, the stream is in an unusable state.


```php
public function eof(): bool;
```
Returns true if the stream is at the end of the stream.


```php
public function getContents(): string;
```
Returns the remaining contents in a string


```php
public function getMetadata( mixed $key = null );
```
Get stream metadata as an associative array or retrieve a specific key.

The keys returned are identical to the keys returned from PHP's
stream_get_meta_data() function.


```php
public function getSize(): null | int;
```
Get the size of the stream if known.


```php
public function isReadable(): bool;
```
Returns whether or not the stream is readable.


```php
public function isSeekable(): bool;
```
Returns whether or not the stream is seekable.


```php
public function isWritable(): bool;
```
Returns whether or not the stream is writable.


```php
public function read( mixed $length ): string;
```
Read data from the stream.


```php
public function rewind(): void;
```
Seek to the beginning of the stream.

If the stream is not seekable, this method will raise an exception;
otherwise, it will perform a seek(0).


```php
public function seek( mixed $offset, mixed $whence = int ): void;
```
Seek to a position in the stream.


```php
public function setStream( mixed $stream, string $mode = string ): void;
```
Sets the stream - existing instance


```php
public function tell(): int;
```
Returns the current position of the file read/write pointer


```php
public function write( mixed $data ): int;
```
Write data to the stream.



## Http\Message\Stream\Input

[Source on GitHub](https://github.com/phalcon/cphalcon/blob/4.2.x/phalcon/Http/Message/Stream/Input.zep)

-   __Namespace__

    - `Phalcon\Http\Message\Stream`

-   __Uses__
    
    - `Phalcon\Http\Message\Stream`
    
-   __Extends__

    - `Stream`
    
-   __Implements__


Describes a data stream from "php://input"

Typically, an instance will wrap a PHP stream; this interface provides
a wrapper around the most common operations, including serialization of
the entire stream to a string.


### Properties
```php
/**
 * @var string
 */
private data = '';

/**
 * @var bool
 */
private $eof = false;

```

### Methods

```php
public function __construct();
```
Input constructor.


```php
public function __toString(): string;
```
Reads all data from the stream into a string, from the beginning to end.

This method MUST attempt to seek to the beginning of the stream before
reading data and read the stream until the end is reached.

Warning: This could attempt to load a large amount of data into memory.

This method MUST NOT raise an exception in order to conform with PHP's
string casting operations.

@see https://php.net/manual/en/language.oop5.magic.php#object.tostring


```php
public function getContents( int $length = int ): string;
```
Returns the remaining contents in a string

@throws RuntimeException if unable to read.
@throws RuntimeException if error occurs while reading.


```php
public function isWritable(): bool;
```
Returns whether or not the stream is writeable.


```php
public function read( mixed $length ): string;
```
Read data from the stream.



## Http\Message\Stream\Memory

[Source on GitHub](https://github.com/phalcon/cphalcon/blob/4.2.x/phalcon/Http/Message/Stream/Memory.zep)

-   __Namespace__

    - `Phalcon\Http\Message\Stream`

-   __Uses__
    
    - `Phalcon\Http\Message\Stream`
    
-   __Extends__

    - `Stream`
    
-   __Implements__


Describes a data stream from "php://memory"

Typically, an instance will wrap a PHP stream; this interface provides
a wrapper around the most common operations, including serialization of
the entire stream to a string.


### Methods

```php
public function __construct( mixed $mode = string );
```
Constructor



## Http\Message\Stream\Temp

[Source on GitHub](https://github.com/phalcon/cphalcon/blob/4.2.x/phalcon/Http/Message/Stream/Temp.zep)

-   __Namespace__

    - `Phalcon\Http\Message\Stream`

-   __Uses__
    
    - `Phalcon\Http\Message\Stream`
    
-   __Extends__

    - `Stream`
    
-   __Implements__


Describes a data stream from "php://temp"

Typically, an instance will wrap a PHP stream; this interface provides
a wrapper around the most common operations, including serialization of
the entire stream to a string.


### Methods

```php
public function __construct( mixed $mode = string );
```
Constructor




## Http\Message\StreamFactory

[Source on GitHub](https://github.com/phalcon/cphalcon/blob/4.2.x/phalcon/Http/Message/StreamFactory.zep)

-   __Namespace__

    - `Phalcon\Http\Message`

-   __Uses__
    
    - `Phalcon\Http\Message\Exception\InvalidArgumentException`
    - `Psr\Http\Message\StreamFactoryInterface`
    - `Psr\Http\Message\StreamInterface`
    
-   __Extends__

    
-   __Implements__

    - `StreamFactoryInterface`


PSR-17 StreamFactory


### Methods

```php
public function createStream( string $content = string ): StreamInterface;
```
Create a new stream from a string.

The stream SHOULD be created with a temporary resource.


```php
public function createStreamFromFile( string $filename, string $mode = string ): StreamInterface;
```
Create a stream from an existing file.

The file MUST be opened using the given mode, which may be any mode
supported by the `fopen` function.

The `$filename` MAY be any string supported by `fopen()`.


```php
public function createStreamFromResource( mixed $phpResource ): StreamInterface;
```
Create a new stream from an existing resource.

The stream MUST be readable and may be writable.



## Http\Message\UploadedFile ![Final](https://docs.phalcon.io/assets/images/final-red.svg) 

[Source on GitHub](https://github.com/phalcon/cphalcon/blob/4.2.x/phalcon/Http/Message/UploadedFile.zep)

-   __Namespace__

    - `Phalcon\Http\Message`

-   __Uses__
    
    - `Phalcon\Helper\Number`
    - `Phalcon\Helper\Arr`
    - `Phalcon\Helper\Str`
    - `Phalcon\Http\Message\Exception\InvalidArgumentException`
    - `Psr\Http\Message\StreamInterface`
    - `Psr\Http\Message\UploadedFileInterface`
    - `RuntimeException`
    
-   __Extends__

    
-   __Implements__

    - `UploadedFileInterface`


PSR-7 UploadedFile


### Properties
```php
/**
 * If the file has already been moved, we hold that status here
 *
 * @var bool
 */
private $alreadyMoved = false;

/**
 * Retrieve the filename sent by the client.
 *
 * Do not trust the value returned by this method. A client could send
 * a malicious filename with the intention to corrupt or hack your
 * application.
 *
 * Implementations SHOULD return the value stored in the 'name' key of
 * the file in the $_FILES array.
 *
 * @var string | null
 */
private $clientFilename;

/**
 * Retrieve the media type sent by the client.
 *
 * Do not trust the value returned by this method. A client could send
 * a malicious media type with the intention to corrupt or hack your
 * application.
 *
 * Implementations SHOULD return the value stored in the 'type' key of
 * the file in the $_FILES array.
 *
 * @var string | null
 */
private $clientMediaType;

/**
 * Retrieve the error associated with the uploaded file.
 *
 * The return value MUST be one of PHP's UPLOAD_ERR_XXX constants.
 *
 * If the file was uploaded successfully, this method MUST return
 * UPLOAD_ERR_OK.
 *
 * Implementations SHOULD return the value stored in the 'error' key of
 * the file in the $_FILES array.
 *
 * @see https://php.net/manual/en/features.file-upload.errors.php
 *
 * @var int
 */
private $error = 0;

/**
 * If the stream is a string (file name) we store it here
 *
 * @var string
 */
private $fileName = '';

/**
 * Retrieve the file size.
 *
 * Implementations SHOULD return the value stored in the 'size' key of
 * the file in the $_FILES array if available, as PHP calculates this based
 * on the actual size transmitted.
 *
 * @var int | null
 */
private $size;

/**
 * Holds the stream/string for the uploaded file
 *
 * @var StreamInterface|string|null
 */
private $stream;

```

### Methods

```php
public function __construct( mixed $stream, int $size = null, int $error = int, string $clientFilename = null, string $clientMediaType = null );
```
UploadedFile constructor.


```php
public function getClientFilename(): string | null
```



```php
public function getClientMediaType(): string | null
```



```php
public function getError(): int
```



```php
public function getSize(): int | null
```



```php
public function getStream(): mixed;
```
Retrieve a stream representing the uploaded file.

This method MUST return a StreamInterface instance, representing the
uploaded file. The purpose of this method is to allow utilizing native
PHP stream functionality to manipulate the file upload, such as
stream_copy_to_stream() (though the result will need to be decorated in
a native PHP stream wrapper to work with such functions).

If the moveTo() method has been called previously, this method MUST
raise an exception.


```php
public function moveTo( mixed $targetPath ): void;
```
Move the uploaded file to a new location.

Use this method as an alternative to move_uploaded_file(). This method is
guaranteed to work in both SAPI and non-SAPI environments.
Implementations must determine which environment they are in, and use the
appropriate method (move_uploaded_file(), rename(), or a stream
operation) to perform the operation.

$targetPath may be an absolute path, or a relative path. If it is a
relative path, resolution should be the same as used by PHP's rename()
function.

The original file or stream MUST be removed on completion.

If this method is called more than once, any subsequent calls MUST raise
an exception.

When used in an SAPI environment where $_FILES is populated, when writing
files via moveTo(), is_uploaded_file() and move_uploaded_file() SHOULD be
used to ensure permissions and upload status are verified correctly.

If you wish to move to a stream, use getStream(), as SAPI operations
cannot guarantee writing to stream destinations.

@see https://php.net/is_uploaded_file
@see https://php.net/move_uploaded_file



## Http\Message\UploadedFileFactory ![Final](https://docs.phalcon.io/assets/images/final-red.svg) 

[Source on GitHub](https://github.com/phalcon/cphalcon/blob/4.2.x/phalcon/Http/Message/UploadedFileFactory.zep)

-   __Namespace__

    - `Phalcon\Http\Message`

-   __Uses__
    
    - `Psr\Http\Message\StreamInterface`
    - `Psr\Http\Message\UploadedFileInterface`
    - `Psr\Http\Message\UploadedFileFactoryInterface`
    
-   __Extends__

    
-   __Implements__

    - `UploadedFileFactoryInterface`


PSR-17 UploadedFileFactory


### Methods

```php
public function createUploadedFile( StreamInterface $stream, int $size = null, int $error = int, string $clientFilename = null, string $clientMediaType = null ): UploadedFileInterface;
```
Create a new uploaded file.

If a size is not provided it will be determined by checking the size of
the stream.

@link https://php.net/manual/features.file-upload.post-method.php
@link https://php.net/manual/features.file-upload.errors.php




## Http\Message\Uri ![Final](https://docs.phalcon.io/assets/images/final-red.svg) 

[Source on GitHub](https://github.com/phalcon/cphalcon/blob/4.2.x/phalcon/Http/Message/Uri.zep)

-   __Namespace__

    - `Phalcon\Http\Message`

-   __Uses__
    
    - `Phalcon\Helper\Arr`
    - `Phalcon\Helper\Str`
    - `Phalcon\Http\Message\Exception\InvalidArgumentException`
    - `Psr\Http\Message\UriInterface`
    
-   __Extends__

    - `AbstractCommon`
    
-   __Implements__

    - `UriInterface`


PSR-7 Uri


### Properties
```php
/**
 * Returns the fragment of the URL
 *
 * @return string
 */
protected $fragment = '';

/**
 * Retrieve the host component of the URI.
 *
 * If no host is present, this method MUST return an empty string.
 *
 * The value returned MUST be normalized to lowercase, per RFC 3986
 * Section 3.2.2.
 *
 * @see https://tools.ietf.org/html/rfc3986#section-3.2.2
 *
 * @return string
 */
protected $host = '';

/**
 * @var string
 */
protected $pass = '';

/**
 * Returns the path of the URL
 *
 * @return string
 */
protected $path = '';

/**
 * Retrieve the port component of the URI.
 *
 * If a port is present, and it is non-standard for the current scheme,
 * this method MUST return it as an integer. If the port is the standard
 * port used with the current scheme, this method SHOULD return null.
 *
 * If no port is present, and no scheme is present, this method MUST return
 * a null value.
 *
 * If no port is present, but a scheme is present, this method MAY return
 * the standard port for that scheme, but SHOULD return null.
 *
 * @return int|null
 */
protected $port;

/**
 * Returns the query of the URL
 *
 * @return string
 */
protected $query = '';

/**
 * Retrieve the scheme component of the URI.
 *
 * If no scheme is present, this method MUST return an empty string.
 *
 * The value returned MUST be normalized to lowercase, per RFC 3986
 * Section 3.1.
 *
 * The trailing ":" character is not part of the scheme and MUST NOT be
 * added.
 *
 * @see https://tools.ietf.org/html/rfc3986#section-3.1
 *
 * @return string
 */
protected $scheme = 'https';

/**
 * @var string
 */
protected $user = '';

```

### Methods

```php
public function __construct( string $uri = string );
```
Uri constructor.


```php
public function __toString(): string;
```
Return the string representation as a URI reference.

Depending on which components of the URI are present, the resulting
string is either a full URI or relative reference according to RFC 3986,
Section 4.1. The method concatenates the various components of the URI,
using the appropriate delimiters


```php
public function getAuthority(): string;
```
Retrieve the authority component of the URI.


```php
public function getFragment()
```



```php
public function getHost()
```



```php
public function getPath()
```



```php
public function getPort()
```



```php
public function getQuery()
```



```php
public function getScheme()
```



```php
public function getUserInfo(): string;
```
Retrieve the user information component of the URI.

If no user information is present, this method MUST return an empty
string.

If a user is present in the URI, this will return that value;
additionally, if the password is also present, it will be appended to the
user value, with a colon (":") separating the values.

The trailing "@" character is not part of the user information and MUST
NOT be added.


```php
public function withFragment( mixed $fragment ): Uri;
```
Return an instance with the specified URI fragment.

This method MUST retain the state of the current instance, and return
an instance that contains the specified URI fragment.

Users can provide both encoded and decoded fragment characters.
Implementations ensure the correct encoding as outlined in getFragment().

An empty fragment value is equivalent to removing the fragment.


```php
public function withHost( mixed $host ): Uri;
```
Return an instance with the specified host.

This method MUST retain the state of the current instance, and return
an instance that contains the specified host.

An empty host value is equivalent to removing the host.


```php
public function withPath( mixed $path ): Uri;
```
Return an instance with the specified path.

This method MUST retain the state of the current instance, and return
an instance that contains the specified path.

The path can either be empty or absolute (starting with a slash) or
rootless (not starting with a slash). Implementations MUST support all
three syntaxes.

If an HTTP path is intended to be host-relative rather than path-relative
then it must begin with a slash ("/"). HTTP paths not starting with a
slash are assumed to be relative to some base path known to the
application or consumer.

Users can provide both encoded and decoded path characters.
Implementations ensure the correct encoding as outlined in getPath().


```php
public function withPort( mixed $port ): Uri;
```
Return an instance with the specified port.

This method MUST retain the state of the current instance, and return
an instance that contains the specified port.

Implementations MUST raise an exception for ports outside the
established TCP and UDP port ranges.

A null value provided for the port is equivalent to removing the port
information.


```php
public function withQuery( mixed $query ): Uri;
```
Return an instance with the specified query string.

This method MUST retain the state of the current instance, and return
an instance that contains the specified query string.

Users can provide both encoded and decoded query characters.
Implementations ensure the correct encoding as outlined in getQuery().

An empty query string value is equivalent to removing the query string.


```php
public function withScheme( mixed $scheme ): Uri;
```
Return an instance with the specified scheme.

This method MUST retain the state of the current instance, and return
an instance that contains the specified scheme.

Implementations MUST support the schemes "http" and "https" case
insensitively, and MAY accommodate other schemes if required.

An empty scheme is equivalent to removing the scheme.


```php
public function withUserInfo( mixed $user, mixed $password = null ): Uri;
```
Return an instance with the specified user information.



## Http\Message\UriFactory ![Final](https://docs.phalcon.io/assets/images/final-red.svg) 

[Source on GitHub](https://github.com/phalcon/cphalcon/blob/4.2.x/phalcon/Http/Message/UriFactory.zep)

-   __Namespace__

    - `Phalcon\Http\Message`

-   __Uses__
    
    - `Psr\Http\Message\UriFactoryInterface`
    - `Psr\Http\Message\UriInterface`
    
-   __Extends__

    
-   __Implements__

    - `UriFactoryInterface`


PSR-17 UriFactory


### Methods

```php
public function createUri( string $uri = string ): UriInterface;
```
Returns a Locator object with all the helpers defined in anonynous
functions




## Http\Request 

[Source on GitHub](https://github.com/phalcon/cphalcon/blob/4.2.x/phalcon/Http/Request.zep)


-   __Namespace__

    - `Phalcon\Http`

-   __Uses__
    
    - `Phalcon\Di\AbstractInjectionAware`
    - `Phalcon\Di\DiInterface`
    - `Phalcon\Events\ManagerInterface`
    - `Phalcon\Filter\FilterInterface`
    - `Phalcon\Http\Message\RequestMethodInterface`
    - `Phalcon\Http\Request\Exception`
    - `Phalcon\Http\Request\File`
    - `Phalcon\Http\Request\FileInterface`
    - `Phalcon\Helper\Json\Decode`
    - `UnexpectedValueException`
    - `stdClass`

-   __Extends__
    
    `AbstractInjectionAware`

-   __Implements__
    
    - `RequestInterface`
    - `RequestMethodInterface`

Encapsulates request information for easy and secure access from application
controllers.

The request object is a simple value object that is passed between the
dispatcher and controller classes. It packages the HTTP request environment.

```php
use Phalcon\Http\Request;

$request = new Request();

if ($request->isPost() && $request->isAjax()) {
    echo "Request was made using POST and AJAX";
}

// Retrieve SERVER variables
$request->getServer("HTTP_HOST");

// GET, POST, PUT, DELETE, HEAD, OPTIONS, PATCH, PURGE, TRACE, CONNECT
$request->getMethod();

// An array of languages the client accepts
$request->getLanguages();
```


### Properties
```php
//
private filterService;

/**
 * @var bool
 */
private httpMethodParameterOverride = false;

/**
 * @var array
 */
private queryFilters;

//
private putCache;

//
private rawBody;

/**
 * @var bool
 */
private strictHostCheck = false;

```

### Methods

```php
public function get( string $name = null, mixed $filters = null, mixed $defaultValue = null, bool $notAllowEmpty = bool, bool $noRecursive = bool ): mixed;
```
Gets a variable from the $_REQUEST superglobal applying filters if
needed. If no parameters are given the $_REQUEST superglobal is returned

```php
// Returns value from $_REQUEST["user_email"] without sanitizing
$userEmail = $request->get("user_email");

// Returns value from $_REQUEST["user_email"] with sanitizing
$userEmail = $request->get("user_email", "email");
```


```php
public function getAcceptableContent(): array;
```
Gets an array with mime/types and their quality accepted by the
browser/client from _SERVER["HTTP_ACCEPT"]


```php
public function getBasicAuth(): array | null;
```
Gets auth info accepted by the browser/client from
$_SERVER["PHP_AUTH_USER"]


```php
public function getBestAccept(): string;
```
Gets best mime/type accepted by the browser/client from
_SERVER["HTTP_ACCEPT"]


```php
public function getBestCharset(): string;
```
Gets best charset accepted by the browser/client from
_SERVER["HTTP_ACCEPT_CHARSET"]


```php
public function getBestLanguage(): string;
```
Gets best language accepted by the browser/client from
_SERVER["HTTP_ACCEPT_LANGUAGE"]


```php
public function getClientAddress( bool $trustForwardedHeader = bool ): string | bool;
```
Gets most possible client IPv4 Address. This method searches in
`$_SERVER["REMOTE_ADDR"]` and optionally in
`$_SERVER["HTTP_X_FORWARDED_FOR"]`


```php
public function getClientCharsets(): array;
```
Gets a charsets array and their quality accepted by the browser/client
from _SERVER["HTTP_ACCEPT_CHARSET"]


```php
public function getContentType(): string | null;
```
Gets content type which request has been made


```php
public function getDigestAuth(): array;
```
Gets auth info accepted by the browser/client from
$_SERVER["PHP_AUTH_DIGEST"]


```php
public function getFilteredPost( string $name = null, mixed $defaultValue = null, bool $notAllowEmpty = bool, bool $noRecursive = bool ): mixed;
```
Retrieves a post value always sanitized with the preset filters


```php
public function getFilteredPut( string $name = null, mixed $defaultValue = null, bool $notAllowEmpty = bool, bool $noRecursive = bool ): mixed;
```
Retrieves a put value always sanitized with the preset filters


```php
public function getFilteredQuery( string $name = null, mixed $defaultValue = null, bool $notAllowEmpty = bool, bool $noRecursive = bool ): mixed;
```
Retrieves a query/get value always sanitized with the preset filters


```php
public function getHTTPReferer(): string;
```
Gets web page that refers active request. ie: https://www.google.com


```php
final public function getHeader( string $header ): string;
```
Gets HTTP header from request data


```php
public function getHeaders(): array;
```
Returns the available headers in the request

```php
$_SERVER = [
    "PHP_AUTH_USER" => "phalcon",
    "PHP_AUTH_PW"   => "secret",
];

$headers = $request->getHeaders();

echo $headers["Authorization"]; // Basic cGhhbGNvbjpzZWNyZXQ=
```


```php
public function getHttpHost(): string;
```
Gets host name used by the request.

`Request::getHttpHost` trying to find host name in following order:

- `$_SERVER["HTTP_HOST"]`
- `$_SERVER["SERVER_NAME"]`
- `$_SERVER["SERVER_ADDR"]`

Optionally `Request::getHttpHost` validates and clean host name.
The `Request::$strictHostCheck` can be used to validate host name.

Note: validation and cleaning have a negative performance impact because
they use regular expressions.

```php
use Phalcon\Http\Request;

$request = new Request;

$_SERVER["HTTP_HOST"] = "example.com";
$request->getHttpHost(); // example.com

$_SERVER["HTTP_HOST"] = "example.com:8080";
$request->getHttpHost(); // example.com:8080

$request->setStrictHostCheck(true);
$_SERVER["HTTP_HOST"] = "ex=am~ple.com";
$request->getHttpHost(); // UnexpectedValueException

$_SERVER["HTTP_HOST"] = "ExAmPlE.com";
$request->getHttpHost(); // example.com
```


```php
public function getHttpMethodParameterOverride(): bool;
```
Return the HTTP method parameter override flag


```php
public function getJsonRawBody( bool $associative = bool ): \stdClass | array | bool;
```
Gets decoded JSON HTTP raw request body


```php
public function getLanguages(): array;
```
Gets languages array and their quality accepted by the browser/client
from _SERVER["HTTP_ACCEPT_LANGUAGE"]


```php
final public function getMethod(): string;
```
Gets HTTP method which request has been made

If the X-HTTP-Method-Override header is set, and if the method is a POST,
then it is used to determine the "real" intended HTTP method.

The _method request parameter can also be used to determine the HTTP
method, but only if setHttpMethodParameterOverride(true) has been called.

The method is always an uppercased string.


```php
public function getPort(): int;
```
Gets information about the port on which the request is made.


```php
public function getPost( string $name = null, mixed $filters = null, mixed $defaultValue = null, bool $notAllowEmpty = bool, bool $noRecursive = bool ): mixed;
```
Gets a variable from the $_POST superglobal applying filters if needed
If no parameters are given the $_POST superglobal is returned

```php
// Returns value from $_POST["user_email"] without sanitizing
$userEmail = $request->getPost("user_email");

// Returns value from $_POST["user_email"] with sanitizing
$userEmail = $request->getPost("user_email", "email");
```


```php
public function getPreferredIsoLocaleVariant(): string;
```
Gets the preferred ISO locale variant.

Gets the preferred locale accepted by the client from the
"Accept-Language" request HTTP header and returns the
base part of it i.e. `en` instead of `en-US`.

Note: This method relies on the `$_SERVER["HTTP_ACCEPT_LANGUAGE"]` header.

@link https://www.iso.org/standard/50707.html


```php
public function getPut( string $name = null, mixed $filters = null, mixed $defaultValue = null, bool $notAllowEmpty = bool, bool $noRecursive = bool ): mixed;
```
Gets a variable from put request

```php
// Returns value from $_PUT["user_email"] without sanitizing
$userEmail = $request->getPut("user_email");

// Returns value from $_PUT["user_email"] with sanitizing
$userEmail = $request->getPut("user_email", "email");
```


```php
public function getQuery( string $name = null, mixed $filters = null, mixed $defaultValue = null, bool $notAllowEmpty = bool, bool $noRecursive = bool ): mixed;
```
Gets variable from $_GET superglobal applying filters if needed
If no parameters are given the $_GET superglobal is returned

```php
// Returns value from $_GET["id"] without sanitizing
$id = $request->getQuery("id");

// Returns value from $_GET["id"] with sanitizing
$id = $request->getQuery("id", "int");

// Returns value from $_GET["id"] with a default value
$id = $request->getQuery("id", null, 150);
```


```php
public function getRawBody(): string;
```
Gets HTTP raw request body


```php
public function getScheme(): string;
```
Gets HTTP schema (http/https)


```php
public function getServer( string $name ): string | null;
```
Gets variable from $_SERVER superglobal


```php
public function getServerAddress(): string;
```
Gets active server address IP


```php
public function getServerName(): string;
```
Gets active server name


```php
final public function getURI( bool $onlyPath = bool ): string;
```
Gets HTTP URI which request has been made to

```php
// Returns /some/path?with=queryParams
$uri = $request->getURI();

// Returns /some/path
$uri = $request->getURI(true);
```


```php
public function getUploadedFiles( bool $onlySuccessful = bool, bool $namedKeys = bool ): FileInterface[];
```
Gets attached files as Phalcon\Http\Request\File instances


```php
public function getUserAgent(): string;
```
Gets HTTP user agent used to made the request


```php
public function has( string $name ): bool;
```
Checks whether $_REQUEST superglobal has certain index


```php
public function hasFiles(): bool;
```
Returns if the request has files or not


```php
final public function hasHeader( string $header ): bool;
```
Checks whether headers has certain index


```php
public function hasPost( string $name ): bool;
```
Checks whether $_POST superglobal has certain index


```php
public function hasPut( string $name ): bool;
```
Checks whether the PUT data has certain index


```php
public function hasQuery( string $name ): bool;
```
Checks whether $_GET superglobal has certain index


```php
final public function hasServer( string $name ): bool;
```
Checks whether $_SERVER superglobal has certain index


```php
public function isAjax(): bool;
```
Checks whether request has been made using ajax


```php
public function isConnect(): bool;
```
Checks whether HTTP method is CONNECT.
if _SERVER["REQUEST_METHOD"]==="CONNECT"


```php
public function isDelete(): bool;
```
Checks whether HTTP method is DELETE.
if _SERVER["REQUEST_METHOD"]==="DELETE"


```php
public function isGet(): bool;
```
Checks whether HTTP method is GET.
if _SERVER["REQUEST_METHOD"]==="GET"


```php
public function isHead(): bool;
```
Checks whether HTTP method is HEAD.
if _SERVER["REQUEST_METHOD"]==="HEAD"


```php
public function isMethod( mixed $methods, bool $strict = bool ): bool;
```
Check if HTTP method match any of the passed methods
When strict is true it checks if validated methods are real HTTP methods


```php
public function isOptions(): bool;
```
Checks whether HTTP method is OPTIONS.
if _SERVER["REQUEST_METHOD"]==="OPTIONS"


```php
public function isPatch(): bool;
```
Checks whether HTTP method is PATCH.
if _SERVER["REQUEST_METHOD"]==="PATCH"


```php
public function isPost(): bool;
```
Checks whether HTTP method is POST.
if _SERVER["REQUEST_METHOD"]==="POST"


```php
public function isPurge(): bool;
```
Checks whether HTTP method is PURGE (Squid and Varnish support).
if _SERVER["REQUEST_METHOD"]==="PURGE"


```php
public function isPut(): bool;
```
Checks whether HTTP method is PUT.
if _SERVER["REQUEST_METHOD"]==="PUT"


```php
public function isSecure(): bool;
```
Checks whether request has been made using any secure layer


```php
public function isSoap(): bool;
```
Checks whether request has been made using SOAP


```php
public function isStrictHostCheck(): bool;
```
Checks if the `Request::getHttpHost` method will be use strict validation
of host name or not


```php
public function isTrace(): bool;
```
Checks whether HTTP method is TRACE.
if _SERVER["REQUEST_METHOD"]==="TRACE"


```php
public function isValidHttpMethod( string $method ): bool;
```
Checks if a method is a valid HTTP method


```php
public function numFiles( bool $onlySuccessful = bool ): long;
```
Returns the number of files available


```php
public function setHttpMethodParameterOverride( bool $httpMethodParameterOverride )
```
Set the HTTP method parameter override flag


```php
public function setParameterFilters( string $name, array $filters = [], array $scope = [] ): RequestInterface;
```
Sets automatic sanitizers/filters for a particular field and for
particular methods


```php
public function setStrictHostCheck( bool $flag = bool ): RequestInterface;
```
Sets if the `Request::getHttpHost` method must be use strict validation
of host name or not


```php
final protected function getBestQuality( array $qualityParts, string $name ): string;
```
Process a request header and return the one with best quality


```php
final protected function getHelper( array $source, string $name = null, mixed $filters = null, mixed $defaultValue = null, bool $notAllowEmpty = bool, bool $noRecursive = bool ): mixed;
```
Helper to get data from superglobals, applying filters if needed.
If no parameters are given the superglobal is returned.


```php
final protected function getQualityHeader( string $serverIndex, string $name ): array;
```
Process a request header and return an array of values with their qualities


```php
final protected function hasFileHelper( mixed $data, bool $onlySuccessful ): long;
```
Recursively counts file in an array of files


```php
protected function resolveAuthorizationHeaders(): array;
```
Resolve authorization headers.


```php
final protected function smoothFiles( array $names, array $types, array $tmp_names, array $sizes, array $errors, string $prefix ): array;
```
Smooth out $_FILES to have plain array with all files uploaded




## Http\Request\Exception 

[Source on GitHub](https://github.com/phalcon/cphalcon/blob/4.2.x/phalcon/Http/Request/Exception.zep)


-   __Namespace__

    - `Phalcon\Http\Request`

-   __Uses__
    

-   __Extends__
    
    `\Exception`

-   __Implements__
    

Phalcon\Http\Request\Exception

Exceptions thrown in Phalcon\Http\Request will use this class



## Http\Request\File 

[Source on GitHub](https://github.com/phalcon/cphalcon/blob/4.2.x/phalcon/Http/Request/File.zep)


-   __Namespace__

    - `Phalcon\Http\Request`

-   __Uses__
    

-   __Extends__
    

-   __Implements__
    
    - `FileInterface`

Phalcon\Http\Request\File

Provides OO wrappers to the $_FILES superglobal

```php
use Phalcon\Mvc\Controller;

class PostsController extends Controller
{
    public function uploadAction()
    {
        // Check if the user has uploaded files
        if ($this->request->hasFiles() == true) {
            // Print the real file names and their sizes
            foreach ($this->request->getUploadedFiles() as $file) {
                echo $file->getName(), " ", $file->getSize(), "\n";
            }
        }
    }
}
```


### Properties
```php
/**
 * @var string|null
 */
protected $error;

/**
 * @var string
 */
protected $extension;

/**
 * @var string|null
 */
protected $key;

//
protected $name;

//
protected $realType;

//
protected $size;

//
protected $tmp;

//
protected $type;

```

### Methods

```php
public function __construct( array $file, mixed $key = null );
```
Phalcon\Http\Request\File constructor


```php
public function getError(): string | null;
```



```php
public function getExtension(): string;
```



```php
public function getKey(): string | null;
```



```php
public function getName(): string;
```
Returns the real name of the uploaded file


```php
public function getRealType(): string;
```
Gets the real mime type of the upload file using finfo


```php
public function getSize(): int;
```
Returns the file size of the uploaded file


```php
public function getTempName(): string;
```
Returns the temporary name of the uploaded file


```php
public function getType(): string;
```
Returns the mime type reported by the browser
This mime type is not completely secure, use getRealType() instead


```php
public function isUploadedFile(): bool;
```
Checks whether the file has been uploaded via Post.


```php
public function moveTo( string $destination ): bool;
```
Moves the temporary file to a destination within the application




## Http\Request\FileInterface ![Interface](https://docs.phalcon.io/assets/images/interface-blue.svg) 

[Source on GitHub](https://github.com/phalcon/cphalcon/blob/4.2.x/phalcon/Http/Request/FileInterface.zep)


-   __Namespace__

    - `Phalcon\Http\Request`

-   __Uses__
    

-   __Extends__
    

-   __Implements__
    

Interface for Phalcon\Http\Request\File


### Methods

```php
public function getError(): string | null;
```
Returns the error if any


```php
public function getName(): string;
```
Returns the real name of the uploaded file


```php
public function getRealType(): string;
```
Gets the real mime type of the upload file using finfo


```php
public function getSize(): int;
```
Returns the file size of the uploaded file


```php
public function getTempName(): string;
```
Returns the temporal name of the uploaded file


```php
public function getType(): string;
```
Returns the mime type reported by the browser
This mime type is not completely secure, use getRealType() instead


```php
public function moveTo( string $destination ): bool;
```
Move the temporary file to a destination




## Http\RequestInterface ![Interface](https://docs.phalcon.io/assets/images/interface-blue.svg) 

[Source on GitHub](https://github.com/phalcon/cphalcon/blob/4.2.x/phalcon/Http/RequestInterface.zep)


-   __Namespace__

    - `Phalcon\Http`

-   __Uses__
    
    - `Phalcon\Http\Request\FileInterface`
    - `stdClass`

-   __Extends__
    

-   __Implements__
    

Interface for Phalcon\Http\Request


### Methods

```php
public function get( string $name = null, mixed $filters = null, mixed $defaultValue = null, bool $notAllowEmpty = bool, bool $noRecursive = bool ): mixed;
```
Gets a variable from the $_REQUEST superglobal applying filters if
needed. If no parameters are given the $_REQUEST superglobal is returned

```php
// Returns value from $_REQUEST["user_email"] without sanitizing
$userEmail = $request->get("user_email");

// Returns value from $_REQUEST["user_email"] with sanitizing
$userEmail = $request->get("user_email", "email");
```


```php
public function getAcceptableContent(): array;
```
Gets an array with mime/types and their quality accepted by the
browser/client from _SERVER["HTTP_ACCEPT"]


```php
public function getBasicAuth(): array | null;
```
Gets auth info accepted by the browser/client from
$_SERVER["PHP_AUTH_USER"]


```php
public function getBestAccept(): string;
```
Gets best mime/type accepted by the browser/client from
_SERVER["HTTP_ACCEPT"]


```php
public function getBestCharset(): string;
```
Gets best charset accepted by the browser/client from
_SERVER["HTTP_ACCEPT_CHARSET"]


```php
public function getBestLanguage(): string;
```
Gets best language accepted by the browser/client from
_SERVER["HTTP_ACCEPT_LANGUAGE"]


```php
public function getClientAddress( bool $trustForwardedHeader = bool ): string | bool;
```
Gets most possible client IPv4 Address. This method searches in
$_SERVER["REMOTE_ADDR"] and optionally in
$_SERVER["HTTP_X_FORWARDED_FOR"]


```php
public function getClientCharsets(): array;
```
Gets a charsets array and their quality accepted by the browser/client
from _SERVER["HTTP_ACCEPT_CHARSET"]


```php
public function getContentType(): string | null;
```
Gets content type which request has been made


```php
public function getDigestAuth(): array;
```
Gets auth info accepted by the browser/client from
$_SERVER["PHP_AUTH_DIGEST"]


```php
public function getHTTPReferer(): string;
```
Gets web page that refers active request. ie: https://www.google.com


```php
public function getHeader( string $header ): string;
```
Gets HTTP header from request data


```php
public function getHeaders(): array;
```
Returns the available headers in the request

```php
$_SERVER = [
    "PHP_AUTH_USER" => "phalcon",
    "PHP_AUTH_PW"   => "secret",
];

$headers = $request->getHeaders();

echo $headers["Authorization"]; // Basic cGhhbGNvbjpzZWNyZXQ=
```


```php
public function getHttpHost(): string;
```
Gets host name used by the request.

`Request::getHttpHost` trying to find host name in following order:

- `$_SERVER["HTTP_HOST"]`
- `$_SERVER["SERVER_NAME"]`
- `$_SERVER["SERVER_ADDR"]`

Optionally `Request::getHttpHost` validates and clean host name.
The `Request::$_strictHostCheck` can be used to validate host name.

Note: validation and cleaning have a negative performance impact because
they use regular expressions.

```php
use Phalcon\Http\Request;

$request = new Request;

$_SERVER["HTTP_HOST"] = "example.com";
$request->getHttpHost(); // example.com

$_SERVER["HTTP_HOST"] = "example.com:8080";
$request->getHttpHost(); // example.com:8080

$request->setStrictHostCheck(true);
$_SERVER["HTTP_HOST"] = "ex=am~ple.com";
$request->getHttpHost(); // UnexpectedValueException

$_SERVER["HTTP_HOST"] = "ExAmPlE.com";
$request->getHttpHost(); // example.com
```


```php
public function getJsonRawBody( bool $associative = bool ): stdClass | array | bool;
```
Gets decoded JSON HTTP raw request body


```php
public function getLanguages(): array;
```
Gets languages array and their quality accepted by the browser/client
from _SERVER["HTTP_ACCEPT_LANGUAGE"]


```php
public function getMethod(): string;
```
Gets HTTP method which request has been made

If the X-HTTP-Method-Override header is set, and if the method is a POST,
then it is used to determine the "real" intended HTTP method.

The _method request parameter can also be used to determine the HTTP
method, but only if setHttpMethodParameterOverride(true) has been called.

The method is always an uppercased string.


```php
public function getPort(): int;
```
Gets information about the port on which the request is made


```php
public function getPost( string $name = null, mixed $filters = null, mixed $defaultValue = null, bool $notAllowEmpty = bool, bool $noRecursive = bool ): mixed;
```
Gets a variable from the $_POST superglobal applying filters if needed
If no parameters are given the $_POST superglobal is returned

```php
// Returns value from $_POST["user_email"] without sanitizing
$userEmail = $request->getPost("user_email");

// Returns value from $_POST["user_email"] with sanitizing
$userEmail = $request->getPost("user_email", "email");
```


```php
public function getPut( string $name = null, mixed $filters = null, mixed $defaultValue = null, bool $notAllowEmpty = bool, bool $noRecursive = bool ): mixed;
```
Gets a variable from put request

```php
// Returns value from $_PUT["user_email"] without sanitizing
$userEmail = $request->getPut("user_email");

// Returns value from $_PUT["user_email"] with sanitizing
$userEmail = $request->getPut("user_email", "email");
```


```php
public function getQuery( string $name = null, mixed $filters = null, mixed $defaultValue = null, bool $notAllowEmpty = bool, bool $noRecursive = bool ): mixed;
```
Gets variable from $_GET superglobal applying filters if needed
If no parameters are given the $_GET superglobal is returned

```php
// Returns value from $_GET["id"] without sanitizing
$id = $request->getQuery("id");

// Returns value from $_GET["id"] with sanitizing
$id = $request->getQuery("id", "int");

// Returns value from $_GET["id"] with a default value
$id = $request->getQuery("id", null, 150);
```


```php
public function getRawBody(): string;
```
Gets HTTP raw request body


```php
public function getScheme(): string;
```
Gets HTTP schema (http/https)


```php
public function getServer( string $name ): string | null;
```
Gets variable from $_SERVER superglobal


```php
public function getServerAddress(): string;
```
Gets active server address IP


```php
public function getServerName(): string;
```
Gets active server name


```php
public function getURI( bool $onlyPath = bool ): string;
```
Gets HTTP URI which request has been made to

```php
// Returns /some/path?with=queryParams
$uri = $request->getURI();

// Returns /some/path
$uri = $request->getURI(true);
```


```php
public function getUploadedFiles( bool $onlySuccessful = bool, bool $namedKeys = bool ): FileInterface[];
```
Gets attached files as Phalcon\Http\Request\FileInterface compatible
instances


```php
public function getUserAgent(): string;
```
Gets HTTP user agent used to made the request


```php
public function has( string $name ): bool;
```
Checks whether $_REQUEST superglobal has certain index


```php
public function hasFiles(): bool;
```
Checks whether request include attached files


```php
public function hasHeader( string $header ): bool;
```
Checks whether headers has certain index


```php
public function hasPost( string $name ): bool;
```
Checks whether $_POST superglobal has certain index


```php
public function hasPut( string $name ): bool;
```
Checks whether the PUT data has certain index


```php
public function hasQuery( string $name ): bool;
```
Checks whether $_GET superglobal has certain index


```php
public function hasServer( string $name ): bool;
```
Checks whether $_SERVER superglobal has certain index


```php
public function isAjax(): bool;
```
Checks whether request has been made using ajax. Checks if $_SERVER["HTTP_X_REQUESTED_WITH"] === "XMLHttpRequest"


```php
public function isConnect(): bool;
```
Checks whether HTTP method is CONNECT. if $_SERVER["REQUEST_METHOD"] === "CONNECT"


```php
public function isDelete(): bool;
```
Checks whether HTTP method is DELETE. if $_SERVER["REQUEST_METHOD"] === "DELETE"


```php
public function isGet(): bool;
```
Checks whether HTTP method is GET. if $_SERVER["REQUEST_METHOD"] === "GET"


```php
public function isHead(): bool;
```
Checks whether HTTP method is HEAD. if $_SERVER["REQUEST_METHOD"] === "HEAD"


```php
public function isMethod( mixed $methods, bool $strict = bool ): bool;
```
Check if HTTP method match any of the passed methods


```php
public function isOptions(): bool;
```
Checks whether HTTP method is OPTIONS. if $_SERVER["REQUEST_METHOD"] === "OPTIONS"


```php
public function isPost(): bool;
```
Checks whether HTTP method is POST. if $_SERVER["REQUEST_METHOD"] === "POST"


```php
public function isPurge(): bool;
```
Checks whether HTTP method is PURGE (Squid and Varnish support). if $_SERVER["REQUEST_METHOD"] === "PURGE"


```php
public function isPut(): bool;
```
Checks whether HTTP method is PUT. if $_SERVER["REQUEST_METHOD"] === "PUT"


```php
public function isSecure(): bool;
```
Checks whether request has been made using any secure layer


```php
public function isSoap(): bool;
```
Checks whether request has been made using SOAP


```php
public function isTrace(): bool;
```
Checks whether HTTP method is TRACE.
if $_SERVER["REQUEST_METHOD"] === "TRACE"


```php
public function numFiles( bool $onlySuccessful = bool ): long;
```
Returns the number of files available




## Http\Response 

[Source on GitHub](https://github.com/phalcon/cphalcon/blob/4.2.x/phalcon/Http/Response.zep)


-   __Namespace__

    - `Phalcon\Http`

-   __Uses__
    
    - `DateTime`
    - `DateTimeZone`
    - `Phalcon\Di\Di`
    - `Phalcon\Di\DiInterface`
    - `Phalcon\Di\InjectionAwareInterface`
    - `Phalcon\Events\EventsAwareInterface`
    - `Phalcon\Events\ManagerInterface`
    - `Phalcon\Http\Message\ResponseStatusCodeInterface`
    - `Phalcon\Http\Response\CookiesInterface`
    - `Phalcon\Http\Response\Exception`
    - `Phalcon\Http\Response\Headers`
    - `Phalcon\Http\Response\HeadersInterface`
    - `Phalcon\Mvc\Url\UrlInterface`
    - `Phalcon\Mvc\ViewInterface`
    - `Phalcon\Helper\Json\Encode`

-   __Extends__
    

-   __Implements__
    
    - `EventsAwareInterface`
    - `InjectionAwareInterface`
    - `ResponseInterface`
    - `ResponseStatusCodeInterface`

Part of the HTTP cycle is return responses to the clients.
Phalcon\HTTP\Response is the Phalcon component responsible to achieve this task.
HTTP responses are usually composed by headers and body.

```php
$response = new \Phalcon\Http\Response();

$response->setStatusCode(200, "OK");
$response->setContent("<html><body>Hello</body></html>");

$response->send();
```


### Properties
```php
//
protected $container;

//
protected $content;

//
protected $cookies;

//
protected $eventsManager;

//
protected $file;

//
protected $headers;

/**
 * @var bool
 */
protected $sent = false;

//
protected $statusCodes;

```

### Methods

```php
public function __construct( string $content = null, mixed $code = null, mixed $status = null );
```
Phalcon\Http\Response constructor


```php
public function appendContent( mixed $content ): ResponseInterface;
```
Appends a string to the HTTP response body


```php
public function getContent(): string;
```
Gets the HTTP response body


```php
public function getCookies(): CookiesInterface;
```
Returns cookies set by the user


```php
public function getDI(): DiInterface;
```
Returns the internal dependency injector


```php
public function getEventsManager(): ManagerInterface;
```
Returns the internal event manager


```php
public function getHeaders(): HeadersInterface;
```
Returns headers set by the user


```php
public function getReasonPhrase(): string | null;
```
Returns the reason phrase

```php
echo $response->getReasonPhrase();
```


```php
public function getStatusCode(): int | null;
```
Returns the status code

```php
echo $response->getStatusCode();
```


```php
public function hasHeader( string $name ): bool;
```
Checks if a header exists

```php
$response->hasHeader("Content-Type");
```


```php
public function isSent(): bool;
```
Check if the response is already sent


```php
public function redirect( mixed $location = null, bool $externalRedirect = bool, int $statusCode = int ): ResponseInterface;
```
Redirect by HTTP to another action or URL

```php
// Using a string redirect (internal/external)
$response->redirect("posts/index");
$response->redirect("http://en.wikipedia.org", true);
$response->redirect("http://www.example.com/new-location", true, 301);

// Making a redirection based on a named route
$response->redirect(
    [
        "for"        => "index-lang",
        "lang"       => "jp",
        "controller" => "index",
    ]
);
```


```php
public function removeHeader( string $name ): ResponseInterface;
```
Remove a header in the response

```php
$response->removeHeader("Expires");
```


```php
public function resetHeaders(): ResponseInterface;
```
Resets all the established headers


```php
public function send(): ResponseInterface;
```
Prints out HTTP response to the client


```php
public function sendCookies(): ResponseInterface;
```
Sends cookies to the client


```php
public function sendHeaders(): ResponseInterface | bool;
```
Sends headers to the client


```php
public function setCache( int $minutes ): ResponseInterface;
```
Sets Cache headers to use HTTP cache

```php
$this->response->setCache(60);
```


```php
public function setContent( string $content ): ResponseInterface;
```
Sets HTTP response body

```php
$response->setContent("<h1>Hello!</h1>");
```


```php
public function setContentLength( int $contentLength ): ResponseInterface;
```
Sets the response content-length

```php
$response->setContentLength(2048);
```


```php
public function setContentType( string $contentType, mixed $charset = null ): ResponseInterface;
```
Sets the response content-type mime, optionally the charset

```php
$response->setContentType("application/pdf");
$response->setContentType("text/plain", "UTF-8");
```


```php
public function setCookies( CookiesInterface $cookies ): ResponseInterface;
```
Sets a cookies bag for the response externally


```php
public function setDI( DiInterface $container ): void;
```
Sets the dependency injector


```php
public function setEtag( string $etag ): ResponseInterface;
```
Set a custom ETag

```php
$response->setEtag(
    md5(
        time()
    )
);
```


```php
public function setEventsManager( ManagerInterface $eventsManager ): void;
```
Sets the events manager


```php
public function setExpires( DateTime $datetime ): ResponseInterface;
```
Sets an Expires header in the response that allows to use the HTTP cache

```php
$this->response->setExpires(
    new DateTime()
);
```


```php
public function setFileToSend( string $filePath, mixed $attachmentName = null, mixed $attachment = bool ): ResponseInterface;
```
Sets an attached file to be sent at the end of the request


```php
public function setHeader( string $name, mixed $value ): ResponseInterface;
```
Overwrites a header in the response

```php
$response->setHeader("Content-Type", "text/plain");
```


```php
public function setHeaders( HeadersInterface $headers ): ResponseInterface;
```
Sets a headers bag for the response externally


```php
public function setJsonContent( mixed $content, int $jsonOptions = int, int $depth = int ): ResponseInterface;
```
Sets HTTP response body. The parameter is automatically converted to JSON
and also sets default header: Content-Type: "application/json; charset=UTF-8"

```php
$response->setJsonContent(
    [
        "status" => "OK",
    ]
);
```


```php
public function setLastModified( DateTime $datetime ): ResponseInterface;
```
Sets Last-Modified header

```php
$this->response->setLastModified(
    new DateTime()
);
```


```php
public function setNotModified(): ResponseInterface;
```
Sends a Not-Modified response


```php
public function setRawHeader( string $header ): ResponseInterface;
```
Send a raw header to the response

```php
$response->setRawHeader("HTTP/1.1 404 Not Found");
```


```php
public function setStatusCode( int $code, string $message = null ): ResponseInterface;
```
Sets the HTTP response code

```php
$response->setStatusCode(404, "Not Found");
```




## Http\Response\Cookies 

[Source on GitHub](https://github.com/phalcon/cphalcon/blob/4.2.x/phalcon/Http/Response/Cookies.zep)


-   __Namespace__

    - `Phalcon\Http\Response`

-   __Uses__
    
    - `Phalcon\Di\AbstractInjectionAware`
    - `Phalcon\Di\DiInterface`
    - `Phalcon\Http\Cookie\CookieInterface`
    - `Phalcon\Http\Cookie\Exception`

-   __Extends__
    
    `AbstractInjectionAware`

-   __Implements__
    
    - `CookiesInterface`

Phalcon\Http\Response\Cookies

This class is a bag to manage the cookies.

A cookies bag is automatically registered as part of the 'response' service
in the DI. By default, cookies are automatically encrypted before being sent
to the client and are decrypted when retrieved from the user. To set sign key
used to generate a message authentication code use
`Phalcon\Http\Response\Cookies::setSignKey()`.

```php
use Phalcon\Di;
use Phalcon\Crypt;
use Phalcon\Http\Response\Cookies;

$di = new Di();

$di->set(
    'crypt',
    function () {
        $crypt = new Crypt();

        // The `$key' should have been previously generated in a cryptographically safe way.
        $key = "T4\xb1\x8d\xa9\x98\x05\\\x8c\xbe\x1d\x07&[\x99\x18\xa4~Lc1\xbeW\xb3";

        $crypt->setKey($key);

        return $crypt;
    }
);

$di->set(
    'cookies',
    function () {
        $cookies = new Cookies();

        // The `$key' MUST be at least 32 characters long and generated using a
        // cryptographically secure pseudo random generator.
        $key = "#1dj8$=dp?.ak//j1V$~%*0XaK\xb1\x8d\xa9\x98\x054t7w!z%C*F-Jk\x98\x05\\\x5c";

        $cookies->setSignKey($key);

        return $cookies;
    }
);
```


### Properties
```php
//
protected $cookies;

//
protected $registered = false;

/**
 * The cookie's sign key.
 * @var string|null
 */
protected $signKey;

//
protected $useEncryption = true;

```

### Methods

```php
public function __construct( bool $useEncryption = bool, string $signKey = null );
```
Phalcon\Http\Response\Cookies constructor


```php
public function delete( string $name ): bool;
```
Deletes a cookie by its name
This method does not removes cookies from the _COOKIE superglobal


```php
public function get( string $name ): CookieInterface;
```
Gets a cookie from the bag


```php
public function getCookies(): array;
```
Gets all cookies from the bag


```php
public function has( string $name ): bool;
```
Check if a cookie is defined in the bag or exists in the _COOKIE
superglobal


```php
public function isUsingEncryption(): bool;
```
Returns if the bag is automatically encrypting/decrypting cookies


```php
public function reset(): CookiesInterface;
```
Reset set cookies


```php
public function send(): bool;
```
Sends the cookies to the client
Cookies aren't sent if headers are sent in the current request


```php
public function set( string $name, mixed $value = null, int $expire = int, string $path = string, bool $secure = null, string $domain = null, bool $httpOnly = null, array $options = [] ): CookiesInterface;
```
Sets a cookie to be sent at the end of the request.

This method overrides any cookie set before with the same name.

```php
use Phalcon\Http\Response\Cookies;

$now = new DateTimeImmutable();
$tomorrow = $now->modify('tomorrow');

$cookies = new Cookies();
$cookies->set(
    'remember-me',
    json_encode(['user_id' => 1]),
    (int) $tomorrow->format('U'),
);
```


```php
public function setSignKey( string $signKey = null ): CookiesInterface;
```
Sets the cookie's sign key.

The `$signKey' MUST be at least 32 characters long
and generated using a cryptographically secure pseudo random generator.

Use NULL to disable cookie signing.

@see \Phalcon\Security\Random


```php
public function useEncryption( bool $useEncryption ): CookiesInterface;
```
Set if cookies in the bag must be automatically encrypted/decrypted




## Http\Response\CookiesInterface ![Interface](https://docs.phalcon.io/assets/images/interface-blue.svg) 

[Source on GitHub](https://github.com/phalcon/cphalcon/blob/4.2.x/phalcon/Http/Response/CookiesInterface.zep)


-   __Namespace__

    - `Phalcon\Http\Response`

-   __Uses__
    
    - `Phalcon\Http\Cookie\CookieInterface`

-   __Extends__
    

-   __Implements__
    

Phalcon\Http\Response\CookiesInterface

Interface for Phalcon\Http\Response\Cookies


### Methods

```php
public function delete( string $name ): bool;
```
Deletes a cookie by its name
This method does not removes cookies from the _COOKIE superglobal


```php
public function get( string $name ): CookieInterface;
```
Gets a cookie from the bag


```php
public function has( string $name ): bool;
```
Check if a cookie is defined in the bag or exists in the _COOKIE superglobal


```php
public function isUsingEncryption(): bool;
```
Returns if the bag is automatically encrypting/decrypting cookies


```php
public function reset(): CookiesInterface;
```
Reset set cookies


```php
public function send(): bool;
```
Sends the cookies to the client


```php
public function set( string $name, mixed $value = null, int $expire = int, string $path = string, bool $secure = null, string $domain = null, bool $httpOnly = null, array $options = [] ): CookiesInterface;
```
Sets a cookie to be sent at the end of the request


```php
public function useEncryption( bool $useEncryption ): CookiesInterface;
```
Set if cookies in the bag must be automatically encrypted/decrypted




## Http\Response\Exception 

[Source on GitHub](https://github.com/phalcon/cphalcon/blob/4.2.x/phalcon/Http/Response/Exception.zep)


-   __Namespace__

    - `Phalcon\Http\Response`

-   __Uses__
    

-   __Extends__
    
    `\Exception`

-   __Implements__
    

Phalcon\Http\Response\Exception

Exceptions thrown in Phalcon\Http\Response will use this class.



## Http\Response\Headers 

[Source on GitHub](https://github.com/phalcon/cphalcon/blob/4.2.x/phalcon/Http/Response/Headers.zep)


-   __Namespace__

    - `Phalcon\Http\Response`

-   __Uses__
    

-   __Extends__
    

-   __Implements__
    
    - `HeadersInterface`

Phalcon\Http\Response\Headers

This class is a bag to manage the response headers


### Properties
```php
//
protected $headers;

```

### Methods

```php
public function get( string $name ): string | bool;
```
Gets a header value from the internal bag


```php
public function has( string $name ): bool;
```
Checks if a header exists


```php
public function remove( string $header ): HeadersInterface;
```
Removes a header to be sent at the end of the request


```php
public function reset();
```
Reset set headers


```php
public function send(): bool;
```
Sends the headers to the client


```php
public function set( string $name, string $value ): HeadersInterface;
```
Sets a header to be sent at the end of the request


```php
public function setRaw( string $header ): HeadersInterface;
```
Sets a raw header to be sent at the end of the request


```php
public function toArray(): array;
```
Returns the current headers as an array




## Http\Response\HeadersInterface ![Interface](https://docs.phalcon.io/assets/images/interface-blue.svg) 

[Source on GitHub](https://github.com/phalcon/cphalcon/blob/4.2.x/phalcon/Http/Response/HeadersInterface.zep)


-   __Namespace__

    - `Phalcon\Http\Response`

-   __Uses__
    

-   __Extends__
    

-   __Implements__
    

Phalcon\Http\Response\HeadersInterface

Interface for Phalcon\Http\Response\Headers compatible bags


### Methods

```php
public function get( string $name ): string | bool;
```
Gets a header value from the internal bag


```php
public function has( string $name ): bool;
```
Checks if a header exists


```php
public function reset();
```
Reset set headers


```php
public function send(): bool;
```
Sends the headers to the client


```php
public function set( string $name, string $value );
```
Sets a header to be sent at the end of the request


```php
public function setRaw( string $header );
```
Sets a raw header to be sent at the end of the request




## Http\ResponseInterface ![Interface](https://docs.phalcon.io/assets/images/interface-blue.svg) 

[Source on GitHub](https://github.com/phalcon/cphalcon/blob/4.2.x/phalcon/Http/ResponseInterface.zep)


-   __Namespace__

    - `Phalcon\Http`

-   __Uses__
    
    - `DateTime`
    - `Phalcon\Http\Response\HeadersInterface`

-   __Extends__
    

-   __Implements__
    

Phalcon\Http\Response

Interface for Phalcon\Http\Response


### Methods

```php
public function appendContent( mixed $content ): ResponseInterface;
```
Appends a string to the HTTP response body


```php
public function getContent(): string;
```
Gets the HTTP response body


```php
public function getHeaders(): HeadersInterface;
```
Returns headers set by the user


```php
public function getStatusCode(): int | null;
```
Returns the status code


```php
public function hasHeader( string $name ): bool;
```
Checks if a header exists


```php
public function isSent(): bool;
```
Checks if the response was already sent


```php
public function redirect( mixed $location = null, bool $externalRedirect = bool, int $statusCode = int ): ResponseInterface;
```
Redirect by HTTP to another action or URL


```php
public function resetHeaders(): ResponseInterface;
```
Resets all the established headers


```php
public function send(): ResponseInterface;
```
Prints out HTTP response to the client


```php
public function sendCookies(): ResponseInterface;
```
Sends cookies to the client


```php
public function sendHeaders(): ResponseInterface | bool;
```
Sends headers to the client


```php
public function setContent( string $content ): ResponseInterface;
```
Sets HTTP response body


```php
public function setContentLength( int $contentLength ): ResponseInterface;
```
Sets the response content-length


```php
public function setContentType( string $contentType, mixed $charset = null ): ResponseInterface;
```
Sets the response content-type mime, optionally the charset


```php
public function setExpires( DateTime $datetime ): ResponseInterface;
```
Sets output expire time header


```php
public function setFileToSend( string $filePath, mixed $attachmentName = null ): ResponseInterface;
```
Sets an attached file to be sent at the end of the request


```php
public function setHeader( string $name, mixed $value ): ResponseInterface;
```
Overwrites a header in the response


```php
public function setJsonContent( mixed $content ): ResponseInterface;
```
Sets HTTP response body. The parameter is automatically converted to JSON

```php
$response->setJsonContent(
    [
        "status" => "OK",
    ]
);
```


```php
public function setNotModified(): ResponseInterface;
```
Sends a Not-Modified response


```php
public function setRawHeader( string $header ): ResponseInterface;
```
Send a raw header to the response


```php
public function setStatusCode( int $code, string $message = null ): ResponseInterface;
```
Sets the HTTP response code



## Http\Server\AbstractMiddleware ![Abstract](https://docs.phalcon.io/assets/images/abstract-green.svg) 

[Source on GitHub](https://github.com/phalcon/cphalcon/blob/4.2.x/phalcon/Http/Server\AbstractMiddleware.zep)


-   __Namespace__

    - `Phalcon\Http\Server`

-   __Uses__
    
    - `Psr\Http\Message\ResponseInterface`
    - `Psr\Http\Message\ServerRequestInterface`
    - `Psr\Http\Server\MiddlewareInterface`
    - `Psr\Http\Server\RequestHandlerInterface`

-   __Extends__
    

-   __Implements__
    
    - `MiddlewareInterface`


Participant in processing a server request and response.

An HTTP middleware component participates in processing an HTTP message:
by acting on the request, generating the response, or forwarding the
request to a subsequent middleware and possibly acting on its response.


### Methods

```php
abstract public function process( ServerRequestInterface $request, RequestHandlerInterface $handler ): ResponseInterface;
```
Process an incoming server request.

Processes an incoming server request in order to produce a response.
If unable to produce the response itself, it may delegate to the provided
request handler to do so.



## Http\Server\AbstractRequestHandler ![Abstract](https://docs.phalcon.io/assets/images/abstract-green.svg) 

[Source on GitHub](https://github.com/phalcon/cphalcon/blob/4.2.x/phalcon/Http/Server\AbstractRequestHandler.zep)


-   __Namespace__

    - `Phalcon\Http\Server`

-   __Uses__
    
    - `Psr\Http\Message\ResponseInterface`
    - `Psr\Http\Message\ServerRequestInterface`
    - `Psr\Http\Server\RequestHandlerInterface`

-   __Extends__
    

-   __Implements__
    
    - `RequestHandlerInterface`


Handles a server request and produces a response.

An HTTP request handler process an HTTP request in order to produce an
HTTP response.


### Methods

```php
abstract public function handle( ServerRequestInterface $request ): ResponseInterface;
```
Handles a request and produces a response.

May call other collaborating code to generate the response.

Source: https://docs.phalcon.io/4.2/api/phalcon_http/index.mdx
