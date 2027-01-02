---
title: "Assets Management"
version: "5"
---

> Documentation Index
> Fetch the complete documentation index at: https://docs.phalcon.io/llms.txt
> Use this file to discover all available pages before exploring further.

# Assets Management

## Overview

`Phalcon\Assets` is a component that facilitates the management of static assets, such as CSS stylesheets or JavaScript libraries, in a web application.

[Phalcon\Assets\Manager][assets-manager] is the key component for registering and utilizing assets in your application. If you are using the [Phalcon\Di\FactoryDefault][di-factorydefault] container, the Assets Manager is already registered and can be accessed using the `assets` key from your Di container.

```php
<?php

use Phalcon\Di\FactoryDefault;

$container = new FactoryDefault();
$manager   = $container->get('assets');
```

Alternatively, you can register the [Phalcon\Assets\Manager][assets-manager] in your `Phalcon\Di\Di`:

```php
<?php

use Phalcon\Assets\Manager;
use Phalcon\Di\Di;
use Phalcon\Html\TagFactory;

$container  = new Di();
$tagFactory = new TagFactory();

$container->set(
    'assets',
    function () use ($tagFactory) {
        return new Manager($tagFactory);
    }
);
```

If you are using the [Phalcon\Di\FactoryDefault][di-factorydefault], the [Phalcon\Html\TagFactory][html-tagfactory] is already registered as a service with the name `tag` and automatically injected into the constructor of [Phalcon\Assets\Manager][assets-manager]. This ensures object reuse and minimal memory usage. If you register the [Phalcon\Assets\Manager][assets-manager] yourself and already have [Phalcon\Html\TagFactory][html-tagfactory] in your container, you can reuse it without creating a new instance.

## Assets

Assets are added to the manager or a collection using the Asset-related classes. The [Phalcon\Assets\Asset][asset] class is fundamental. It accepts the necessary data to create an asset.

**type**

can be `css`, `js`, or something else, depending on whether you want to extend the functionality of the component.

**path**

the path of the asset

**local**

whether this is a local asset or not

**filter**

any filter attached to this asset

**attributes**

attributes relative to the asset

**version**

version of the asset

**autoVersion**

let the component auto-version this asset or not

Each asset has a unique key assigned to it. The key is computed using `sha256`, calculated as:

```php
$this->getType() . ":" . $this->getPath()
```

This ensures uniqueness and does not duplicate assets in the asset manager.

```php
<?php

use Phalcon\Assets\Asset;

$asset = new Asset(
    'css',
    'css/bootstrap.css',
    true,
    null,
    [],
    '1.0',
    true
);
```

#### CSS

You can also use the [Phalcon\Assets\Asset\Css][asset-css] class to create a CSS asset. This class is a helper class that extends the [Phalcon\Assets\Asset][asset] class and internally sets the first parameter to `css`.

```php
<?php

use Phalcon\Assets\Asset\Css;

$asset = new Css(
    'css/bootstrap.css',
    true,
    null,
    [],
    '1.0',
    true
);
```

#### JS

You can also use the [Phalcon\Assets\Asset\Js][asset-js] class to create a JS asset. This class is a helper class that extends the [Phalcon\Assets\Asset][asset] class and internally sets the first parameter to `js`.

```php
<?php

use Phalcon\Assets\Asset\Js;

$asset = new Js(
    'js/bootstrap.js',
    true,
    null,
    [],
    '1.0',
    true
);
```

### Inline

There are times when the application needs generated CSS or JS to be injected into the view. You can use the [Phalcon\Assets\Inline][asset-inline] class to generate this content. The object can be created with the following parameters:

**type**

can be `css`, `js`, or something else, depending on whether you want to extend the functionality of the component.

**content**

the content to be injected

**filter**

any filter attached to this asset

**attributes**

attributes relative to the asset

```php
<?php

use Phalcon\Assets\Inline;

$asset = new Inline(
    'css',
    '.spinner {color: blue; }'
);
```

#### CSS

You can also use the [Phalcon\Assets\Inline\Css][asset-inline-css] class to create an inline CSS asset. This class is a helper class that extends the [Phalcon\Assets\Inline][asset-inline] class and internally sets the first parameter to `css`.

```php
<?php

use Phalcon\Assets\Inline\Css;

$asset = new Css(
    '.spinner {color: blue; }'
);
```

#### JS

You can also use the [Phalcon\Assets\Inline\Js][asset-inline-js] class to create an inline JS asset. This class is a helper class that extends the [Phalcon\Assets\Inline][asset-inline] class and internally sets the first parameter to `js`.

```php
<?php

use Phalcon\Assets\Inline\Js;

$asset = new Js(
    'alert("hello");'
);
```

### Custom

Implementing the [Phalcon\Assets\AssetInterface][asset-interface] enables you to create asset classes that the [Assets Manager][assets-manager] can hold in a collection. The interface covers collection membership only (key, type, attributes, and filter flag); rendering an asset through `Manager::output()` requires the concrete [Phalcon\Assets\Asset][asset] class. (5.15+) The interface extends the `Phalcon\Contracts\Assets\Asset` contract, which you can use in type hints. See [Contracts](#contracts).

## Adding Assets

### Files

[Phalcon\Assets\Manager][assets-manager] supports two built-in assets: CSS and JavaScript assets. You can also create other asset types if you need to. The assets manager internally stores two default collections of assets - one for JavaScript and another for CSS.

You can add assets to these collections:

```php
<?php

use Phalcon\Mvc\Controller;

class IndexController extends Controller
{
    public function index()
    {
        $this->assets->addCss('css/style.css');
        $this->assets->addCss('css/index.css');

        $this->assets->addJs('js/jquery.js');
        $this->assets->addJs('js/bootstrap.min.js');
    }
}
```

For better page load performance, it is recommended to place JavaScript links at the end of the HTML instead of in the `<head>` element. However, this might not be always feasible based on the Javascript files you need to load and their dependencies.

You can also add assets to the manager by using Asset objects:

```php
<?php

use Phalcon\Assets\Asset\Css;
use Phalcon\Assets\Asset\Js;
use Phalcon\Mvc\Controller;

class IndexController extends Controller
{
    public function index()
    {
        $css1 = new Css('css/style.css');
        $css2 = new Css('css/index.css');
        
        $this->assets->addAsset($css1);
        $this->assets->addAssetByType('css', $css2);

        $js1 = new Js('js/jquery.js');
        $js2 = new Js('js/bootstrap.min.js');
        
        $this->assets->addAsset($js1);
        $this->assets->addAssetByType('js', $js2);
    }
}
```

### Inline

You can also add inline assets to the manager. Inline assets represent strings of CSS or JS that need to be injected in your views dynamically (not from an asset file). `addInlineCode()`, `addInlineCodeByType()`, `addInlineCss()` and `addInlineJs()` are available for your use.

```php
<?php

use Phalcon\Assets\Manager;
use Phalcon\Assets\Inline;

$css      = '.spinner {color: blue; }';
$js       = 'alert("hello")';
$manager  = new Manager();
$assetCss = new Inline('css', $css);
$assetJs  = new Inline('js', $js);

$manager
    ->addInlineCode($assetCss)
    ->addInlineCode($assetJs)
;

$manager
    ->addInlineByType('css', $assetCss)
    ->addInlineByType('js', $assetJs)
;

$manager
    ->addInlineCss($css)
    ->addInlineJs($js)
;
```

## Local/Remote Assets

Local assets are those provided by the same application, located in a public location (usually `public`). (Changed in 5.12) The URLs for local assets are generated using the [url][url] service. Before 5.12, the component only put a `/` before the path.

Remote assets are those like common libraries such as [jQuery][jquery], [Bootstrap][bootstrap], etc., provided by a [CDN][cdn].

The second parameter of `addCss()` and `addJs()` signifies whether the asset is local or not (`true` is local, `false` is remote). By default, the assets manager will assume the asset is local:

```php
<?php

public function indexAction()
{
    $this->assets->addCss(
        '//cdn.assets.com/bootstrap/4/css/library.min.css', 
        false
    );

    $this->assets->addCss('css/style.css', true);
    $this->assets->addCss('css/extra.css');
}
```

## Collections

[Phalcon\Assets\Collection][collections] objects group assets of the same type. The assets manager implicitly creates two collections: `css` and `js`. You can create additional collections to group specific assets to make it easier to place those assets in the views:

```php
<?php

// Javascript - <head>
$headerCollection = $this->assets->collection('headerJs');

$headerCollection->addJs('js/jquery.js');
$headerCollection->addJs('js/bootstrap.min.js');

// Javascript - <footer>
$footerCollection = $this->assets->collection('footerJs');

$footerCollection->addJs('js/jquery.js');
$footerCollection->addJs('js/bootstrap.min.js');
```

### Get

The _getter_ methods exposed by the component allow you to retrieve the collection from anywhere in your code and manipulate it according to your needs. The manager offers `get()`, `getCollection()`, `getCss()`, and `getJs()`. These methods will return the collection stored by the manager. The getCss() and getJs() methods return the built-in, pre-registered collections.

The `collection()` method acts as a creator and getter at the same time. It allows you to create a collection and retrieve it so that you can then add assets to it. The `getCss()` and `getJs()` methods perform the same function, creating the collection if it does not exist and returning it. These two collections set the predefined `css` and `js` collections in the manager.

```php
<?php

$headerCollection = $this->assets->collection('headerJs');

$headerCollection = $this->assets->get('headerJs');
```

### Has

The `has()` method allows you to check if a particular collection exists in the manager;

```php
<?php

$headerCollection = $this->assets->collection('headerJs');

echo $this->assets->has('headerJs'); // true
```

### Set

If the built-in `css` and `js` collections are not sufficient for your needs, you can attach a new collection to the manager by using `set()`.

```php
<?php

use Phalcon\Assets\Collection;

$collection = new Collection();

$this->assets->set('outputJs', $collection);
```

## URL Prefixes

Collections can be URL-prefixed, allowing you to change the prefix based on the needs of your application. An example of this can be changing from local to production environments and using a different [CDN][cdn] URL for your assets:

```php
<?php

$footerCollection = $this->assets->collection('footer');

if ($config->environment === 'development') {
    $footerCollection->setPrefix('/');
} else {
    $footerCollection->setPrefix('http://cdn.example.com/');
}

$footerCollection->addJs('js/jquery.js');
$footerCollection->addJs('js/bootstrap.min.js');
```

You can also chain the method calls if that syntax is preferable:

```php
<?php

$headerCollection = $this
    ->assets
    ->collection('header')
    ->setPrefix('https://cdn.example.com/')
    ->setIsLocal(false)
    ->addJs('js/jquery.js')
    ->addJs('js/bootstrap.min.js');
```

### Static Base URI

(Changed in 5.12)

When a [Phalcon\Mvc\Url][url] service is registered in the DI container, local asset paths are resolved through `$url->getStatic()`. Before 5.12, the component did not use this service: it put a `/` before each local path. The service honors the `staticBaseUri` (or `baseUri`) configured on the URL component and makes asset resolution work correctly for applications deployed in a subdirectory or served from a CDN base path.

```php
<?php

use Phalcon\Mvc\Url;

$url = new Url();
$url->setStaticBaseUri('/myapp/static/');

$container->setShared('url', $url);

$this->assets->addCss('css/style.css');
// Rendered as: <link rel="stylesheet" type="text/css" href="/myapp/static/css/style.css" />
```

If no `url` service is available, the component puts a `/` before the path.

### Built-In Filters

Assets can be filtered, i.e., manipulated before their output to the view. Although Phalcon v3 offered minifiers for JavaScript and CSS, license limitations do not allow us to continue using those libraries. For v5, we offer only the [Phalcon\Assets\Filters\None][filter-none] filter (which does not change the asset contents) and the [Phalcon\Assets\FilterInterface][filter-interface] interface, offering the ability to create custom filters.

The `Phalcon\Assets\Filters\Cssmin` and `Phalcon\Assets\Filters\Jsmin` classes are retained as no-op stubs that return the content unchanged, and are deprecated. Use `None`, or a custom filter implementing `Phalcon\Assets\FilterInterface` (see [Custom Filters](#custom-filters)).

### Custom Filters

Creating custom filters is straightforward. You can use this extensibility to take advantage of existing and more advanced filtering/minification tools like [YUI][yui], [Sass][sass], [Closure][closure], etc.:

```php
<?php

use Phalcon\Assets\FilterInterface;

/**
 * Filters CSS content using YUI
 *
 * @param string $contents
 * @return string
 */
class CssYUICompressor implements FilterInterface
{
    protected $options;

    /**
     * CssYUICompressor constructor
     *
     * @param array $options
     */
    public function __construct(array $options)
    {
        $this->options = $options;
    }

    /**
     * @param string $contents
     *
     * @return string
     */
    public function filter(string $contents): string
    {
        file_put_contents('temp/my-temp-file-1.css', $contents);

        system(
            $this->options['java-bin'] .
            ' -jar ' .
            $this->options['yui'] .
            ' --type css ' .
            'temp/my-temp-file-1.css ' .
            $this->options['extra-options'] .
            ' -o temp/my-temp-file-2.css'
        );

        return file_get_contents('temp/my-temp-file-2.css');
    }
}
```

Usage:

```php
<?php

$css = $this->assets->get('head');

$css->addFilter(
    new CssYUICompressor(
        [
            'java-bin'      => '/usr/local/bin/java',
            'yui'           => '/some/path/yuicompressor-x.y.z.jar',
            'extra-options' => '--charset utf8',
        ]
    )
);
```

In a previous example, we used a custom filter called `LicenseStamper`, which adds the license message at the top of the file:

```php
<?php

use Phalcon\Assets\FilterInterface;

/**
 * @param string $contents
 *
 * @return string
 */
class LicenseStamper implements FilterInterface
{
    /**
     * Do the filtering
     *
     * @param string $contents
     * @return string
     */
    public function filter(string $contents): string
    {
        $license = '/* (c) 2019 Your Name Here */';

        return $license . PHP_EOL . PHP_EOL . $contents;
    }
}
```

## Output

After all the assets have been added to their relevant collections you can use the output methods to _print_ HTML in your views. These methods are `output()`, `outputCss()`, `outputJs()`, `outputInline()`, `outputInlineCss()` and `outputInlineJs()`.

To output files:

```php
<?php

// Javascript - <head>
$headerCollection = $this->assets->collection('headerJs');

$headerCollection->addJs('js/jquery.js');
$headerCollection->addJs('js/bootstrap.min.js');

// Javascript - <footer>
$footerCollection = $this->assets->collection('footerJs');

$footerCollection->addJs('js/jquery.js');
$footerCollection->addJs('js/bootstrap.min.js');
```

Then in the views:

```php
<html>
    <head>
        <title>Some amazing website</title>

        <?php $this->assets->outputJs('headerJs'); ?>
    </head>

    <body>
        <!-- ... -->

        <?php $this->assets->outputJs('footerJs'); ?>
    </body>
<html>
```

Volt syntax:

```twig
<html>
    <head>
        <title>Some amazing website</title>

        {{ assets.outputCss('header') }}
    </head>

    <body>
        <!-- ... -->

        {{ assets.outputJs('footer') }}
    </body>
<html>
```

To output inline:

```php
<?php

$css      = '.spinner {color: blue; }';
$js       = 'alert("hello")';
$assetCss = new Inline('css', $css);
$assetJs  = new Inline('js', $js);

$this
    ->assets
    ->addInlineCss($css)
    ->addInlineJs($js)
;
```

Then in the views:

```php
<html>
    <head>
        <title>Some amazing website</title>
    </head>
    <?php $this->assets->outputInlineCss(); ?>
    <body>
        
        <!-- ... -->

        <?php $this->assets->outputInlineJs(); ?>
    </body>
<html>
```

Volt syntax:

```twig
<html>
    <head>
        <title>Some amazing website</title>

        {{ assets.outputInlineCss() }}
    </head>

    <body>
        <!-- ... -->

        {{ assets.outputInlineJs() }}
    </body>
<html>
```

The lines above will be translated to:

```html
<html>
    <head>
        <title>Some amazing website</title>

        <style>.spinner {color: blue; }</style>
    </head>

    <body>
        <!-- ... -->

        <script type="application/javascript">alert("hello")</script>
    </body>
<html>
```

## Custom Output

The `outputJs()` and `outputCss()` methods generate the necessary HTML code for each type of asset. You can override this method or print the assets manually, as shown below:

```php
<?php

use Phalcon\Html\TagFactory;

$tagFactory   = new TagFactory();
$jsCollection = $this->assets->collection('js');

foreach ($jsCollection as $asset) {
    echo (string) $tagFactory
        ->script()
        ->add($asset->getPath())
    ;
}
```

## Implicit Vs Explicit Output

There are times when you might need to implicitly output the manager's content. To achieve this, you can use the `useImplicitOutput()` method. Calling `output()` after that will echo the HTML on the screen.

```php
<?php

$this
    ->assets
    ->useImplicitOutput(true)
    ->addCss('css/style.css')
    ->output()
;
```

## Versioning

The `Assets` component supports versioning (automatic or manual), also known as [cache busting][cache-busting]. Versioning ensures that the browsers are instructed to download the asset files again, receiving the latest CSS and JS code from the server.

To add a version number to your assets, include the version string while creating the asset object:

```php
<?php

use Phalcon\Assets\Asset\Css;

$asset = new Css(
    'css/bootstrap.css',
    true,
    null,
    [],
    '1.0'
);
```

The output will include the version in the URL:

```html
<link rel="stylesheet" href="css/bootstrap.css?ver=1.0"
```

You can store the version in your configuration file or any other storage and update it when a new release is pushed to production.

### Auto Versioning

You can also use the file time of the asset file to control the versioning of your assets:

```php
<?php

use Phalcon\Assets\Asset\Css;

$asset = new Css(
    'css/bootstrap.css',
    true,
    null,
    [],
    null,
    true
);
```

The output will include the file modification time in the URL:

```html
<link rel="stylesheet" href="css/bootstrap.css?ver=1558392141">
```

:::warning[WARNING]
Using the auto version feature is not recommended for production environments due to unnecessary file system read operations.
:::

## Improving Performance

To optimize processing assets, one method is to allow your web server to handle the assets, improving response time. Here's how you can set up the [Assets Manager][assets-manager]:

**Base Controller**

```php
<?php

namespace MyApp\Controllers;

use Phalcon\Mvc\Controller;

/**
 * MyApp\Controllers\ControllerBase
 *
 * This is the base controller for all controllers in the application.
 */
class ControllerBase extends Controller
{
    public function onConstruct()
    {
        $this
            ->assets
            ->useImplicitOutput(false)
            ->collection('global')
            ->addJs('https://code.jquery.com/jquery-4.0.1.js', false, true)
        ;
    }
}
```

**Routing**

```php
<?php

/**
 * Define custom routes.
 * This file gets included in the router service definition.
 */
$router = new Phalcon\Mvc\Router();

$router->addGet(
    '/assets/(css|js)/([\w.-]+)\.(css|js)',
    [
        'controller' => 'assets',
        'action'     => 'serve',
        'type'       => 1,
        'collection' => 2,
        'extension'  => 3,
    ]
);

// ...
```

**AssetsController**

```php
<?php

namespace MyApp\Controllers;

use Phalcon\Http\Response;

/**
 * Serve site assets.
 */
class AssetsController extends ControllerBase
{
    public function serveAction(): Response
    {
        // Getting a response instance
        $response = new Response();

        // Prepare output path
        $collectionName = $this->dispatcher->getParam('collection');
        $extension      = $this->dispatcher->getParam('extension');
        $type           = $this->dispatcher->getParam('type');
        $targetPath     = "assets/{$type}/{$collectionName}.{$extension}";

        // Setting up the content type
        $contentType = $type == 'js' ? 'application/javascript' : 'text/css';
        $response->setContentType($contentType, 'UTF-8');

        // Check collection existence
        if (!$this->assets->exists($collectionName)) {
            return $response->setStatusCode(404, 'Not Found');
        }

        // Setting up the Assets Collection
        $collection = $this->assets
            ->collection($collectionName)
            ->setTargetUri($targetPath)
            ->setTargetPath($targetPath);

        // Store content to the disk and return a fully qualified file path
        $contentPath = $this->assets->output(
            $collection,
            function (array $parameters) {
                return BASE_PATH . '/public/' . $parameters[0];
            },
            $type
        );

        // Set the content of the response
        $response->setContent(
            file_get_contents($contentPath)
        );

        // Return the response
        return $response;
    }
}
```

(Changed in 5.9) The action does not need parameters with the names of the route. Before 5.9, with PHP 8, the action of this example stopped with the error `Unknown named parameter`.

If precompiled assets exist in the file system they must be served directly by the web server. So to get the benefit of static assets we have to update our server configuration. We will use an example configuration for Nginx. For Apache, it will be a little different:

```nginx
location ~ ^/assets/ {
    expires 1y;
    add_header Cache-Control public;
    add_header ETag "";

    # If the file exists as a static file serve it directly without
    # running all the other rewrite tests on it
    try_files $uri $uri/ @phalcon;
}

location / {
    try_files $uri $uri/ @phalcon;
}

location @phalcon {
    rewrite ^(.*)$ /index.php?_url=$1;
}

```

# Other Configuration Directives

We need to create `assets/js` and `assets/css` directories in the document root of the application (eg. `public`).

Every time the application requests assets such as `/assets/js/global.js` the application will check whether the asset exists. If yes, it will be handled by the web server. Alternatively, it will be redirected to the `AssetsController` for handling from the application.

This method is not recommended for production environments and high-load applications. However, the example does show what is possible using this component. The implementation you choose depends on the needs of your application.

In most cases, your web server, [CDN][cdn], or services such as [Varnish HTTP Cache][varnish] would be preferable.

## Contracts

(5.15+)

The canonical interfaces for this component live in the `Phalcon\Contracts\Assets` namespace, with the `Interface` suffix dropped. `Phalcon\Assets\AssetInterface` and `Phalcon\Assets\FilterInterface` remain available: each now extends its contract and is deprecated. Existing implementations and type hints keep working unchanged.

Use the contracts below only in the type hints of new code. A class that you write must implement the deprecated interface, because `Phalcon\Assets\Collection` accepts only the deprecated types: `add()` and `addFilter()` throw a `TypeError` for a class that implements only the contract.

| Deprecated interface             | Canonical contract                |
|----------------------------------|-----------------------------------|
| `Phalcon\Assets\AssetInterface`  | `Phalcon\Contracts\Assets\Asset`  |
| `Phalcon\Assets\FilterInterface` | `Phalcon\Contracts\Assets\Filter` |

`Phalcon\Contracts\Assets\Asset` covers collection membership only - an asset's key, type, attributes, and filter flag. The file-output pipeline (`Phalcon\Assets\Manager::output()`) requires the concrete [Phalcon\Assets\Asset][asset] class.

A custom filter that implements the deprecated interface, and a function that uses the contract as a type hint:

```php
<?php

use Phalcon\Assets\FilterInterface;
use Phalcon\Contracts\Assets\Filter;

class LicenseStamper implements FilterInterface
{
    public function filter(string $content): string
    {
        return '/* (c) 2026 ACME Corp */' . PHP_EOL . PHP_EOL . $content;
    }
}

function applyFilter(Filter $filter, string $content): string
{
    return $filter->filter($content);
}
```

## Exceptions

Any exceptions thrown in the Assets Manager component will be of type [Phalcon\Assets\Exception][asset-exception]. You can use this exception to selectively catch exceptions thrown only from this component.

```php
<?php

use Phalcon\Assets\Exception;
use Phalcon\Mvc\Controller;

class IndexController extends Controller
{
    public function index()
    {
        try {
            $this->assets->addCss('css/style.css');
            $this->assets->addCss('css/index.css');
        } catch (Exception $ex) {
            echo $ex->getMessage();
        }
    }
}
```

### Granular Exceptions

(5.14+)

The component raises granular subclasses of `Phalcon\Assets\Exception` so callers can catch a specific failure mode. Existing `catch (Phalcon\Assets\Exception $e)` blocks continue to work unchanged.

| Class                                                  | Parent                     | Thrown when                                                          |
|--------------------------------------------------------|----------------------------|----------------------------------------------------------------------|
| `Phalcon\Assets\Exceptions\AssetSourceTargetCollision` | `Phalcon\Assets\Exception` | An asset's source and target paths resolve to the same location.     |
| `Phalcon\Assets\Exceptions\CannotReadAsset`            | `Phalcon\Assets\Exception` | The contents of an asset file cannot be read.                        |
| `Phalcon\Assets\Exceptions\CollectionNotFound`         | `Phalcon\Assets\Exception` | A named collection is requested but has not been registered.         |
| `Phalcon\Assets\Exceptions\InvalidAssetSourcePath`     | `Phalcon\Assets\Exception` | The source path of an asset cannot be resolved.                      |
| `Phalcon\Assets\Exceptions\InvalidAssetTargetPath`     | `Phalcon\Assets\Exception` | The target path of an asset cannot be resolved.                      |
| `Phalcon\Assets\Exceptions\InvalidFilter`              | `Phalcon\Assets\Exception` | A configured filter does not implement `FilterInterface`.            |
| `Phalcon\Assets\Exceptions\InvalidTargetPath`          | `Phalcon\Assets\Exception` | A target path configured on a collection is empty or not writable.   |
| `Phalcon\Assets\Exceptions\TargetPathIsDirectory`      | `Phalcon\Assets\Exception` | The configured target path points at a directory rather than a file. |

(Changed in 5.15) `CollectionNotFound` includes the requested collection name in its message, and any collection filter that does not implement `Phalcon\Assets\FilterInterface` raises `InvalidFilter`. Before 5.15, the message did not include the name, and `setFilters()` accepted objects without the interface: an object with a `filter()` method worked, and an object with no `filter()` method caused a fatal error. Only a filter that was not an object raised `InvalidFilter`.

[asset]: https://docs.phalcon.io/5/api/phalcon_assets/#assetsasset
[asset-css]: https://docs.phalcon.io/5/api/phalcon_assets/#assetsassetcss
[asset-exception]: https://docs.phalcon.io/5/api/phalcon_assets/#assetsexception
[asset-inline]: https://docs.phalcon.io/5/api/phalcon_assets/#assetsinline
[asset-inline-css]: https://docs.phalcon.io/5/api/phalcon_assets/#assetsinlinecss
[asset-inline-js]: https://docs.phalcon.io/5/api/phalcon_assets/#assetsinlinejs
[asset-interface]: https://docs.phalcon.io/5/api/phalcon_assets/#assetsassetinterface
[asset-js]: https://docs.phalcon.io/5/api/phalcon_assets/#assetsassetjs
[assets-manager]: https://docs.phalcon.io/5/api/phalcon_assets/#assetsmanager
[bootstrap]: https://getbootstrap.com
[cache-busting]: https://www.keycdn.com/support/what-is-cache-busting
[cdn]: https://en.wikipedia.org/wiki/Content_delivery_network
[closure]: https://developers.google.com/closure/compiler
[collections]: https://docs.phalcon.io/5/api/phalcon_assets/#assetscollection
[di-factorydefault]: https://docs.phalcon.io/5/api/phalcon_di/#difactorydefault
[filter-interface]: https://docs.phalcon.io/5/api/phalcon_assets/#assetsfilterinterface
[filter-none]: https://docs.phalcon.io/5/api/phalcon_assets/#assetsfiltersnone
[html-tagfactory]: https://docs.phalcon.io/5/html-tagfactory/
[jquery]: https://jquery.com
[sass]: https://sass-lang.com
[url]: https://docs.phalcon.io/5/mvc-url/
[varnish]: https://varnish-cache.org/
[yui]: https://yui.github.io/yuicompressor

Source: https://docs.phalcon.io/5/assets/index.mdx
