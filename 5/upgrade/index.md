---
title: "Upgrade Guide"
version: "5"
---

> Documentation Index
> Fetch the complete documentation index at: https://docs.phalcon.io/llms.txt
> Use this file to discover all available pages before exploring further.

# Upgrade Guide

# Upgrading to V5

:::info[Upgrading from a previous v5 version?]
[Click here](#upgrading-from-v525-to-v526) for the changes from v5.25 to v5.26.
:::

So you have decided to upgrade to v5! **Congratulations**!!

Phalcon v5 contains a lot of changes in components and interfaces. Upgrading is going to be a time-consuming task, depending on how big and complex your application is. We hope that this document will make your upgrade journey smoother and also offer insight as to why certain changes were made and how they will help the framework in the future.

We will outline the areas that you need to pay attention to and make necessary changes so that your code can run as smoothly as it has been with v4. Although the changes are significant, it is more of a methodical task than a daunting one.

## Requirements

### PHP 8.1

Phalcon v5.14 supports only PHP 8.1 and above. PHP 8.1 [active support][php-support] has already expired, including security fixes. We will be supporting this version for a while longer, offering developers more time to upgrade their applications.

Since Phalcon 4, we have been following the PHP releases and adjusting Phalcon accordingly to work with those releases.

### Installation

Phalcon can be installed using PIE.

```
pie install phalcon
// pie install phalcon/cphalcon-5.20.3
```

**Alternative installation**

Every release of the repository ships the generated C sources of the extension in the `ext/` folder. You do **not** need Zephir to compile Phalcon.

Clone the repository to a location on your file system and check out the release you want to install.

```bash
git clone https://github.com/phalcon/cphalcon
cd cphalcon/
git checkout tags/v5.20.3 ./
```

Compile and install Phalcon with the bundled `install` script

```bash
cd ext/
./install
```

The script runs `phpize`, `./configure --enable-phalcon`, `make` and `make install` for you. Outside a container it uses `sudo` for the `make install` step.

Check the module

```bash
php -m | grep phalcon
```

You will now need to enable Phalcon. Create a file called `phalcon.ini` with `extension=phalcon.so` as its content. The file should be present in:

- Suse: `/etc/php8/conf.d/phalcon.ini`
- CentOS/RedHat/Fedora: `/etc/php.d/phalcon.ini`
- Ubuntu/Debian with Apache2: `/etc/php8/apache2/conf.d/30-phalcon.ini` with this Content:
- Ubuntu/Debian with Php8-FPM: `/etc/php8/fpm/conf.d/30-phalcon.ini`
- Ubuntu/Debian with Php8-CLI: `/etc/php8/cli/conf.d/30-phalcon.ini`

For PHP 8.+ the above paths might differ slightly.

If you prefer to run the build steps yourself (for instance to pass your own `configure` or compiler options), use the standard PHP extension workflow in the same folder:

```bash
cd cphalcon/ext/
phpize
./configure --enable-phalcon
make && make install
```

If you use the above method you will need to add the `extension=phalcon.so` in your `php.ini` both for CLI and the web server.

:::warning[Zephir]
Unless you are making changes to your local copy of the framework and wish to compile those changes, you do not need to use Zephir. However, if you want to, you will have to issue `zephir fullclean` and then `zephir build` with a released `zephir.phar`. `zephir fullclean` deletes the bundled C sources in `ext/`, and regenerates it. The changelog lists which version of Zephir was used to compile Phalcon, so you can download that particular phar file and compile the extension that way.
:::

- - -

## Upgrading from v5.25 to v5.26

Phalcon v5.26 has security corrections. Upgrade as soon as possible. Most of the changes below affect only an application that used the old, incorrect behavior.

:::warning[WARNING]
After the upgrade, delete the cache of the router and the cache of the model binder, if you use them.
:::

### Auth

`Phalcon\Auth\Adapter\AbstractAdapter::burnHash()` makes a hash with the work factor of your application. The constant `DUMMY_HASH` is deprecated, and Phalcon does not use it. If you have your own adapter, call `burnHash()` only when the credentials have a `password`, as the adapters of Phalcon do.

`Phalcon\Auth\Guard\Token::validate()` refuses an empty token and `false`.

### Container

- `Phalcon\Container\Container` gets the constructor parameters from the container for each new object. In v5.25, it kept the ones of the first object, so two objects shared a `TRANSIENT` service.
- `Phalcon\Container\Definition\ServiceDefinition::getConstructorArgs()` returns the arguments of the definition, not the resolved objects.
- With `Phalcon\ADR\Container\AdrProvider`, `Phalcon\Container\Provider\Cli` and `Phalcon\Container\Provider\Web`, the class name of a service, such as `Phalcon\Http\Response`, gives the same object as its interface. In v5.25, it gave a second object. If you bind the interface to a class that does not extend the Phalcon class, a constructor that has the Phalcon class as the type throws a `TypeError`: call `unsetAlias()` with the Phalcon class to get the second object again. If your code has `setAlias(Response::class, ResponseInterface::class)`, remove this line, because it throws `CircularAliasFound`.
- `set()`, `setDefinition()` and `setInstance()` with the name of an alias change the service that the alias names. In v5.25, the container ignored the new service. The `get`, `has` and `unset` methods for definitions and instances also follow an alias.

### DataMapper

- A `Phalcon\DataMapper\Query\Select` with its own values in a condition or a join of a different query throws `Phalcon\DataMapper\Pdo\Exception\InnerSelectHasValues`. In v5.25, it used the values of the outer query. Make the inner query with `subSelect()` of the outer query.
- `Insert` and `Update` bind `null` for `columns(['x' => null])`, and for `column('x')` after an earlier `column('x', 1)`. In v5.25, the value of the last row stayed.
- The type in a `[value, type]` array must be an integer, or PHP throws a `TypeError`. Use the `PDO::PARAM_*` constants.
- `quote()` quotes the name of a table or a column. The documentation said that it quotes a value. If you use it for a value, bind the value with `perform()` (see [Values and SQL Text][datamapper-values]).

### Dispatcher and Application

- If a listener refuses an action and nobody selects a view, `Phalcon\Mvc\Application` gives an empty answer. In v5.25, it rendered the view of the refused action. To show a page, forward to a different action, call `pick()` or set a response with `setReturnedValue()` (see [Refused Actions][dispatcher-refused]). The application does not send `application:viewRender` for a refused action.
- An action is also refused if an exception in `dispatch:beforeCallAction` is handled by a listener.
- If `initialize()` of a controller throws an exception, the next call of `dispatch()` of the same dispatcher calls it again. In v5.25, the action then ran without `initialize()`.
- `dispatch()` removes a value that you set with `setReturnedValue()` before the call. Set it in a listener of `dispatch:beforeDispatchLoop`.
- In the handler of `Phalcon\Mvc\Micro::notFound()`, `getActiveHandler()` and `getReturnedValue()` return `null`. In v5.25, they could return the ones of an earlier call of `handle()`.

### Events

`halt()` does not stop an action. An older example in the documentation used it for a failed authorization check. If you use it for this, return `false` or throw an exception in a listener of `dispatch:beforeExecuteRoute`.

### Forms

- A request cannot change the internal properties of a model. `Phalcon\Forms\Form`, `Phalcon\Filter\Validation` and `Phalcon\Mvc\Model::writeAttribute()` ignore the names of the properties of `Phalcon\Mvc\Model` itself, and do not call its own setters, such as `setSource()`.
- `isValid()` with an entity also writes the keys of the data that have no element in the form. Set `phalcon.form.bind_only_elements` to `1` to write only the elements of the form. We recommend this setting. It will be the only behavior in the next major version.
- The validators of an element with a different `name` attribute get its value. In v5.25, they did not get it, so the form can refuse data that it accepted before. If the data also has the identifier of the element, the form does not write this value to the entity.
- `getValue()` gives the submitted value of an element with a different `name` attribute, so the field keeps it when the form renders again. Elements that share this attribute, such as radio buttons, keep their own values.
- The filters of an element with a different `name` attribute also apply to the value that `isValid()` writes to the entity.
- `isValid()` with an entity and a whitelist writes only the fields of the whitelist. In v5.25, it wrote all the data. If your application needs more fields, add them to the whitelist. The validators of a field that is not in the whitelist get the value of the entity.
- `bind()` throws `Phalcon\Forms\Exceptions\InvalidEntity` for an entity that is not an object. In v5.25, it gave a PHP `Error`.

### Html

`Phalcon\Html\Helper\Input\Checkbox` with the `unchecked` attribute renders `<input type="hidden">`, so browsers send this value. Code that checks only if the field is present (`isset()`, `hasPost()`, `PresenceOf`) must check its value. If a `Phalcon\Forms\Element\Check` has `unchecked` and also `setUncheckedValue()`, `bind()` uses the value of `unchecked`. An array name (`emails[]`) renders no hidden input. `Phalcon\Html\Helper\Input\Radio` ignores `unchecked`.

### Http

- `Phalcon\Http\Request::getClientAddress(true)` uses the header of `setTrustedProxyHeader()` only from a trusted proxy, and only if the value is one address. For an address with a port, a list of addresses or other text, it returns the address of the proxy. Configure the proxy to send only the address.
- `Phalcon\Http\Response::redirect()` and `Phalcon\ADR\Responder\RedirectResponder` refuse a local address that has a backslash or a control character before `?` or `#`, or a space at the start. `redirect()` also checks the address of a named route.

### Image

- `Phalcon\Image\Adapter\Imagick` adds the pixels of all frames and pages for the limit of 50,000,000 pixels. In v5.25, it used only one frame. A large animation, TIFF or PDF can throw `Phalcon\Image\Exceptions\ImageTooLarge`: set a larger `maxPixels`.
- `Phalcon\Image\ImageFactory::newInstance()` has a fifth parameter, `int $maxPixels = 0`. If your class replaces this method, add the parameter. If you do not add it, PHP stops with a fatal error when it loads your class.

### JWT

`Phalcon\Encryption\Security\JWT\Validator` reads the time when it validates a token, and `setToken()` removes the errors of the last token. In v5.25, it kept the time of its constructor.

### Models

- `Phalcon\Mvc\Model\Binder` uses text as the value of the primary key. In v5.25, text was a PHQL condition. If a converter of a route gives a condition, return an array with the parameters of `findFirst()`.
- If there is no record, the parameter of the action is always `null`. In v5.25, it could also be the text of the URL. Declare it as nullable, for example `?Invoices $invoice`.
- The protected method `Phalcon\Mvc\Model\Query::refreshSchemasInIntermediate()` is removed.

### Router

- `Phalcon\Mvc\Router::mount()` keeps the condition and the hostname of a route. If the group also has a condition, the two must accept the request. In v5.25, the ones of the group replaced them.
- `Phalcon\Mvc\Router\Annotations::handle()` replaces the routes of its last call. In v5.25, it added them again. Only the names of the routes of the last call are available for `Phalcon\Mvc\Url`.

### Support

- `Phalcon\Support\Collection::column()` and `where()` use a key of a nested collection before a method or a property with the same name. In v5.25, `column('count')` gave the number of items of each nested collection, also if it had the key `count`.
- `Phalcon\Support\Helper\Json\Decode` obeys the `depth` and `options` arguments. In v5.25, it ignored them. A call with `JSON_BIGINT_AS_STRING` in `options` (also `79`, the old default value) returns a large integer as text. Data that is deeper than `depth` throws `JsonDecodeError`. Without `options`, the result does not change.
- `Phalcon\Support\Helper\Json\Encode` and `Phalcon\Http\Response::setJsonContent()` obey the `depth` argument. Data that is deeper than `depth` throws `JsonEncodeError`.
- A loop in the framework over a value that is not iterable, such as `null`, gives a PHP warning and is skipped, as with `foreach`. In v5.25, it threw an `Exception` with the message "The argument is not initialized or iterable()".

### Translate

`Phalcon\Translate\Interpolator\IndexedArray` returns the text unchanged if a format specifier has a width of more than three digits, such as `%1000s`, or a width that comes from a value, such as `%*d`. In v5.25, it filled the text with spaces to this width.

### Url

- Always call `setBaseUri()`. Without a base URI, `Phalcon\Mvc\Url` uses `SCRIPT_NAME` and `SCRIPT_FILENAME`. In v5.25, it used `PHP_SELF`, which can contain text of the client.
- The component keeps the two leading slashes of a base URI such as `//cdn.example.com/`. In v5.25, `//app/` gave links that start with `/app/`. If your base URI is a local path, start it with one slash.

### Validation

- `Alpha` refuses a value that is not correct UTF-8. `Between` with numeric limits refuses a value that is not a number.
- `File`, `Files` and `StringLength` use the `code` and `label` options in their messages. In v5.25, they ignored them. If you set these options, check the code that reads the message text or `getCode()`. `code` must be a number, and an array of codes or labels must have an entry for each field.
- `json_encode()` of a `Phalcon\Messages\Message` gives the name of the class for an object in the metadata. `getMetaData()` still returns the object.

### View

- `Phalcon\Mvc\View::getRender()` does not use a view that you selected with `pick()` before the call. Call `pick()` in the callback of `getRender()`.
- If a listener of `view:beforeRender` returns `false`, `Phalcon\Mvc\View\Simple::render()` gives empty content. In v5.25, it gave the content of the last render.

### Workers

If one PHP process serves more than one request, for example with FrankenPHP or RoadRunner, call the new method `Phalcon\Session\Manager::reset()` at the end of each request. See [Long-running Workers][workers].

- - -

## Upgrading from v5.24 to v5.25

Phalcon v5.25 adds the folder options of the `Stream` adapters and fixes bugs. The changes below can affect your application.

### Cache and Storage

#### Stream Folder Options

`Phalcon\Storage\Adapter\Stream` and `Phalcon\Cache\Adapter\Stream` have the new options `dirChunkLength` and `dirDepth` (see [Folder Structure][storage-folder-structure]). With the default values, the folders do not change. If you set other values for a store that has data, the adapter does not find the existing entries. Call `clear()` to delete the old files.

#### Overrides of `toDirFromFile()`

The `Stream` adapters get the protected static method `toDirFromFile()` from `Phalcon\Traits\Support\Helper\Str\DirFromFileTrait`. The method has two new parameters: `int $length = 2` and `int $depth = 0`. If your class extends a `Stream` adapter and overrides `toDirFromFile()`, add the two parameters to your method. If you do not add them, PHP stops with a fatal error when it loads your class.

```php
<?php

use Phalcon\Cache\Adapter\Stream;

class InvoiceStream extends Stream
{
    protected static function toDirFromFile(
        string $file,
        bool $filesystemSafe = false,
        int $length = 2,
        int $depth = 0
    ): string {
        return substr($file, 0, 4) . '/';
    }
}
```

### Support Helpers

#### `Arr\Order`

`Phalcon\Support\Helper\Arr\Order::__invoke()` returns all the items of the collection. Items with an equal attribute value stay in the order of the collection. In v5.24, the helper kept only the last item for each attribute value. If your code used the helper to remove duplicates, remove them in your code.

#### `Str\Increment` and `Str\Decrement`

`Phalcon\Support\Helper\Str\Increment::__invoke()` and `Phalcon\Support\Helper\Str\Decrement::__invoke()` use only the last part of the text, after the last separator, as the number. They use it only when it has digits only. In v5.24, they used the second part and cast it to an integer. `Decrement` returns a text without a number unchanged.

| Text        | `increment` v5.24 | `increment` v5.25 | `decrement` v5.24 | `decrement` v5.25 |
|-------------|-------------------|-------------------|-------------------|-------------------|
| `my_file_1` | `my_1`            | `my_file_2`       | `my`              | `my_file`         |
| `file_2a`   | `file_3`          | `file_2a_1`       | `file_1`          | `file_2a`         |
| `file`      | `file_1`          | `file_1`          | `file_0`          | `file`            |

### Validation

#### Combined Fields and `allowEmpty`

A validator for a combination of fields, for example `Uniqueness`, with the `allowEmpty` option is skipped if any of its fields is empty. In v5.24, only the first field decided. Thus, a validator that ran in v5.24 because the first field was not empty is now skipped when another field is empty. To use the rule of a database unique index, set `allowEmpty` to `[null]` (see [Uniqueness][filter-validation-uniqueness]).

#### `Identical`

`Phalcon\Filter\Validation\Validator\Identical` without the `allowEmpty` option fails for a missing field (`null`). In v5.24, the per-field form, for example `['accepted' => ['terms' => '']]`, accepted a missing field when the expected value was `null`, `""`, `false` or `0`. The expected value `0` or `"0"` now works. In v5.24, it made the validation fail for all the values.

- - -

## Upgrading from v5.23 to v5.24

Phalcon v5.24 supports PHP 8.6, fixes many bugs and makes some components faster. The changes below can affect your application. Most of them affect only a class in your application that extends a Phalcon class and overrides a method.

### Callbacks

A callback that Phalcon cannot call now throws the PHP `TypeError` of `call_user_func()` or `call_user_func_array()`. Examples are a function or a method that does not exist, a method that is not public, and an object with no `__invoke()` method. In v5.23, Phalcon gave a warning and returned `null`. This change comes from Zephir 1.9.0. It applies, for example, to:

- The service definitions and the `calls` of `Phalcon\Di`.
- The sanitizers of `Phalcon\Filter\Filter`.
- The helpers of `Phalcon\Html\TagFactory` and `Phalcon\Support\HelperFactory`.
- The dispatcher actions.
- The handlers of `Phalcon\Mvc\Micro`.
- The converters of the router.
- The callback of `Phalcon\Mvc\Model\Resultset::filter()`.

If your code checks for the warning or for `null`, catch `TypeError`.

### Acl

#### Names With the Delimiter

`Phalcon\Acl\Adapter\Memory::addRole()` and `addComponent()` throw `Phalcon\Acl\Exceptions\ForbiddenDelimiter` when the name of a custom `RoleInterface` or `ComponentInterface` object contains `!`. The `Role` and `Component` classes already throw this exception. In v5.23, the adapter accepted the name. Thus, a role, a component and an access could share the access key of another role, component and access.

#### Callbacks That Cannot Be Called

`Phalcon\Acl\Adapter\Memory::isAllowed()` denies the access when the rule has a callback that the ACL cannot call. Examples are a function that does not exist and a method that is not public. In v5.23, the ACL ignored the callback and used only the rule. Make sure that each rule callback is a closure, a public method or a function that exists.

#### Access Check Events

`Phalcon\Acl\Adapter\Memory::isAllowed()` fires `acl:afterCheckAccess` also for a role that does not exist. The `granted` value of the event is the result of the default action. A listener of this event now also gets these checks.

`isAllowed()` calls `fireManagerEvent()` for the `acl:afterCheckAccess` event only when an events manager is set. A subclass that overrides the protected `fireManagerEvent()` method no longer gets this call when no events manager is set. The `acl:beforeCheckAccess` event does not change.

### Annotations

#### Cache Files That Do Not Hold Annotations

`Phalcon\Annotations\Adapter\Stream::read()` returns `false` when the cache file does not hold a `Phalcon\Annotations\Reflection` object. Examples are an object of a class that is not allowed, an array, a string, an integer and `null`. In v5.23, `read()` returned that value. `get()` now parses the class again and writes a new cache file, the same as for a missing cache file.

#### Cache File Header

`Phalcon\Annotations\Adapter\Stream::write()` puts `<?php __halt_compiler();` (`Stream::FILE_HEADER`) at the start of each cache file, and `read()` removes it. PHP stops at this header, so a web request that runs a cache file shows nothing. `read()` also reads the cache files of v5.23, which have no header.

v5.23 and earlier versions cannot read the new cache files. If you go back to an earlier version, clear the `annotationsDir` folder.

### Auth

`Phalcon\Auth\Manager::access()` throws `Phalcon\Container\Exceptions\Exception` when the access gate is registered in `Phalcon\Di\Di` as a built object with `set()`. It already threw this exception for `setShared()`. Register the class name or a closure, so that each activation gets a new gate.

### Cache and Storage

`Phalcon\Cache\AbstractCache` and `Phalcon\Storage\Adapter\AbstractAdapter` call `fireManagerEvent()` only when an events manager is set. A subclass that overrides the protected `fireManagerEvent()` method no longer gets these calls when no events manager is set. With an events manager, nothing changes.

### Config

`Phalcon\Config\Config::path()` no longer calls `has()` for each key of the path. It calls `has()` for the full path. It calls `has()` for the last key only when `get()` returns `null` and the default value is not `null`. A subclass of `Config` or of its adapters that overrides `has()` no longer controls the key walk. The result of `path()` does not change. A path through a value that is not a collection still throws an `Error`. The message of the error now names `get()` instead of `has()`.

`Phalcon\Config\Config::setData()` calls `validateType()` only when the config has a type. A subclass of `Config` or of its adapters that overrides the protected `validateType()` method no longer gets this call when the config has no type. With a type, nothing changes.

### Container Definitions

The factory closure that `Phalcon\Container\Definition\Processor\ObjectProcessor::process()` sets now declares one optional parameter, the container. `Phalcon\Container\Definition\ServiceDefinition::buildService()` already calls the factory with the container. A call with no arguments still works, and the returned object does not change.

### Db References

#### SQLite Composite Keys

`Phalcon\Db\Adapter\Pdo\Sqlite::describeReferences()` gives one reference for each foreign key. A composite key is one reference with all its columns, in the order of the key. In v5.23, it gave one reference for each column of the key.

The name of each reference comes from the `id` of `PRAGMA foreign_key_list` (`foreign_key_<id>`), not from the row number. For a table with only single-column keys, the names do not change. For a table with a composite key, the names of the keys that come after it in `PRAGMA foreign_key_list` change, because there are fewer references.

```sql
CREATE TABLE orders (
    id      INTEGER PRIMARY KEY,
    user_id INT REFERENCES users (id),
    ca      INT,
    cb      INT,
    FOREIGN KEY (ca, cb) REFERENCES customers (a, b)
);
```

| Reference       | v5.23                   | v5.24                                      |
|-----------------|-------------------------|--------------------------------------------|
| `foreign_key_0` | `ca` to `customers.a`   | `['ca', 'cb']` to `customers` `['a', 'b']` |
| `foreign_key_1` | `cb` to `customers.b`   | `['user_id']` to `users` `['id']`          |
| `foreign_key_2` | `user_id` to `users.id` | -                                          |

#### PostgreSQL Referenced Schema

`Phalcon\Db\Dialect\Postgresql::describeReferences()` gives the schema of the referenced table as `REFERENCED_TABLE_SCHEMA`, and `Phalcon\Db\Adapter\Pdo\Postgresql::describeReferences()` gives it in `Reference::getReferencedSchema()`, for example `public`. In v5.23, both gave the name of the database. If your code compares `getReferencedSchema()` with the name of the database, compare it with the name of the schema.

```php
<?php

// billing.invoices has a foreign key to public.customers
$references = $connection->describeReferences('invoices', 'billing');

foreach ($references as $reference) {
    // v5.23: the name of the database
    // v5.24: 'public'
    echo $reference->getReferencedSchema(), PHP_EOL;
}
```

### Flash

`Phalcon\Flash\AbstractFlash` returns the default message template as a constant, and it does not call `toInterpolate()` for the template. A subclass of `Phalcon\Flash\Direct` or `Phalcon\Flash\Session` that overrides the protected static `toInterpolate()` method gets one call for each message with automatic HTML, instead of two. The output does not change.

### Html Link

`Phalcon\Html\Link\LinkProvider::getLinks()` and `Phalcon\Html\Link\EvolvableLinkProvider::getLinks()` return arrays with `spl_object_id()` keys (integers). In v5.23, the keys came from `spl_object_hash()` (strings). If your code makes or finds these keys with `spl_object_hash()`, use `spl_object_id()`. `getLinksByRel()` does not change.

### Mvc Model

#### Source Attribute

`Phalcon\Mvc\Model\Manager::getModelSource()` reads the `Phalcon\Annotations\Models\MetaData\Source` attribute of a model class when the `annotations` service uses `Phalcon\Annotations\AttributesReader`. A model with `#[Source('x')]` and no `setSource()` call now uses the table `x`, with the model prefix. In v5.23, it used the name of its class. A `Source` attribute with a table that is missing, empty or not a string throws `Phalcon\Mvc\Model\Exception`. With the default docblock reader, nothing changes.

#### Resultset Cache

`Phalcon\Mvc\Model\Resultset\Simple` and `Phalcon\Mvc\Model\Resultset\Complex` no longer put their cache in the serialized data (`serialize()` and `__serialize()`). A resultset that comes from the models cache, or from `unserialize()`, returns `null` from `getCache()`. In v5.23, it returned a copy of the cache with no connection. If your code needs the cache, get the `modelsCache` service from the container. In data that an earlier version serialized, Phalcon ignores the cache entry.

### Mvc Router

`Phalcon\Mvc\Router\Route::getIndexData()` calls `getCompiledHostName()` only when the route has a host name. For a route with no host name, `getIndexData()[3]` is `null`, also when a subclass overrides `getCompiledHostName()`. Routing does not change.

### Paginator

`Phalcon\Paginator\Adapter\AbstractAdapter` creates the repository in its constructor. A custom adapter that overrides `__construct()` must call `parent::__construct()`. If it does not, `getRepository()` throws an `Error`.

```php
<?php

namespace App\Paginator;

use Phalcon\Paginator\Adapter\AbstractAdapter;

class Invoices extends AbstractAdapter
{
    public function __construct(array $config)
    {
        parent::__construct($config);

        // ...
    }
}
```

### PHQL Settings

The PHQL parser reads `orm.enable_literals` and `orm.cache_level` from `Phalcon\Support\Settings`. A value that you set with `Phalcon\Mvc\Model::setup()` (`phqlLiterals`) or with `Settings::set()` has priority over the INI value. In v5.23, the parser used only the INI value.

Thus, when `phqlLiterals` is `false`, a PHQL statement with a literal throws `Phalcon\Mvc\Model\Exception`. In v5.23, the statement runs.

```php
<?php

use Phalcon\Mvc\Model;

Model::setup(['phqlLiterals' => false]);

// v5.23: the statement runs
// v5.24: Phalcon\Mvc\Model\Exception
$invoices = $modelsManager->executeQuery(
    'SELECT * FROM Invoices WHERE inv_status_flag = 1'
);
```

Use bound parameters in place of the literals:

```php
<?php

$invoices = $modelsManager->executeQuery(
    'SELECT * FROM Invoices WHERE inv_status_flag = :status:',
    [
        'status' => 1,
    ]
);
```

### Queue

`Phalcon\Queue\Consumer\Worker::handleSignal()` has a second optional parameter. A subclass that overrides this method must declare the same parameters. If it does not, PHP stops with a fatal error when it loads the class.

```php
<?php

namespace App\Queue;

use Phalcon\Queue\Consumer\Worker as PhalconWorker;

class Worker extends PhalconWorker
{
    public function handleSignal(int $signal, ?array $info = null): void
    {
        parent::handleSignal($signal, $info);
    }
}
```

### Return Types

Some methods declare a different return type in v5.24. The returned values do not change.

| Method                                                 | v5.23                                 | v5.24                           |
|--------------------------------------------------------|---------------------------------------|---------------------------------|
| `Phalcon\Contracts\Db\Adapter\Adapter::fetchColumn()`  | `string\|bool`                        | `mixed`                         |
| `Phalcon\Db\Adapter\AbstractAdapter::fetchColumn()`    | `string\|bool`                        | `mixed`                         |
| `Phalcon\Db\Dialect::checkColumnType()`                | `string`                              | `int`                           |
| `Phalcon\Http\Request\Bag\AbstractBag::normalizeKey()` | `string`                              | `int\|string`                   |
| `Phalcon\Mvc\Model\Query::getCache()`                  | `Phalcon\Db\Adapter\AdapterInterface` | `?Phalcon\Cache\CacheInterface` |

- `fetchColumn()` returns the value from the database driver, for example an `int`, a `float`, a `string` or `null`, or `false` when the query returns no rows. A class that overrides it can keep the `string|bool` return type.
- `normalizeKey()` returns an `int` key as an `int`. A class that overrides it can keep the `string` return type.
- A class that overrides `checkColumnType()` or `getCache()` must declare a compatible return type: `int` for `checkColumnType()`, and `?Phalcon\Cache\CacheInterface` or `Phalcon\Cache\CacheInterface` for `getCache()`. If it does not, PHP stops with a fatal error when it loads the class.

### Security

`Phalcon\Encryption\Security::hash()` uses the work factor (`getWorkFactor()`, default `10`) when the `cost` option is empty (`null`, `0`, `'0'`, `false` or `''`), the same as when the option is not set. In v5.23, it used the cost `4`. The new hashes take more time to make. `checkHash()` still verifies the earlier hashes, because each hash contains its cost.

```php
<?php

use Phalcon\Encryption\Security;

$security = new Security();
$hash     = $security->hash('s3cr3t', ['cost' => 0]);

// v5.23: '$2y$04$...'
// v5.24: '$2y$10$...'
```

`hash()` also changes a numeric string `cost` option to an integer. A fractional value, for example `'5.7'`, becomes `5`. In v5.23, the `CRYPT_BLOWFISH_A` and `CRYPT_BLOWFISH_X` algorithms put the string in the salt (`$2a$5.7$`), and `crypt()` returned the failure string `*0`. Integer costs and integer strings, for example `'5'`, give the same hashes as before.

### Session

`Phalcon\Session\Adapter\AbstractAdapter` and `Phalcon\Session\Adapter\Noop` implement `SessionIdInterface` with `create_sid(): string`. This removes a PHP 8.6 deprecation.

- A subclass that overrides `create_sid()` must declare the `string` return type.
- The adapter makes the new session IDs, as 32 hex characters. Thus, `session.sid_length` and `session.sid_bits_per_character` no longer apply to these adapters.
- A custom handler that implements `SessionHandlerInterface` directly must add `create_sid()` and `validateId()`, to prevent the PHP 8.6 deprecation.

### Support Collection

`Phalcon\Support\Collection::remove()` no longer calls `has()`, and it calls the protected `processKey()` method one time instead of two. A subclass that overrides `has()` no longer controls what `remove()`, `__unset()` and `offsetUnset()` do.

`Phalcon\Support\Collection::setData()` calls `validateType()` only when the collection has a type. A subclass that overrides the protected `validateType()` method no longer gets this call when the collection has no type. This is also true for the calls from the constructor, `init()`, `set()`, `offsetSet()` and `__set()`. With a type, nothing changes.

### Support Debug

`Phalcon\Support\Debug` records the output buffer level when you create it. `onUncaughtException()` discards all the output buffers that start after that point. It keeps the buffers that started before it, for example from `output_buffering` or `zlib.output_compression` in `php.ini`. In v5.23, it discarded only the top buffer, also when that buffer started before `Debug` was created. To discard the output of your own buffers, create `Debug` before you start them.

### Volt

The [Volt][phalcon-volt] parser no longer has the `{% cache %}` and `{% endcache %}` tags. A template with these tags gives a syntax error. Remove the tags from your templates.

- - -

## Upgrading from v5.22 to v5.23

Phalcon v5.23 makes many components faster. Most of these changes do not change what your application sees. The changes below can affect your application. Most of them affect only a class in your application that extends a Phalcon class and overrides a method.

### Container Definitions

A subclass of `Phalcon\Container\Definition\ServiceDefinition` that overrides the protected `checkFrozen()` method gets the call from the setters only when the definition is frozen. In v5.22, it got the call on each setter call.

### Db Dialect

#### Plain Columns

`Phalcon\Db\Dialect::getSqlColumn()` resolves a plain column (`[field, domain, alias]`) with `prepareQualified()` directly. `Phalcon\Mvc\Model\Query` uses this form for each model attribute. A dialect subclass that overrides the public `getSqlExpression()` method no longer gets the call (with a `qualified` expression) from `getSqlColumn()` for such a column. An override of `prepareQualified()` gets the same calls as before. The scalar (`[array, ...]`), `*` and typed (`['type' => ...]`) column forms still call `getSqlExpression()`. The SQL does not change.

#### Columns With No Alias

`Phalcon\Db\Dialect::getSqlColumn()` returns the column SQL directly when the column has no alias. A dialect subclass that overrides the protected `prepareColumnAlias()` method no longer gets the call (with a `null` alias) from `getSqlColumn()` for such a column. The calls for a column with an alias (`[field, domain, alias]` with an alias that is not empty, or an `alias` or `sqlAlias` key) are the same as before. The SQL does not change.

### Http Response

`Phalcon\Http\Response::sendHeaders()` calls `fireManagerEvent()` for the `response:beforeSendHeaders` and `response:afterSendHeaders` events only when an events manager is set. A subclass of `Response` that overrides the protected `fireManagerEvent()` method no longer gets these two calls when no events manager is set. With an events manager, nothing changes.

### Mvc Micro

When the `router` service has the default definition (the `Phalcon\Mvc\Router` class name, as in `Phalcon\Di\FactoryDefault`), `Phalcon\Mvc\Micro::getRouter()` gets the router without its two default routes. `getRouter()` removes these routes with `clear()` in all cases. This change has three effects:

- The routes of a Micro application get route IDs that are 2 lower. Code that reads the IDs with `getRouteId()` is not affected.
- The `di:beforeServiceResolve` and `di:afterServiceResolve` events get `"parameters" => [false]` for the `router` service. In v5.22, they got `null`.
- A `Micro` subclass that overrides `getSharedService()` no longer gets the `router` call from `getRouter()` for the default definition.

### Mvc Model

`Phalcon\Mvc\Model::cloneResultMap()` reads the model metadata only when it needs it. For a row with no `null` value, it does not need the metadata. This has two effects for such a row:

- A hydrated model does not get its `modelsMetaData` property at hydration. `dump()` and `var_dump()` show `null` for this property until the first `getModelsMetaData()` call.
- When the Di container has no `modelsMetadata` service, a direct `cloneResultMap()` call no longer throws an exception. `find()`, `findFirst()` and PHQL read the metadata before the hydration, so for them nothing changes.

### Mvc Router

#### Matches After a Static Route

`Phalcon\Mvc\Router::getMatches()` and `Phalcon\Cli\Router::getMatches()` return an empty array after a static-route match, or when no route matches. In v5.22, they returned the matches of an earlier `handle()` call. If your code reads the matches after such a request, it now gets an empty array.

#### Route Constructor

`Phalcon\Mvc\Router\Route::__construct()` stores the HTTP methods directly and does not call `via()`. A subclass that overrides `via()` does not get the call from the constructor. A call to `setHttpMethods()` or `via()` still runs the override.

### Volt Compiler

#### Compilation State

`Phalcon\Mvc\View\Engine\Volt\Compiler` resets the compilation state at the start of each compilation in `compileSource()`, and not at the start of each `compile()` call. `compileFile()` and `compileString()` call `compileSource()`. The compilation state is in these protected properties: `extended`, `extendedBlocks`, `blocks`, `level`, `foreachLevel`, `blockLevel` and `exprLevel`.

This change affects your application only if one of your classes extends the Volt compiler:

- When `compile()` uses the compiled file, the state stays from the last compilation. A subclass that reads these properties after such a `compile()` call gets that state. In v5.22, it got the reset values.
- A subclass that overrides `compileSource()` and does not call the parent method does not get the reset.

#### Volt Output

The output of [Volt][phalcon-volt] can change if your code calls `compileFile()` or `compileString()`. When one compiler compiles more than one template with these methods, a template no longer gets the blocks or the `{% extends %}` state of an earlier template. The output of `Phalcon\Mvc\View` does not change: the Volt engine calls `compile()`, which also reset the state in v5.22.

For example, `login.volt` extends `base.volt` and makes the `header` block empty. `main.volt` extends `base.volt` and does not change the `header` block. In v5.22, `main.volt` compiled with `compileFile()` after `login.volt` had an empty `header` block. In v5.23, it has the `header` block of `base.volt`.

Templates that your code compiled with these methods before the upgrade can have the old output. Remove these compiled templates after the upgrade, so that the compiler makes them again.

#### Template Paths

`Phalcon\Mvc\View\Engine\Volt\Compiler::compile()` keeps the virtual path of each template path. The virtual path comes from `realpath()` and the `separator` option. The compiler keeps it when the `path` option is a string that is not empty and the template file exists. `realpath()` runs one time for each template path and compiler instance.

The compiler uses the kept path until the next `setOptions()` or `setOption()` call. This is also true when one of these changes occurs after the first `compile()` call:

- A template file is moved or removed.
- A symbolic link in the template path changes.
- The current directory changes (for a relative template path).

`clearstatcache()` does not clear the kept paths. A subclass that changes the protected `options` property directly does not clear them. A closure in the `path` option is called on each call, as before.

- - -

## Upgrading from v5.20 to v5.21

Phalcon v5.21 adds native types to class properties that did not have a type. Some of these properties now have an object type. For example, the `$eventsManager` property is now `?Phalcon\Events\ManagerInterface`.

This change affects your application only if one of your classes extends a Phalcon class and declares one of these properties again. PHP requires that a child class declares an inherited property with the same type as the parent class. If the types are not the same, PHP stops with a fatal error when it loads your class:

```text
Fatal error: Type of App\Mvc\View::$eventsManager must be ?Phalcon\Events\ManagerInterface (as in class Phalcon\Mvc\View)
```

To correct the error, do one of these steps:

- Remove the property from your class. Your class inherits the property from the Phalcon class.
- Declare the property with the same type as the Phalcon class.

```php
<?php

namespace App\Mvc;

use Phalcon\Events\ManagerInterface;
use Phalcon\Mvc\View as PhalconView;

class View extends PhalconView
{
    // v5.20 - causes a fatal error in v5.21
    // protected $eventsManager;

    // v5.21
    protected ?ManagerInterface $eventsManager = null;
}
```

### New Property Types

The properties below had no type in v5.20. In v5.21 they have an object type. The list shows the class that declares each property. A class that extends one of these classes inherits the new type. For example, `Phalcon\Db\Adapter\Pdo\Mysql` inherits `$eventsManager` from `Phalcon\Db\Adapter\AbstractAdapter`.

Changes to `private` properties are not in the list, because they do not affect a child class.

**Container**

- `Phalcon\Container\Container`
    - Changed `$resolver` from no type to `Phalcon\Container\Resolver\Resolver`

**DataMapper**

- `Phalcon\DataMapper\Pdo\Connection\AbstractConnection`
    - Changed `$profiler` from no type to `Phalcon\DataMapper\Pdo\Profiler\ProfilerInterface`
- `Phalcon\DataMapper\Query\AbstractQuery`
    - Changed `$bind` from no type to `Phalcon\DataMapper\Query\Bind`
    - Changed `$connection` from no type to `Phalcon\DataMapper\Pdo\Connection`

**Db**

- `Phalcon\Db\Adapter\AbstractAdapter`
    - Changed `$dialect` from no type to `Phalcon\Db\DialectInterface`
    - Changed `$eventsManager` from no type to `?Phalcon\Events\ManagerInterface`

**Di**

- `Phalcon\Di\Di`
    - Changed `$eventsManager` from no type to `?Phalcon\Events\ManagerInterface`

**Domain**

- `Phalcon\Domain\Payload\Payload`
    - Changed `$exception` from no type to `?Throwable`

**Encryption**

- `Phalcon\Encryption\Crypt`
    - Changed `$padFactory` from no type to `Phalcon\Encryption\Crypt\PadFactory`
- `Phalcon\Encryption\Security`
    - Changed `$random` from no type to `Phalcon\Encryption\Security\Random`
- `Phalcon\Encryption\Security\Uuid\AbstractUuid`
    - Changed `$nodeProvider` (static) from no type to `?Phalcon\Encryption\Security\Uuid\NodeProviderInterface`

**Events**

- `Phalcon\Events\AbstractEventsAware`
    - Changed `$eventsManager` from no type to `?Phalcon\Events\ManagerInterface`

**Filter**

- `Phalcon\Filter\Validation`
    - Changed `$messages` from no type to `Phalcon\Messages\Messages`

**Flash**

- `Phalcon\Flash\AbstractFlash`
    - Changed `$escaperService` from no type to `?Phalcon\Html\Escaper\EscaperInterface`
    - Changed `$sessionService` from no type to `?Phalcon\Session\ManagerInterface`

**Forms**

- `Phalcon\Forms\Element\AbstractElement`
    - Changed `$form` from no type to `?Phalcon\Forms\Form`
    - Changed `$messages` from no type to `Phalcon\Messages\Messages`
    - Changed `$tagFactory` from no type to `?Phalcon\Html\TagFactory`
- `Phalcon\Forms\Form`
    - Changed `$messages` from no type to `Phalcon\Messages\Messages`
    - Changed `$tagFactory` from no type to `?Phalcon\Html\TagFactory`
    - Changed `$validation` from no type to `?Phalcon\Filter\Validation\ValidationInterface`
- `Phalcon\Forms\Manager`
    - Changed `$locator` from no type to `Phalcon\Forms\FormsLocator`

**Mvc**

- `Phalcon\Mvc\Micro`
    - Changed `$eventsManager` from no type to `?Phalcon\Events\ManagerInterface`
    - Changed `$modelBinder` from no type to `?Phalcon\Mvc\Model\BinderInterface`
    - Changed `$router` from no type to `?Phalcon\Mvc\RouterInterface`
- `Phalcon\Mvc\Model`
    - Changed `$modelsManager` from no type to `?Phalcon\Mvc\Model\ManagerInterface`
    - Changed `$modelsMetaData` from no type to `?Phalcon\Mvc\Model\MetaDataInterface`
- `Phalcon\Mvc\Model\Binder`
    - Changed `$cache` from no type to `?Phalcon\Cache\Adapter\AdapterInterface`
- `Phalcon\Mvc\Model\Eager\Loader`
    - Changed `$manager` from no type to `Phalcon\Mvc\Model\ManagerInterface`
- `Phalcon\Mvc\Model\Manager`
    - Changed `$builder` from no type to `?Phalcon\Mvc\Model\Query\BuilderInterface`
    - Changed `$container` from no type to `?Phalcon\Di\DiInterface`
    - Changed `$eventsManager` from no type to `?Phalcon\Events\ManagerInterface`
- `Phalcon\Mvc\Model\MetaData`
    - Changed `$adapter` from no type to `?Phalcon\Cache\Adapter\AdapterInterface`
    - Changed `$container` from no type to `?Phalcon\Di\DiInterface`
    - Changed `$strategy` from no type to `?Phalcon\Mvc\Model\MetaData\Strategy\StrategyInterface`
- `Phalcon\Mvc\Model\Query`
    - Changed `$container` from no type to `?Phalcon\Di\DiInterface`
    - Changed `$transaction` from no type to `?Phalcon\Mvc\Model\TransactionInterface`
- `Phalcon\Mvc\Model\Query\Status`
    - Changed `$model` from no type to `?Phalcon\Mvc\ModelInterface`
- `Phalcon\Mvc\Model\Transaction`
    - Changed `$manager` from no type to `?Phalcon\Mvc\Model\Transaction\ManagerInterface`
    - Changed `$rollbackRecord` from no type to `?Phalcon\Mvc\ModelInterface`
- `Phalcon\Mvc\Model\Transaction\Failed`
    - Changed `$record` from no type to `?Phalcon\Mvc\ModelInterface`
- `Phalcon\Mvc\Model\Transaction\Manager`
    - Changed `$container` from no type to `?Phalcon\Di\DiInterface`
- `Phalcon\Mvc\Model\ValidationFailed`
    - Changed `$model` from no type to `Phalcon\Mvc\ModelInterface`
- `Phalcon\Mvc\Router`
    - Changed `$eventsManager` from no type to `?Phalcon\Events\ManagerInterface`
    - Changed `$matchedRoute` from no type to `?Phalcon\Mvc\Router\RouteInterface`
    - Changed `$pendingCache` from no type to `?Phalcon\Cache\Adapter\AdapterInterface`
- `Phalcon\Mvc\Url`
    - Changed `$router` from no type to `?Phalcon\Mvc\RouterInterface`
- `Phalcon\Mvc\View`
    - Changed `$eventsManager` from no type to `?Phalcon\Events\ManagerInterface`
- `Phalcon\Mvc\View\Engine\AbstractEngine`
    - Changed `$eventsManager` from no type to `?Phalcon\Events\ManagerInterface`
- `Phalcon\Mvc\View\Engine\Volt`
    - Changed `$eventsManager` from no type to `?Phalcon\Events\ManagerInterface`
- `Phalcon\Mvc\View\Engine\Volt\Compiler`
    - Changed `$container` from no type to `?Phalcon\Di\DiInterface`
- `Phalcon\Mvc\View\Simple`
    - Changed `$eventsManager` from no type to `?Phalcon\Events\ManagerInterface`

### Removed Property Types

In v5.20.3, the properties below lost their type. This affects you only if you upgrade from v5.20.0, v5.20.1 or v5.20.2. If your class declares one of these properties again with the `array` type, remove the type. If you do not, PHP stops with a fatal error:

```text
// PHP 8.1 - 8.4
Fatal error: Type of App\Http\Request::$queryFilters must not be defined (as in class Phalcon\Http\Request)

// PHP 8.5
Fatal error: Type of App\Http\Request::$queryFilters must be omitted to match the parent definition in class Phalcon\Http\Request
```

**Http**

- `Phalcon\Http\Request`
    - Changed `$queryFilters` from `array` to no type
    - Changed `$trustedProxies` from `array` to no type
- `Phalcon\Http\Response\Headers`
    - Changed `$headers` from `array` to no type

### Removed Properties

The properties below do not exist in v5.21. If your class reads or writes one of them, change your code.

- `Phalcon\Encryption\Crypt\PadFactory::$exception`. Use `getExceptionClass()` instead.
- `Phalcon\Flash\AbstractFlash::$interpolator`. The class now uses `toInterpolate()` from `Phalcon\Traits\Support\Helper\Str\InterpolateTrait`.

- - -

## General Notes

One of the biggest changes with this release is that we no longer have top-level classes. All top-level classes have been moved into relevant namespaces (except `Phalcon\Tag`). For instance `Phalcon\Loader` has been moved to `Phalcon\Autoload\Loader`. This change was necessary for the future expansion of the project.

**Summary**

| v4                   | v5                                           |
|----------------------|----------------------------------------------|
| `Phalcon\Cache`      | `Phalcon\Cache\Cache`                        |
| `Phalcon\Collection` | `Phalcon\Support\Collection`                 |
| `Phalcon\Config`     | `Phalcon\Config\Config`                      |
| `Phalcon\Container`  | `Phalcon\Container\Container`                |
| `Phalcon\Crypt`      | `Phalcon\Encryption\Crypt`                   |
| `Phalcon\Debug`      | `Phalcon\Support\Debug`                      |
| `Phalcon\Di`         | `Phalcon\Di\Di`                              |
| `Phalcon\Escaper`    | `Phalcon\Html\Escaper`                       |
| `Phalcon\Exception`  | Removed                                      |
| `Phalcon\Filter`     | `Phalcon\Filter\Filter`                      |
| `Phalcon\Helper`     | Removed in favor of `Phalcon\Support\Helper` |
| `Phalcon\Loader`     | `Phalcon\Autoload\Loader`                    |
| `Phalcon\Logger`     | `Phalcon\Logger\Logger`                      |
| `Phalcon\Kernel`     | Removed                                      |
| `Phalcon\Registry`   | `Phalcon\Support\Registry`                   |
| `Phalcon\Security`   | `Phalcon\Encryption\Security`                |
| `Phalcon\Text`       | Removed in favor of `Phalcon\Support\Helper` |
| `Phalcon\Url`        | `Phalcon\Mvc\Url`                            |
| `Phalcon\Validation` | `Phalcon\Filter\Validation`                  |
| `Phalcon\Version`    | `Phalcon\Support\Version`                    |

## Changes

### Acl

![](https://docs.phalcon.io/assets/images/status-changes-required-red.svg) [![](https://docs.phalcon.io/assets/images/status-docs.svg)][phalcon-acl]

The [ACL][phalcon-acl] component has had some methods and components renamed. The functionality remains the same as in previous versions.

- Renamed `Phalcon\Acl\ComponentAware` to `Phalcon\Acl\ComponentAwareInterface`
- Renamed `Phalcon\Acl\RoleAware` to `Phalcon\Acl\RoleAwareInterface`

#### `Acl\Adapter\Memory` - `Acl\Adapter\AdapterInterface`

- Added `getInheritedRoles()` to return an array of the inherited roles in the adapter.

---

### Annotations

![](https://docs.phalcon.io/assets/images/status-no-changes-blue.svg) [![](https://docs.phalcon.io/assets/images/status-docs.svg)][phalcon-annotations]

---

### Application

![](https://docs.phalcon.io/assets/images/status-changes-required-red.svg) [![](https://docs.phalcon.io/assets/images/status-docs.svg)][phalcon-application]

#### `Phalcon\Application\AbstractApplication`

- The `getEventsManager()` now returns a `Phalcon\Events\ManagerInterface` or `null`

---

### Assets

![](https://docs.phalcon.io/assets/images/status-changes-required-red.svg) [![](https://docs.phalcon.io/assets/images/status-docs.svg)][phalcon-assets]

The [Assets][phalcon-assets] component has had changes to the interface as well and some methods were renamed. The functionality remains the same as in previous versions.

#### `Phalcon\Assets\Asset`

- `getAssetKey()` now uses `sha256` to compute the key
- Renamed `getLocal()` to `isLocal()`
- Renamed `setLocal()` to `setIsLocal()`

#### `Phalcon\Assets\Collection`

- The class now uses `ArrayIterator` instead of `Iterator`
- Renamed `getLocal()` to `isLocal()`
- Renamed `setLocal()` to `setIsLocal()`
- Renamed `getTargetLocal()` to `getTargetIsLocal()`
- Renamed `setTargetLocal()` to `setTargetIsLocal()`
- Removed `getPosition()`, `current()`, `key()`, `next()`, `rewind()`, `valid()`

#### `Phalcon\Assets\Inline`

- `getAssetKey()` now uses `sha256` to compute the key

#### `Phalcon\Assets\Manager`

- `__construct()` requires a `Phalcon\Html\TagFactory` as the first parameter

```php
public function __construct(
    Phalcon\Html\TagFactory $tagFactory,
    array $options = []
)
```

- `addCss()` now requires `$local` to be `bool` and `$attributes` to be an array

```php
public function addCss(
    string $path,
    bool $local = true,
    bool $filter = true,
    array $attributes = [],
    string $version = null,
    bool $autoVersion = false
): Manager
```

- `addInlineCss()` now requires `$filter` to be `bool` and `$attributes` to be an array

```php
public function addInlineCss(
    string $content,
    bool $filter = true,
    array $attributes = []
): Manager
```

- `addJs()` now requires `$local` to be `bool` and `$attributes` to be an array

```php
public function addJs(
    string $path,
    bool $local = true,
    bool $filter = true,
    array $attributes = [],
    string $version = null,
    bool $autoVersion = false
): Manager
```

- `addInlineJs()` now requires `$filter` to be `bool` and `$attributes` to be an array

```php
public function addInlineJs(
    string $content,
    bool $filter = true,
    array $attributes = []
): Manager
```

- Added `has()` method to return if a collection exists

---

### Autoload

![](https://docs.phalcon.io/assets/images/status-changes-required-red.svg) [![](https://docs.phalcon.io/assets/images/status-docs.svg)][phalcon-autoload]

The [Autoload\Loader][phalcon-autoload] component has been moved from the parent namespace. Some method names have been changed and new functionality introduced.

#### `Phalcon\Autoload\Loader`

- `__construct(bool $isDebug = false)` The constructor now accepts a boolean, which allows the loader to collect and store debug information during the discovery and loading process of files, classes, etc. If the variable is set to `true`, `getDebug()` will return an array with all the debugging information during the autoload operation. This mode is only for debugging purposes and must not be used in production environments.

```php

use Phalcon\Autoload\Loader;
use Adapter\Another;

$loader = new Loader(true);

$loader
    ->addNamespace('Base', './Namespaces/Base/')
    ->addNamespace('Adapter', './Namespaces/Adapter/')
    ->addNamespace('Namespaces', './Namespaces/')
;

$loader->autoload(Another::class);

var_dump($loader->getDebug());

// [
//     'Loading: Adapter\Another',
//     'Class: 404: Adapter\Another',
//     'Require: 404: ./Namespaces/Adapter/Another.php',
//     'Require: ./Namespaces/Another.php',
//     'Namespace: Namespaces\Adapter - ./Namespaces/Another.php',
// ];
```

- `add*` methods have been introduced to help with the setup of the autoloader
    - `addClass(string $name, string $file): Loader`
    - `addDirectory(string $directory): Loader`
    - `addExtension(string $extension): Loader`
    - `addFile(string $file): Loader`
    - `addNamespace(string $name, string|array $directories, bool $prepend = false): Loader`
- `getCheckedPath()` now returns either a string or a `null` (if not populated yet)
- `getDebug()` returns an array of debug information, if the Loader has been instantiated with `$isDebug = true`
- `getDirs()` has been renamed to `getDirectories()`
- `getFoundPath()` now returns either a string or a `null` (if not populated yet)
- `registerClasses()` has been renamed to `setClasses()`
- `registerDirs()` has been renamed to `setDirectories()`
- `registerExtensions()` has been renamed to `setExtensions()`
- `setExtensions()` now accepts a second parameter (`bool` `$merge`) which allows you to merge the data set with what is already set in the Loader
- `registerFiles()` has been renamed to `setFiles()`
- `registerNamespaces()` has been renamed to `setNamespaces()`

---

### Cache

![](https://docs.phalcon.io/assets/images/status-changes-required-red.svg) [![](https://docs.phalcon.io/assets/images/status-docs.svg)][phalcon-cache]

The [Cache][phalcon-cache] component has been moved to the `Cache` namespace.

#### `Phalcon\Cache\AdapterFactory`

- The constructor now requires a `Phalcon\Storage\SerializerFactory` to be passed as the first parameter
- The `getAdapters()` protected method has been renamed to `getServices()`
- A new protected method `getExceptionClass()` was introduced to return the exception class to throw from this factory when necessary

#### `Phalcon\Cache\CacheFactory`

- A new protected method `getExceptionClass()` was introduced to return the exception class to throw from this factory when necessary

#### `Phalcon\Cache\Cache`

- Moved `Phalcon\Cache` to `Phalcon\Cache\Cache`
- The component has been refactored and the dependency to `PSR` has been removed. [more][phalcon-cache]

#### `Phalcon\Cache\CacheInterface`

- A new interface has been introduced (`Phalcon\Cache\CacheInterface`) to offer more flexibility when extending the cache object.

---

### Cli

![](https://docs.phalcon.io/assets/images/status-no-changes-blue.svg) [![](https://docs.phalcon.io/assets/images/status-docs.svg)][phalcon-application-cli]

---

### Collection

![](https://docs.phalcon.io/assets/images/status-changes-required-red.svg) [![](https://docs.phalcon.io/assets/images/status-docs.svg)][phalcon-support-collection]

The [Collection][phalcon-support-collection] component has been moved to the `Support` namespace. [more](#support)

---

### Config

![](https://docs.phalcon.io/assets/images/status-changes-required-red.svg) [![](https://docs.phalcon.io/assets/images/status-docs.svg)][phalcon-config]

The [Config][phalcon-config] component has been moved to the `Config` namespace.

#### `Phalcon\Config\Config`

- Moved `Phalcon\Config` to `Phalcon\Config\Config`

#### `Phalcon\Config\ConfigInterface`

- A new interface has been introduced (`Phalcon\Config\ConfigInterface`) to offer more flexibility when extending the config object.

---

### Container

![](https://docs.phalcon.io/assets/images/status-changes-required-red.svg)

The `Container` component has been removed from the framework. It is in our roadmap to develop a new container that will support auto wiring, as well as providers. Additionally, the container will be designed and implemented in such a way that could be used as a PSR-11 container (with the help of a Proxy class).

---

### Crypt

![](https://docs.phalcon.io/assets/images/status-changes-required-red.svg) [![](https://docs.phalcon.io/assets/images/status-docs.svg)][phalcon-encryption-crypt]

The [Crypt][phalcon-encryption-crypt] component has been moved to the `Encryption` namespace. [more][phalcon-encryption-crypt]

---

### DataMapper

![](https://docs.phalcon.io/assets/images/status-no-changes-blue.svg) [![](https://docs.phalcon.io/assets/images/status-docs.svg)][phalcon-datamapper]

---

### Db

![](https://docs.phalcon.io/assets/images/status-changes-required-red.svg) [![](https://docs.phalcon.io/assets/images/status-docs.svg)][phalcon-db-layer]

---

#### `Phalcon\Db\Adapter\Pdo\AbstractPdo`

- Changed `connect(array descriptor = null): bool` to `connect(array descriptor = []): void`
- Changed `execute(string $sqlStatement, $bindParams = null, $bindTypes = null): bool` to `execute(string $sqlStatement, array $bindParams = [], array $bindTypes = []) -> bool`
- Changed `getErrorInfo()` to `getErrorInfo(): array`
- Changed `getInternalHandler(): \PDO` to `getInternalHandler(): mixed`
- Changed `lastInsertId($sequenceName = null): int | bool` to `lastInsertId(string $name = null) -> string | bool`
- Changed `query(string $sqlStatement, $bindParams = null, $bindTypes = null): ResultInterface | bool` to `query(string $sqlStatement, array $bindParams = [], array $bindTypes = []): ResultInterface | bool`

#### `Phalcon\Db\Adapter\Pdo\Mysql`

- Changed bind type for `Column::TYPE_BIGINT` to be `Column::BIND_PARAM_STR`
- Added bind type for `Column::TYPE_BINARY` to cater to `VARBINARY` and `BINARY` fields
- Added support for comments

#### `Phalcon\Db\Adapter\Pdo\Postgresql`

- Changed bind type for `Column::TYPE_BIGINT` to be `Column::BIND_PARAM_STR`
- Added support for comments

#### `Phalcon\Db\Adapter\AbstractAdapter`

- Changed property `connectionId` to `int`
- Added property `realSqlStatement` to store the real SQL statement executed
- Changed `delete($table, $whereCondition = null, $placeholders = null, $dataTypes = null): bool` to `delete($table, string $whereCondition = null, array $placeholders = [], array $dataTypes = []): bool`
- Changed `fetchAll(string $sqlQuery, int $fetchMode = Enum::FETCH_ASSOC, $bindParams = null, $bindTypes = null): array` to `fetchAll(string $sqlQuery, int $fetchMode = Enum::FETCH_ASSOC, array $bindParams = [], array $bindTypes = []): array`
- Changed `fetchOne(string $sqlQuery, $fetchMode = Enum::FETCH_ASSOC, $bindParams = null, $bindTypes = null): array` to `fetchOne(string $sqlQuery, $fetchMode = Enum::FETCH_ASSOC, array $bindParams = [], array $bindTypes = []): array`
- Changed `getEventsManager(): ManagerInterface` to `getEventsManager(): ManagerInterface | null`
- Added `getSQLVariables(): array` to return the SQL variables used
- Added `supportsDefaultValue(): bool` to allow checking for adapters that support the `DEFAULT` keyword

#### `Phalcon\Db\Adapter\AdapterInterface`

- Changed `close(): bool` to `close(): void`
- Changed `connect(array $descriptor = null): bool` to `connect(array $descriptor = []): void`
- Changed `delete($table, $whereCondition = null, $placeholders = null, $dataTypes = null): bool` to `delete($table, string $whereCondition = null, array $placeholders = [], array $dataTypes = []): bool`
- Changed `execute(string $sqlStatement, $placeholders = null, $dataTypes = null): bool` to `execute(string $sqlStatement, array $bindParams = [], array $bindTypes = []): bool`
- Changed `fetchAll(string $sqlQuery, int $fetchMode = 2, $placeholders = null): array` to `fetchAll(string $sqlQuery, int $fetchMode = 2, array $bindParams = [], array $bindTypes = []): array`
- Changed `fetchOne(string $sqlQuery, int $fetchMode = 2, $placeholders = null): array;` to `fetchOne(string $sqlQuery, int $fetchMode = 2, array $bindParams = [], array $bindTypes = []): array`
- Added `getDefaultValue(): RawValue`
- Changed `getInternalHandler(): \PDO` to `getInternalHandler(): mixed`
- Changed `lastInsertId($sequenceName = null): int | bool` to `lastInsertId(string $name = null) -> string | bool`
- Changed `query(string $sqlStatement, $bindParams = null, $bindTypes = null): ResultInterface | bool` to `query(string $sqlStatement, array $bindParams = [], array $bindTypes = []): ResultInterface | bool`
- Added `supportsDefaultValue(): bool`

#### `Phalcon\Db\Adapter\PdoFactory`

- Added `getExceptionClass()` to return the exception class for the factory
- Renamed `getAdapters()` to `getServices()`

#### `Phalcon\Db\Dialect\*`

- Added support for comments
- Added support for `SMALLINT` for Postgresql

#### `Phalcon\Db\Result\ResultPdo`

- Renamed `Phalcon\Db\Result\Pdo` to `Phalcon\Db\Result\ResultPdo`

#### `Phalcon\Db\Column`

- Added support for comments
- Added `TYPE_BINARY` constant
- Added `TYPE_VARBINARY` constant
- Added `getComment(): string | null`

#### `Phalcon\Db\DialectInterface`

- Changed `getSqlExpression(array $expression, string $escapeChar = null, $bindCounts = null): string;` to `getSqlExpression(array $expression, string $escapeChar = null, array $bindCounts = []): string`

#### `Phalcon\Db\Dialect`

- Changed `getColumnList(array $columnList, string $escapeChar = null, $bindCounts = null): string` to `getColumnList(array $columnList, string $escapeChar = null, array $bindCounts = []): string`
- Changed `getSqlColumn($column, string $escapeChar = null, $bindCounts = null): string` to `getSqlColumn($column, string $escapeChar = null, array $bindCounts = []): string`
- Changed `getSqlExpression(array $expression, string $escapeChar = null, $bindCounts = null): string;` to `getSqlExpression(array $expression, string $escapeChar = null, array $bindCounts = []): string`

#### `Phalcon\Db\Exception`

- Changed `Phalcon\Db\Exception` to extend `\Exception`

#### `Phalcon\Db\Profiler`

- Changed `Phalcon\Db\Profiler` to use `hrtime()` internally to calculate metrics

#### `Phalcon\Db\ResultInterface`

- Changed `dataSeek(long $number)` to `dataseek(int $number)`

---

### Debug

![](https://docs.phalcon.io/assets/images/status-changes-required-red.svg) [![](https://docs.phalcon.io/assets/images/status-docs.svg)][phalcon-support-debug]

The [Debug][phalcon-support-debug] component has been moved to the `Support` namespace. [more][support]

---

### Di

![](https://docs.phalcon.io/assets/images/status-changes-required-red.svg) [![](https://docs.phalcon.io/assets/images/status-docs.svg)][phalcon-di]

The [Di][phalcon-di] component has been moved to the `Di` namespace.

#### `Phalcon\Di\Di`

- Moved `Phalcon\Di` to `Phalcon\Di\Di`
- The `tag` service now returns an instance of `Phalcon\Html\TagFactory`
- The (new) `helper` service returns an instance of `Phalcon\Support\HelperFactory`

---

### Dispatcher

![](https://docs.phalcon.io/assets/images/status-changes-required-red.svg) [![](https://docs.phalcon.io/assets/images/status-docs.svg)][phalcon-dispatcher]

#### `Phalcon\Dispatcher\AbstractDispatcher`

- Changed `getEventsManager(): ManagerInterface` to `getEventsManager(): ManagerInterface | null`

#### `Phalcon\Dispatcher\Exception`

- Changed `Phalcon\Dispatcher\Exception` to extend `\Exception`

---

### Domain

![](https://docs.phalcon.io/assets/images/status-no-changes-blue.svg) [![](https://docs.phalcon.io/assets/images/status-docs.svg)][phalcon-domain]

---

### Encryption

![](https://docs.phalcon.io/assets/images/status-changes-required-red.svg) [![](https://docs.phalcon.io/assets/images/status-docs.svg)][phalcon-encryption-crypt]

#### `Phalcon\Encryption\Crypt`

- Moved `Phalcon\Crypt` to `Phalcon\Encryption\Crypt`
- Two new constants introduced `DEFAULT_ALGORITHM = "sha256"` and `DEFAULT_CIPHER = "aes-256-cfb"`
- The `__construct` now sets `useSigning` as `true` (previously `false`)
- The `__construct` accepts a third parameter (`null` by default), which is a `Phalcon\Encryption\Crypt\PadFactory`

```php
use Phalcon\Encryption\Crypt;
use Phalcon\Encryption\Crypt\PadFactory;

$padFactory = new PadFactory();
$crypt      = new Crypt("aes-256-cfb", true, $padFactory);
```

If no `padFactory` is passed, a new one will be created in the component.

- `Phalcon\Encryption\Crypt::getAvailableHashAlgos()` was renamed to `Phalcon\Encryption\Crypt::getAvailableHashAlgorithms()`
- `Phalcon\Encryption\Crypt::getHashAlgo()` was renamed to `Phalcon\Encryption\Crypt::getHashAlgorithm()`
- `Phalcon\Encryption\Crypt::setHashAlgo()` was renamed to `Phalcon\Encryption\Crypt::setHashAlgorithm()`

#### `Phalcon\Encryption\Crypt\CryptInterface`

- Moved `Phalcon\Crypt\CryptInterface` to `Phalcon\Encryption\Crypt\CryptInterface`
- Changed `Phalcon\Encryption\Crypt\CryptInterface::decryptBase64()` to accept a `string` variable as the `key`
- Changed `Phalcon\Encryption\Crypt\CryptInterface::encryptBase64()` to accept a `string` variable as the `key`
- Added `Phalcon\Encryption\Crypt\CryptInterface::useSigning(bool useSigning)`

#### `Phalcon\Encryption\Crypt\Exception\Exception`

- Moved `Phalcon\Crypt\Exception` to `Phalcon\Encryption\Crypt\Exception\Exception`

#### `Phalcon\Encryption\Crypt\Exception\Mismatch`

- Moved `Phalcon\Crypt\Mismatch` to `Phalcon\Encryption\Crypt\Exception\Mismatch`

#### `Phalcon\Encryption\Crypt`

- Moved from `Phalcon\Crypt`

#### `Phalcon\Encryption\PadFactory`

- Added `Phalcon\Encryption\PadFactory` to allow for different padding schemes during encryption and decryption of data

#### `Phalcon\Encryption\Padding\*`

- Added `Phalcon\Encryption\Padding\PadInterface` to allow for custom padding classes
- Added `Phalcon\Encryption\Padding\Ansi`
- Added `Phalcon\Encryption\Padding\Iso10126`
- Added `Phalcon\Encryption\Padding\IsoIek`
- Added `Phalcon\Encryption\Padding\Noop`
- Added `Phalcon\Encryption\Padding\Pkcs7`
- Added `Phalcon\Encryption\Padding\Space`
- Added `Phalcon\Encryption\Padding\Zero`

---

### Escaper

![](https://docs.phalcon.io/assets/images/status-changes-required-red.svg) [![](https://docs.phalcon.io/assets/images/status-docs.svg)][phalcon-html-escaper]

The [Escaper][phalcon-html-escaper] component has been moved to the `Html` namespace. [more](#html)

---

### Events

![](https://docs.phalcon.io/assets/images/status-changes-required-red.svg) [![](https://docs.phalcon.io/assets/images/status-docs.svg)][phalcon-events]

#### `Phalcon\Events\AbstractEventsAware`

- Added abstract `Phalcon\Events\AbstractEventsAware`

#### `Phalcon\Events\Event`

- Changed `public function __construct(string $type, object $source, $data = null, bool $cancelable = true)` to `__construct(string $type, $source = null, $data = null, bool $cancelable = true)` (`$source` is now nullable)

#### `Phalcon\Events\Exception`

- Changed `Phalcon\Events\Exception` to extend `\Exception`

#### `Phalcon\Events\Manager`

- Added `isValidHandler(): bool` to return if the internal handler is valid or not

---

### Exception

![](https://docs.phalcon.io/assets/images/status-changes-required-red.svg)

#### `Phalcon\Exception`

The class has been removed.

---

### Factory

![](https://docs.phalcon.io/assets/images/status-changes-required-red.svg)

#### `Phalcon\Factory\AbstractConfigFactory`

- Added abstract `Phalcon\Factory\AbstractConfigFactory` to check configuration elements

#### `Phalcon\Factory\AbstractFactory`

- Changed `init()` to read from `getServices()`

#### `Phalcon\Factory\Exception`

- Changed `Phalcon\Factory\Exception` to extend `\Exception`

---

### Filter

![](https://docs.phalcon.io/assets/images/status-changes-required-red.svg) [![](https://docs.phalcon.io/assets/images/status-docs.svg)][phalcon-filter-filter]

The [Filter][phalcon-filter-filter] component has been moved to the `Filter` namespace.

#### `Phalcon\Filter\Filter`

- Moved `Phalcon\Filter` to `Phalcon\Filter\Filter`

#### `Phalcon\Filter\Exception`

- Changed `Phalcon\Filter\Exception` to extend `\Exception`

#### `Phalcon\Filter\Factory`

- Changed `getAdapters()` to `getServices()`

#### `Phalcon\Filter\Filter`

- Added `__call()` to allow using filter names as methods i.e. `$filter->upper($input)`

#### `Phalcon\Filter\Validation`

- Added `getValueByEntity()` and `getValueByData()` for more options to retrieve data

#### `Phalcon\Filter\Validation\Validator\Exception`

- Changed `Phalcon\Filter\Validation\Validator\Exception` to extend `\Exception`

#### `AbstractValidator.zep`

- Added the ability to define `allowEmpty` to any validator (in the parameters)

#### `Phalcon\Filter\Validation\Exception`

- Changed `Phalcon\Filter\Validation\Exception` to extend `\Exception`

#### `Phalcon\Filter\Validation\ValidationInterface`

- Changed `add(string $field, ValidatorInterface $validator): <ValidationInterface` to `add($field, ValidatorInterface $validator): <ValidationInterface`
- Changed `rule(string $field, ValidatorInterface $validator): <ValidationInterface` to `rule($field, ValidatorInterface $validator): <ValidationInterface`

#### `Phalcon\Filter\Validation\ValidatorFactory`

- Changed `getAdapters()` to `getServices()`

---

### Flash

![](https://docs.phalcon.io/assets/images/status-changes-required-red.svg) [![](https://docs.phalcon.io/assets/images/status-docs.svg)][phalcon-flash]

#### `Phalcon\Flash\AbstractFlash`

- Added the ability to define CSS icon classes (`setCssIconClasses()`)
- Changed `getTemplate(string $cssClasses): string` to `getTemplate(string $cssClasses, string $cssIconClasses): string`

#### `Phalcon\Flash\Exception`

- Changed `Phalcon\Flash\Exception` to extend `\Exception`

#### `Phalcon\Flash\Session`

- Added `SESSION_KEY` constant
- Changed `has($type = null): bool` to `has(string $type = null): bool`
- Changed `message(string $type, string $message): string | null` to `message(string $type, $message): string | null`

---

### Forms

![](https://docs.phalcon.io/assets/images/status-changes-required-red.svg) [![](https://docs.phalcon.io/assets/images/status-docs.svg)][phalcon-forms]

`Phalcon\Forms\Element\*` classes now use the new `Phalcon\Html\TagFactory` to generate HTML code. As a result, the functionality has changed slightly. The main difference is that a `Phalcon\Html\TagFactory` has to be set in the form object so that elements can be rendered. If the `Phalcon\Html\TagFactory` is not set, then the component will search the Di container (`Phalcon\Di\DiInterface`) for a service with the name `tag`. If you are using `Phalcon\Di\FactoryDefault` as your container, then the `tag` service is already defined for you.

#### `Phalcon\Forms\Element\AbstractElement`

- Added `getTagFactory()` to return the `Phalcon\Html\TagFactory` object used internally, as well as `setTagFactory(TagFactory $tagFactory): AbstractElement` to set it.

#### `Phalcon\Forms\Element\Check`

#### `Phalcon\Forms\Element\Radio`

- The classes now use the `Phalcon\Html\Helper\Input\Checkbox` and `Phalcon\Html\Helper\Input\Radio` respectively. The classes use `checked` and `unchecked` parameters to set the state of each control. If the `checked` parameter is identical to the `$value` then the control will be checked. If the `unchecked` parameter is present, it will be set if the `$value` is not the same as the `checked` parameter. [more][phalcon-html-tagfactory]

---

### Helper

![](https://docs.phalcon.io/assets/images/status-changes-required-red.svg) [![](https://docs.phalcon.io/assets/images/status-docs.svg)][phalcon-support-helper]

The [Helper][phalcon-support-helper] component has been moved to the `Support` namespace. [more][support]

---

### Html

![](https://docs.phalcon.io/assets/images/status-changes-required-red.svg) [![](https://docs.phalcon.io/assets/images/status-docs.svg)][phalcon-html]

#### `Phalcon\Html\Escaper`

- Moved `Phalcon\Escaper` to `Phalcon\Html\Escaper`
- Changed the `flags` property that controls the flags for `htmlspecialchars()` is set to `11` which corresponds to `ENT_QUOTES | ENT_SUBSTITUTE | ENT_HTML401`.
- Method names changed to be more verbose.
    - Added `attributes(string input)` for escaping HTML attributes (replaces `escapeHtmlAttr()`)
    - Added `css(string $input)` for escaping CSS (replaces `escapeCss()`
    - Added `html(string $input = null)` for escaping HTML (replaces `escapeHtml()`)
    - Added `js(string $input)` for escaping JS (replaces `escapeJs()`)
    - Added `setFlags(int $flags)` to set the flags `htmlspecialchars()` (replaces `setHtmlQuoteType()`)
    - Added `url(string $input)` for escaping URL strings (replaces `escapeUrl()`)
    - `escapeCss()` now raises a deprecated warning
    - `escapeJs()` now raises a deprecated warning
    - `escapeHtml()` now raises a deprecated warning
    - `escapeUrl()` now raises a deprecated warning
    - `setHtmlQuoteType()` now raises a deprecated warning

#### `Phalcon\Html\Escaper\EscaperInterface`

- Moved `Phalcon\Escaper\EscaperInterface` to `Phalcon\Html\Escaper\EscaperInterface`
- Added `attributes(string input)`
- Added `css(string $input)`
- Added `html(string $input = null)`
- Added `js(string $input)`
- Added `setFlags(int $flags)`
- Added `url(string $input)`
- Removed `escapeCss()`
- Removed `escapeJs()`
- Removed `escapeHtml()`
- Removed `escapeUrl()`
- Removed `setHtmlQuoteType()`

#### `Phalcon\Html\Escaper\Exception`

- This class has been moved to this namespace `Phalcon\Escaper`.
- Changed `Phalcon\Html\Escaper\Exception` to extend `\Exception`

#### `Phalcon\Html\Helper`

- Moved `Phalcon\Helper` to `Phalcon\Html\Helper`
- The component has been refactored and offers more functionality now. [more][phalcon-html-tagfactory]

#### `Phalcon\Html\Link`

- The component has been refactored and the dependency to `PSR` has been removed. [more][phalcon-html-link]

#### `Phalcon\Html\TagFactory`

- Added `__call(string $name, array $arguments)` to allow calling helper objects as methods. [more][phalcon-html-tagfactory]
- Added `has(string $name) -> bool` Added `set(string $name, mixed $method): void`
- The `getAdapters()` protected method has been renamed to `getServices()`
- A new protected method `getExceptionClass()` was introduced to return the exception class to throw from this factory when necessary

#### `Phalcon\Html\Exception`

- Changed `Phalcon\Html\Exception` to extend `\Exception`

---

### Http

![](https://docs.phalcon.io/assets/images/status-changes-required-red.svg)

#### `Phalcon\Http\Cookie`

- Changed `__construct()` and made `$httpOnly = false`

#### `Phalcon\Http\Cookie\Escaper`

- Changed `Phalcon\Http\Request\Exception` to extend `\Exception`

#### `Phalcon\Http\Message`

- The namespace has been removed

#### `Phalcon\Http\Request`

- Added `getPreferredIsoLocaleVariant(): string` to return the preferred ISO locale variant.

#### `Phalcon\Http\Request\Exception`

- Changed `Phalcon\Http\Cookie\Exception` to extend `\Exception`

#### `Phalcon\Http\Response\Cookie`

- Added `isSent(): bool` to return if the cookie has been sent or not

#### `Phalcon\Http\Response\Headers`

- Added `isSent(): bool` to return if the headers have been sent or not

#### `Phalcon\Http\Response\Exception`

- Changed `Phalcon\Http\Response\Exception` to extend `\Exception`

#### `Phalcon\Http\Server`

- The namespace has been removed

---

### Image

![](https://docs.phalcon.io/assets/images/status-no-changes-blue.svg) [![](https://docs.phalcon.io/assets/images/status-docs.svg)][phalcon-datamapper]

---

### Loader

![](https://docs.phalcon.io/assets/images/status-changes-required-red.svg) [![](https://docs.phalcon.io/assets/images/status-docs.svg)][phalcon-autoload]

The class has been moved to the `Phalcon\Autoload` namespace [more](#autoload)

---

### Logger

![](https://docs.phalcon.io/assets/images/status-changes-required-red.svg) [![](https://docs.phalcon.io/assets/images/status-docs.svg)][phalcon-logger]

The [Logger][phalcon-logger] component has been moved to the `Logger` namespace.

#### `Phalcon\Logger\Logger`

- Moved `Phalcon\Logger` to `Phalcon\Logger\Logger`
- The component has been refactored and the dependency to `PSR` has been removed. [more][phalcon-logger]
- The interface method calls are much stricter now.

#### `Phalcon\Logger\AbstractLogger`

- Added `Phalcon\Logger\AbstractLogger` with common functionality, to be used by packages that wish to alter interfaces to the logger while keeping the same functionality (see [bridge-psr3][bridge-psr3])

#### `Phalcon\Logger\Adapter\Stream`

- Failing to write to the file will throw a `LogicException` instead of `UnexpectedValueException`

#### `Phalcon\Logger\Formatter\FormatterInterface`

- Changed `process(Item $item): string` (previously it returned `array|string`)

#### `Phalcon\Logger\Formatter\Json`

- Changed `format()` to encode JSON with the following options by default: `JSON_HEX_TAG`, `JSON_HEX_APOS`, `JSON_HEX_AMP`, `JSON_HEX_QUOT`, `JSON_UNESCAPED_SLASHES`, `JSON_THROW_ON_ERROR`,

#### `Phalcon\Logger\AdapterFactory`

- The constructor now requires a `Phalcon\Storage\SerializerFactory` to be passed as the first parameter
- The `getAdapters()` protected method has been renamed to `getServices()`
- A new protected method `getExceptionClass()` was introduced to return the exception class to throw from this factory when necessary

#### `Phalcon\Logger\Exception`

- Changed `Phalcon\Logger\Exception` to extend `\Exception`

#### `Phalcon\Logger\Item`

- Changed `__construct(string $message, string $levelName, int $level, DateTimeImmutable $dateTime, array $context = [])` ( `dateTime` accepts a `DateTimeImmutable` object)

#### `Phalcon\Logger\LoggerInterface`

- A new interface has been introduced (`Phalcon\Logger\LoggerInterface`) to offer more flexibility when extending the cache object.

---

### Messages

![](https://docs.phalcon.io/assets/images/status-changes-required-red.svg)

#### `Phalcon\Messages\Exception`

- Changed `Phalcon\Messages\Exception` to extend `\Exception`

---

### Mvc

![](https://docs.phalcon.io/assets/images/status-changes-required-red.svg) [![](https://docs.phalcon.io/assets/images/status-docs.svg)][phalcon-mvc]

#### `Phalcon\Mvc\Micro\Collection`

- Changed the methods to accept a `callable` as the `$handler` instead of mixed
    - `delete(string $routePattern, callable $handler, string $name = null)`
    - `get(string $routePattern, callable $handler, string $name = null)`
    - `head(string $routePattern, callable $handler, string $name = null)`
    - `map(string $routePattern, callable $handler, string $name = null)`
    - `mapVia(string $routePattern, callable $handler, mixed $method, string $name = null)`
    - `options(string $routePattern, callable $handler, string $name = null)`
    - `patch(string $routePattern, callable $handler, string $name = null)`
    - `post(string $routePattern, callable $handler, string $name = null)`
    - `put(string $routePattern, callable $handler, string $name = null)`

#### `Phalcon\Mvc\Micro\Exception`

- Changed `Phalcon\Mvc\Micro\Exception` to extend `\Exception`

#### `Phalcon\Mvc\Model\MetaData\Strategy\Annotations`

- `Phalcon\Mvc\Model\MetaData\Strategy\Annotations::getMetaData()` will now return a string instead of an integer when encountering `BIGINT` fields

#### `Phalcon\Mvc\Model\MetaData\Stream`

- Changed the constructor to accept an array `__construct(array $options = [])`

#### `Phalcon\Mvc\Model\Query\BuilderInterface`

- Corrected `having()` signature `having(string $conditions, array $bindParams = [], array $bindTypes = [])`
- Changed `orderBy()` to accept an array or a string `orderBy(array | string $orderBy)`

#### `Phalcon\Mvc\Model\Resultset\Complex`

- Changed `current()` to return `mixed`
- Added `__serialize()` and `__unserialize()` methods

#### `Phalcon\Mvc\Model\Resultset\Simple`

- Changed the constructor to accept `mixed` for `$cache`: `__construct(mixed $columnMap, mixed $model, mixed $result, mixed $cache = null, bool $keepSnapshots = false)`
- Added `__serialize()` and `__unserialize()` methods

#### `Phalcon\Mvc\Model\CriteriaInterface`

- Corrected `where()` signature `where(string $conditions, mixed $bindParams = null, mixed $bindTypes = null)`

#### `Phalcon\Mvc\Model\Exception`

- Changed `Phalcon\Mvc\Model\Exception` to extend `\Exception`

#### `Phalcon\Mvc\Model\ManagerInterface`

- Changed `$options` parameter to be an array: - `addBelongsTo(ModelInterface $model, mixed $fields, string $referencedModel, mixed $referencedFields, array options = []): RelationInterface` - `addHasMany(ModelInterface $model, mixed $fields, string $referencedModel, mixed $referencedFields, array options = []): RelationInterface` - `addHasOne(ModelInterface $model, mixed $fields, string $referencedModel, mixed $referencedFields, array options = []): RelationInterface` - `addHasOneThrough(ModelInterface $model, mixed $fields, string $intermediateModel, mixed $intermediateFields, mixed $intermediateReferencedFields, string $referencedModel, mixed $referencedFields, array options = []): RelationInterface` - `addHasManyToMany(ModelInterface $model, mixed $fields, string $intermediateModel, mixed $intermediateFields, mixed $intermediateReferencedFields, string $referencedModel, mixed $referencedFields, array options = []): RelationInterface`
- Changed `getModelSchema(ModelInterface $model)` to return `string` or `null`
- Renamed:
    - `existsBelongsTo()` to `hasBelongsTo()`
    - `existsMany()` to `hasHasMany()`
    - `existsOne()` to `hasHasOne()`
    - `existsOneThrough()` to `hasHasOneThrough()`
    - `existsManyToMany()` to `hasHasManyToMany()`

#### `Phalcon\Mvc\Model\Manager`

- Changed `getEventsManager()` to return `EventManagerInterface` or `null`
- Changed `getModelSchema(ModelInterface $model)` to return `string` or `null`
- Changed `$options` parameter to be an array: - `addBelongsTo(ModelInterface $model, mixed $fields, string $referencedModel, mixed $referencedFields, array options = []): RelationInterface` - `addHasMany(ModelInterface $model, mixed $fields, string $referencedModel, mixed $referencedFields, array options = []): RelationInterface` - `addHasOne(ModelInterface $model, mixed $fields, string $referencedModel, mixed $referencedFields, array options = []): RelationInterface` - `addHasOneThrough(ModelInterface $model, mixed $fields, string $intermediateModel, mixed $intermediateFields, mixed $intermediateReferencedFields, string $referencedModel, mixed $referencedFields, array options = []): RelationInterface` - `addHasManyToMany(ModelInterface $model, mixed $fields, string $intermediateModel, mixed $intermediateFields, mixed $intermediateReferencedFields, string $referencedModel, mixed $referencedFields, array options = []): RelationInterface`
- Marked as `@deprecated`:
    - `existsBelongsTo()`
    - `existsMany()`
    - `existsOne()`
    - `existsOneThrough()`
    - `existsManyToMany()`
- Added (replacing the `exists*` methods):
    - `hasBelongsTo()`
    - `hasHasMany()`
    - `hasHasOne()`
    - `hasHasOneThrough()`
    - `hasHasManyToMany()`
- Added `getBuilder()` to return the builder that was created with `createBuilder()` (or `null`)

#### `Phalcon\Mvc\Model\ResultsetInterface`

- `getCache()` now returns `null` or an object (`mixed`)

#### `Phalcon\Mvc\Model\Resultset`

- `__construct()` accepts an object in the `$cache` parameter. The object has implement `Phalcon\Cache\CacheInterface` or `Psr\SimpleCache\CacheInterface`
- `getCache()` now returns `null` or an object (`mixed`)

#### `Phalcon\Mvc\Router`

- Changed `add()`,  `addConnect()`, `addDelete()`, `addGet()`, `addHead()`, `addOptions()`, `addPatch()`, `addPost()`, `addPurge()`, `addPut()`, `addTrace()`, `attach()` to accept `int` as `$position`
- Changed `getEventsManager()` to return `ManagerInterface` or `null`

#### `Phalcon\Mvc\RouterInterface`

- Changed `add()`,  `addConnect()`, `addDelete()`, `addGet()`, `addHead()`, `addOptions()`, `addPatch()`, `addPost()`, `addPurge()`, `addPut()`, `addTrace()`, `attach()` to accept `int` as `$position`

#### `Phalcon\Mvc\Router\Exception`

- Changed `Phalcon\Mvc\Router\Exception` to extend `\Exception`

#### `Phalcon\Mvc\Router\RouteInterface`

- `getHostname()` now returns `string` or `null`
- `getName()` now returns `string` or `null`

#### `Phalcon\Mvc\Router\Route`

- `beforeMatch(callable $callback): RouteInterface` now accepts a `callable`
- `getHostname()` now returns `string` or `null`
- `getName()` now returns `string` or `null`

#### `Phalcon\Mvc\ModelInterface`

- Changed `average(array $parameters = [])` to accept an array
- Changed `cloneResultset()` to default `keepSnapshots = false`
- Changed `findFirst(mixed $parameters = null): mixed | null` to return `null` instead of `false`
- Changed `getSchema(): string | null` to return `string` or `null`

#### `Phalcon\Mvc\View`

- Marked as `@deprecated` `exists()`
- Added `has()` (replacing the `exists()` method)

#### `Phalcon\Mvc\View\Exception`

- Changed `Phalcon\Mvc\View\Exception` to extend `\Exception`

#### `Phalcon\Mvc\View\Engine\Volt\Compiler`

- Removed `compileCache()`

#### `Phalcon\Mvc\Url`

- Moved from `Phalcon\Url`

#### `Phalcon\Mvc\Url\Exception`

- Moved from `Phalcon\Url\Exception`
- Changed `Phalcon\Mvc\Url\Exception` to extend `\Exception`

#### `Phalcon\Mvc\Url\UrlInterface`

- Moved from `Phalcon\Url\UrlInterface`

---

![](https://docs.phalcon.io/assets/images/status-changes-required-red.svg) [![](https://docs.phalcon.io/assets/images/status-docs.svg)][phalcon-db-pagination]

#### `Phalcon\Paginator\Exception`

- Changed `Phalcon\Paginator\Exception` to extend `\Exception`

#### `Phalcon\Paginator\PaginatorFactory`

- The `getAdapters()` protected method has been renamed to `getServices()`
- A new protected method `getExceptionClass()` was introduced to return the exception class to throw from this factory when necessary

---

### Registry

![](https://docs.phalcon.io/assets/images/status-changes-required-red.svg) [![](https://docs.phalcon.io/assets/images/status-docs.svg)][phalcon-support-registry]

The [Registry][phalcon-support-registry] component has been moved to the `Support` namespace. [more](#support)

---

### Security

![](https://docs.phalcon.io/assets/images/status-changes-required-red.svg) [![](https://docs.phalcon.io/assets/images/status-docs.svg)][phalcon-encryption-security]

The [Security][phalcon-encryption-security] component has been moved to the `Encryption` namespace. [more](#encryption)

---

### Session

![](https://docs.phalcon.io/assets/images/status-changes-required-red.svg) [![](https://docs.phalcon.io/assets/images/status-docs.svg)][phalcon-session]

#### `Phalcon\Session\Adapter\AbstractAdapter`

- Changed `gc(int $maxlifetime): int | bool` to accept only `int` for the parameter

#### `Phalcon\Session\Adapter\Noop`

- Changed `gc(int $maxlifetime): int | bool` to accept only `int` for the parameter

#### `Phalcon\Session\Adapter\Stream`

- Changed `__construct()` to throw an exception if the save path is empty

#### `Phalcon\Session\BagInterface`

- Added interface for `Phalcon\Session\Bag`

#### `Phalcon\Session\Exception`

- Changed `Phalcon\Session\Exception` to extend `\Exception`

---

### Storage

![](https://docs.phalcon.io/assets/images/status-changes-required-red.svg) [![](https://docs.phalcon.io/assets/images/status-docs.svg)][phalcon-storage]

#### `Phalcon\Storage\Adapter\AdapterInterface`

- Added `setForever(string $key, mixed $value):` to set an item in the store forever

#### `Phalcon\Storage\Adapter\Apcu`

- Added `setForever(string $key, mixed $value):` to set an item in the store forever

#### `Phalcon\Storage\Adapter\Libmemcached`

- Added `setForever(string $key, mixed $value):` to set an item in the store forever

#### `Phalcon\Storage\Adapter\Memory`

- Added `setForever(string $key, mixed $value):` to set an item in the store forever

#### `Phalcon\Storage\Adapter\Redis`

- Added `setForever(string $key, mixed $value):` to set an item in the store forever
- Added `timeout`, `connectTimeout`, `retryInterval` and `readTimeout` for constructor options

#### `Phalcon\Storage\Adapter\Stream`

- Added `setForever(string $key, mixed $value):` to set an item in the store forever

#### `Phalcon\Storage\Serializer\AbstractSerializer`

- Added `__serialize()` and `__unserialize()` methods
- Added `isSuccess(): bool` to return when the data was serialized/unserialized successfully

#### `Phalcon\Storage\Serializer\Base64`

- Changed `unserialize` to set the data to an empty string in case of a failure

#### `Phalcon\Storage\Serializer\Igbinary`

- Changed `unserialize` to set the data to an empty string in case of a failure

#### `Phalcon\Storage\Serializer\Msgpack`

- Changed `unserialize` to set the data to an empty string in case of a failure

#### `Phalcon\Storage\Serializer\Php`

- Changed `unserialize` to set the data to an empty string in case of a failure

#### `Phalcon\Storage\Serializer\*`

- Added stub serializers for Memcached and Redis when in need to use the built-in serializers for those storages:
    - `Phalcon\Storage\Serializer\MemcachedIgbinary`
    - `Phalcon\Storage\Serializer\MemcachedJson`
    - `Phalcon\Storage\Serializer\MemcachedPhp`
    - `Phalcon\Storage\Serializer\RedisIgbinary`
    - `Phalcon\Storage\Serializer\RedisJson`
    - `Phalcon\Storage\Serializer\RedisMsgpack`
    - `Phalcon\Storage\Serializer\RedisNone`
    - `Phalcon\Storage\Serializer\RedisPhp`

#### `Phalcon\Storage\Exception`

- Changed `Phalcon\Storage\Exception` to extend `\Exception`

#### `Phalcon\Storage\AdapterFactory`

- The `getAdapters()` protected method has been renamed to `getServices()`
- A new protected method `getExceptionClass()` was introduced to return the exception class to throw from this factory when necessary

#### `Phalcon\Storage\SerializerFactory`

- The `getAdapters()` protected method has been renamed to `getServices()`
- A new protected method `getExceptionClass()` was introduced to return the exception class to throw from this factory when necessary

---

### Support

![](https://docs.phalcon.io/assets/images/status-changes-required-red.svg) [![](https://docs.phalcon.io/assets/images/status-docs.svg)][phalcon-support-collection]

The `Support` namespace contains classes that are used throughout the framework. The classes moved here are:

- [Collection][phalcon-support-collection]
- [Debug][phalcon-support-debug]
- [Helper][phalcon-support-helper]
- [Registry][phalcon-support-registry]

#### `Phalcon\Support\Collection`

- Moved `Phalcon\Collection` to `Phalcon\Support\Collection`
- `get()` will return the `defaultValue` if the `key` is not set. It will also return the `defaultValue` if the `key` is set and the value is `null`. This aligns with the 3.x behavior.

#### `Phalcon\Support\Collection\CollectionInterface`

- A new interface has been introduced (`Phalcon\Support\Collection\CollectionInterface`) to offer more flexibility when extending the collection object.

#### `Phalcon\Support\Collection\ReadOnlyCollection`

- This class has been renamed from `ReadOnly` in order to avoid collisions with PHP 8.x reserved words.

#### `Phalcon\Support\Debug\Exception`

- Changed `Phalcon\Support\Debug\Exception` to extend `\Exception`

#### `Phalcon\Support\Helper\Exception`

- Changed `Phalcon\Support\Helper\Exception` to extend `\Exception`

#### `Phalcon\Helper\*`

- `Arr`, `Fs`, `Json`, `Number`, and `Str` static classes have been removed and replaced with one class per method in the relevant namespace. For example `Phalcon\Helper\Arr::has()` is not `Phalcon\Support\Helper\Arr\Has::__invoke()`
- Added `Phalcon\Support\Helper\HelperFactory` service locator to create objects from the `Phalcon\Support\Helper` namespace
- Added `__call()` in `Phalcon\Support\Helper\HelperFactory` to offer an easier access to objects i.e. `$this->helperFactory->dirFromFile()`

---

### Tag

![](https://docs.phalcon.io/assets/images/status-changes-required-red.svg) [![](https://docs.phalcon.io/assets/images/status-docs.svg)][phalcon-tag]

Note, that this component will be removed in future versions of the framework.

#### `Phalcon\Tag`

- Added `preload(mixed $parameters): string` to parse preloading link headers

---

### Text

![](https://docs.phalcon.io/assets/images/status-changes-required-red.svg) [![](https://docs.phalcon.io/assets/images/status-docs.svg)][phalcon-support-helper]

The `Phalcon\Text` component has been deprecated. It has been replaced with the `Phalcon\Support\HelperFactory`. [more](#support)

---

### Translate

![](https://docs.phalcon.io/assets/images/status-changes-required-red.svg) [![](https://docs.phalcon.io/assets/images/status-docs.svg)][phalcon-translate]

#### `Phalcon\Translate\Adapter\AbstractAdapter`

- Changed `__construct(InterpolatorFactory $interpolator, array $options = []` to default to an empty array for `$options`

#### `Phalcon\Translate\Adapter\Csv`

- Marked as `@deprecated` `exists()`
- Added `has()`

#### `Phalcon\Translate\Adapter\Gettext`

- Marked as `@deprecated` `exists()`
- Added `has()`

#### `Phalcon\Translate\Adapter\NativeArray`

- Marked as `@deprecated` `exists()`
- Added `has()`
- Added `toArray()` to return the translation array back

#### `Phalcon\Translate\Exception`

- Changed `Phalcon\Translate\Exception` to extend `\Exception`

#### `Phalcon\Translate\InterpolatorFactory`

- The `getAdapters()` protected method has been renamed to `getServices()`
- A new protected method `getExceptionClass()` was introduced to return the exception class to throw from this factory when necessary

#### `Phalcon\Translate\TranslateFactory`

- The `getAdapters()` protected method has been renamed to `getServices()`
- A new protected method `getExceptionClass()` was introduced to return the exception class to throw from this factory when necessary

---

### Url

![](https://docs.phalcon.io/assets/images/status-changes-required-red.svg) [![](https://docs.phalcon.io/assets/images/status-docs.svg)][phalcon-mvc-url]

The [Url][phalcon-mvc-url] component has been moved to the `Mvc` namespace. [more](#mvc)

---

### Validation

![](https://docs.phalcon.io/assets/images/status-changes-required-red.svg) [![](https://docs.phalcon.io/assets/images/status-docs.svg)][phalcon-filter-validation]

The [Validation][phalcon-filter-validation] component has been moved to the `Filter` namespace. [more](#filter)

---

### Version

![](https://docs.phalcon.io/assets/images/status-changes-required-red.svg) [![](https://docs.phalcon.io/assets/images/status-docs.svg)][phalcon-support-version]

The [Version][phalcon-support-version] component has been moved to the `Support` namespace. [more](#support)

---

### Volt

Since the `tag` service has changed from `Phalcon\Tag` to `Phalcon\Html\TagFactory` several helper methods used in Volt have changed also. The biggest change is the `form()` helper in Volt.

If you wish to keep your Volt code the way it is, without changing method signatures, you will have to rename your `form()` calls to `formLegacy()`. `formLegacy()` will use the `Phalcon\Tag` component as before. However, if you wish to use the new `Phalcon\Html\TagFactory` component, you can keep the method call as is (i.e. `form()` but you will need to change the signature of the helper method. [more...][volt-tag-helpers]

[datamapper-values]: https://docs.phalcon.io/5/datamapper/#values-and-sql-text
[dispatcher-refused]: https://docs.phalcon.io/5/dispatcher/#refused-actions
[phalcon-acl]: https://docs.phalcon.io/5/acl/
[phalcon-annotations]: https://docs.phalcon.io/5/annotations/
[phalcon-application]: https://docs.phalcon.io/5/application/
[phalcon-application-cli]: https://docs.phalcon.io/5/application-cli/
[phalcon-assets]: https://docs.phalcon.io/5/assets/
[phalcon-autoload]: https://docs.phalcon.io/5/autoload/
[phalcon-cache]: https://docs.phalcon.io/5/cache/
[phalcon-config]: https://docs.phalcon.io/5/config/
[phalcon-datamapper]: https://docs.phalcon.io/5/datamapper/
[phalcon-db-layer]: https://docs.phalcon.io/5/db-layer/
[phalcon-db-pagination]: https://docs.phalcon.io/5/db-pagination/
[phalcon-di]: https://docs.phalcon.io/5/di/
[phalcon-dispatcher]: https://docs.phalcon.io/5/dispatcher/
[phalcon-domain]: https://docs.phalcon.io/5/domain/
[phalcon-encryption-crypt]: https://docs.phalcon.io/5/encryption-crypt/
[phalcon-encryption-security]: https://docs.phalcon.io/5/encryption-security/
[phalcon-events]: https://docs.phalcon.io/5/events/
[phalcon-filter-filter]: https://docs.phalcon.io/5/filter-filter/
[phalcon-filter-validation]: https://docs.phalcon.io/5/filter-validation/
[phalcon-flash]: https://docs.phalcon.io/5/flash/
[phalcon-forms]: https://docs.phalcon.io/5/forms/
[phalcon-html]: https://docs.phalcon.io/5/html/
[phalcon-html-escaper]: https://docs.phalcon.io/5/html-escaper/
[phalcon-html-link]: https://docs.phalcon.io/5/html-link/
[phalcon-html-tagfactory]: https://docs.phalcon.io/5/html-tagfactory/
[phalcon-logger]: https://docs.phalcon.io/5/logger/
[phalcon-mvc]: https://docs.phalcon.io/5/mvc/
[phalcon-mvc-url]: https://docs.phalcon.io/5/mvc-url/
[phalcon-session]: https://docs.phalcon.io/5/session/
[phalcon-storage]: https://docs.phalcon.io/5/storage/
[phalcon-support-collection]: https://docs.phalcon.io/5/support-collection/
[phalcon-support-debug]: https://docs.phalcon.io/5/support-debug/
[phalcon-support-helper]: https://docs.phalcon.io/5/support-helper/
[phalcon-support-registry]: https://docs.phalcon.io/5/support-registry/
[phalcon-support-version]: https://docs.phalcon.io/5/support-version/
[phalcon-tag]: https://docs.phalcon.io/5/tag/
[phalcon-translate]: https://docs.phalcon.io/5/translate/
[phalcon-volt]: https://docs.phalcon.io/5/volt/
[php-support]: https://www.php.net/supported-versions.php
[bridge-psr3]: https://github.com/phalcon/bridge-psr3
[psr-16]: https://www.php-fig.org/psr/psr-16/
[psr-3]: https://www.php-fig.org/psr/psr-3/
[psr-extension]: https://github.com/jbboehr/php-psr
[storage-folder-structure]: https://docs.phalcon.io/5/storage/#folder-structure
[filter-validation-uniqueness]: https://docs.phalcon.io/5/filter-validation/#uniqueness
[support]: #support
[volt-tag-helpers]: https://docs.phalcon.io/5/volt/#tag-helpers
[zephir-phar]: https://github.com/phalcon/zephir/releases
[workers]: https://docs.phalcon.io/5/workers/

Source: https://docs.phalcon.io/5/upgrade/index.mdx
