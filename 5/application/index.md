---
title: "Application"
version: "5"
---

> Documentation Index
> Fetch the complete documentation index at: https://docs.phalcon.io/llms.txt
> Use this file to discover all available pages before exploring further.

# Application

## Overview

The `Phalcon\Mvc\Application` component encapsulates the operations required to run an MVC application. It integrates all the necessary components and services, providing a full-stack application experience.

## Quick Start

To quickly get started with `Phalcon\Mvc\Application`, you can use the following code snippet:

```php
<?php

use Phalcon\Di\FactoryDefault;
use Phalcon\Mvc\Application;

// Create a DI container
$container = new FactoryDefault();

// Create an application instance
$application = new Application($container);

try {
    // Handle the request and send the response
    $response = $application->handle($_SERVER["REQUEST_URI"]);
    $response->send();
} catch (\Exception $e) {
    echo 'Exception: ', $e->getMessage();
}
```

:::warning[WARNING]
`handle()` accepts a URI and will not operate without it. You can pass the `$_SERVER["REQUEST_URI"]` as a parameter
:::

## Methods

```php
public function __construct(
    DiInterface $container = null
)
```

Constructor. Accepts a DI container with relevant services

```php
public function getDefaultModule(): string
```

Returns the default module name

```php
public function getEventsManager(): ManagerInterface | null
```

Returns the internal event manager

```php
public function getModule(
    string $name
): array | object
```

Gets the module definition registered in the application via the module name

```php
public function getModules(): array
```

Return the modules registered in the application

```php
public function registerModules(
    array $modules, 
    bool $merge = false
): AbstractApplication
```

Register an array of modules present in the application

```php
$this->registerModules(
    [
        "front" => [
            "className" => \Multi\Front\Module::class,
            "path"      => "../apps/front/Module.php",
        ],
        "back" => [
            "className" => \Multi\Back\Module::class,
            "path"      => "../apps/back/Module.php",
        ],
    ]
);
```

```php
public function setDefaultModule(
    string $defaultModule
): AbstractApplication
```

Sets the module name to be used if the router doesn't return a valid module. (Changed in 5.13) `getModuleName()` of the dispatcher also returns this name. Before 5.13, the dispatcher got the empty name from the router.

```php
public function setEventsManager(
    ManagerInterface $eventsManager
): void
```

Sets the events manager. (Changed in 5.1) The method also registers the manager in the container, with the name `eventsManager`. Without a container, it throws an exception. If the service was used before, `getShared()` continues to return the old manager. Before 5.1, the method did not use the container.

```php
public function handle(
    string $uri
): ResponseInterface | bool
```

Handles an MVC request. Accepts the server URI (usually `$_SERVER['REQUEST_URI']`)

```php
public function sendCookiesOnHandleRequest(
    bool $sendCookies
): Application
```

Enables or disables sending cookies by each request handling

```php
public function sendHeadersOnHandleRequest(
    bool $sendHeaders
): Application
```

Enables or disables sending headers by each request handling

```php
public function useImplicitView(
    bool $implicitView
): Application
```

This is enabled by default. The view is implicitly buffering all the output. You can fully disable the view component using this method

## Activation

[Phalcon\Mvc\Application][mvc-application] performs all the work necessary to glue all the necessary components together so that the application can run. There are several ways that you can bootstrap your application. The most common way to bootstrap the application is:

```php
<?php

use Phalcon\Di\FactoryDefault;
use Phalcon\Mvc\Application;

$container = new FactoryDefault();

// Services
// ...

// Create an application instance
$application = new Application($container);

try {
    // Handle the request and send the response
    $response = $application->handle(
        $_SERVER["REQUEST_URI"]
    );
    $response->send();
} catch (\Exception $e) {
    echo 'Exception: ', $e->getMessage();
}
```

The core of all the work of the controller occurs when `handle()` is invoked:

```php
<?php

$response = $application->handle(
    $_SERVER["REQUEST_URI"]
);
```

## Manual Bootstrapping

If you prefer not to use [Phalcon\Mvc\Application][mvc-application], you can manually handle the bootstrapping process based on your application's requirements. Below are alternative approaches for manual bootstrapping:

### Standard Web Application

```php
<?php

use Phalcon\Di\FactoryDefault;
use Phalcon\Mvc\Application;

$container = new FactoryDefault();

// Get the 'router' service
$router = $container['router'];

// Handle the request
$router->handle(
    $_SERVER["REQUEST_URI"]
);

// Get the 'view' service
$view = $container['view'];

// Get the 'dispatcher' service
$dispatcher = $container['dispatcher'];

// Set controller, action, and params based on router
$dispatcher->setControllerName(
    $router->getControllerName()
);

$dispatcher->setActionName(
    $router->getActionName()
);

$dispatcher->setParams(
    $router->getParams()
);

// Start buffering the view output
$view->start();

// Dispatch the request
$dispatcher->dispatch();

// Render the view with controller, action, and params
$view->render(
    $dispatcher->getControllerName(),
    $dispatcher->getActionName(),
    $dispatcher->getParams()
);

// Finish buffering the view output
$view->finish();

// Get the 'response' service
$response = $container['response'];

// Set the response content from the view output
$response->setContent(
    $view->getContent()
);

// Send the response
$response->send();
```

### REST API

```php
<?php

use Phalcon\Di\FactoryDefault;
use Phalcon\Http\ResponseInterface;
use Phalcon\Mvc\Application;

$container = new FactoryDefault();

// Get the 'router' service
$router = $container['router'];

// Handle the request
$router->handle(
    $_SERVER["REQUEST_URI"]
);

// Get the 'dispatcher' service
$dispatcher = $container['dispatcher'];

// Set controller, action, and params based on router
$dispatcher->setControllerName(
    $router->getControllerName()
);

$dispatcher->setActionName(
    $router->getActionName()
);

$dispatcher->setParams(
    $router->getParams()
);

// Dispatch the request
$dispatcher->dispatch();

// Get the returned value from the dispatcher
$response = $dispatcher->getReturnedValue();

// If the response is an instance of ResponseInterface, send it
if ($response instanceof ResponseInterface) {
    $response->send();
}
```

### Catching Exceptions

```php
<?php

use Phalcon\Di\FactoryDefault;
use Phalcon\Http\ResponseInterface;
use Phalcon\Mvc\Application;
use Phalcon\Mvc\Dispatcher\Exception as DispatcherException;

$container = new FactoryDefault();

// Get the 'router' service
$router = $container['router'];

// Handle the request
$router->handle(
    $_SERVER["REQUEST_URI"]
);

// Get the 'dispatcher' service
$dispatcher = $container['dispatcher'];

// Set controller, action, and params based on router
$dispatcher->setControllerName(
    $router->getControllerName()
);

$dispatcher->setActionName(
    $router->getActionName()
);

$dispatcher->setParams(
    $router->getParams()
);

try {
    // Dispatch the request
    $dispatcher->dispatch();
} catch (DispatcherException $e) {
    // Handle exceptions, for example,
    // forward to a 503 error page
    $dispatcher->setControllerName('errors');
    $dispatcher->setActionName('action503');
    $dispatcher->dispatch();
}

// Get the returned value from the dispatcher
$response = $dispatcher->getReturnedValue();

// If the response is an instance of
// `ResponseInterface`, send it
if ($response instanceof ResponseInterface) {
    $response->send();
}
```

Choose the option that best fits your application's needs. Depending on your requirements, you may have full control over instantiation and component replacement to extend default functionality. The manual bootstrapping method should align with your application's specific use case.

## Single - Multi Module

`Phalcon\Mvc\Application` supports both Single and Multi module MVC structures.

### Single Module

In Single module MVC applications, there is only one module. Namespaces are optional. The structure typically looks like this:

```plaintext
single/
    app/
        controllers/
        models/
        views/
    public/
        css/
        img/
        js/
```

If namespaces are not used, the bootstrap file might look like this:

```php
<?php

use Phalcon\Di\FactoryDefault;
use Phalcon\Autoload\Loader;
use Phalcon\Mvc\Application;
use Phalcon\Mvc\View;

$loader = new Loader();
$loader->setDirectories(
    [
        '../apps/controllers/',
        '../apps/models/',
    ]
);
$loader->register();

$container = new FactoryDefault();

$container->set(
    'view', 
    function () {
        $view = new View();
        $view->setViewsDir('../apps/views/');
    
        return $view;
    }
);

$application = new Application($container);

try {
    // Handle the request and send the response
    $response = $application->handle(
        $_SERVER["REQUEST_URI"]
    );
    $response->send();
} catch (\Exception $e) {
    echo 'Exception: ', $e->getMessage();
}
```

If namespaces are used, the bootstrap changes slightly:

```php
<?php

use Phalcon\Di\FactoryDefault;
use Phalcon\Autoload\Loader;
use Phalcon\Mvc\Application;
use Phalcon\Mvc\Dispatcher;
use Phalcon\Mvc\View;

$loader = new Loader();
$loader->setNamespaces(
    [
        'Single\Controllers' => '../apps/controllers/',
        'Single\Models'      => '../apps/models/',
    ]
);
$loader->register();

$container = new FactoryDefault();

$container->set('dispatcher', function () {
    $dispatcher = new Dispatcher();
    $dispatcher->setDefaultNamespace('Single\Controllers');
    
    return $dispatcher;
});

$container->set('view', function () {
    $view = new View();
    $view->setViewsDir('../apps/views/');
    
    return $view;
});

$application = new Application($container);

try {
    // Handle the request and send the response
    $response = $application->handle(
        $_SERVER["REQUEST_URI"]
    );
    $response->send();
} catch (\Exception $e) {
    echo 'Exception: ', $e->getMessage();
}
```

### Multi-Module

A multi-module application utilizes a shared document root for more than one module. Modules help organize components, enhance maintainability, and isolate functionality. Each module must implement the [Phalcon\Mvc\ModuleDefinitionInterface][mvc-moduledefinitioninterface] to ensure proper functionality. The directory structure typically includes subdirectories within the `apps/` directory, where each subdirectory has its MVC structure. Additionally, each module directory contains a `Module.php` file to configure module-specific settings, such as autoloaders and custom services.

**Directory Structure**

```plaintext
multiple/
  apps/
    front/
       controllers/
       models/
       views/
       Module.php
    back/
       controllers/
       models/
       views/
       Module.php
  public/
    css/
    img/
    js/
```

In each module directory, the `Module.php` file is responsible for registering autoloaders and services for the specific module. Here is an example `Module.php` file for the `Multi\Back` module:

```php
<?php

namespace Multi\Back;

use Phalcon\Autoload\Loader;
use Phalcon\Di\DiInterface;
use Phalcon\Mvc\Dispatcher;
use Phalcon\Mvc\ModuleDefinitionInterface;
use Phalcon\Mvc\View;

class Module implements ModuleDefinitionInterface
{
    public function registerAutoloaders(DiInterface $container = null)
    {
        $loader = new Loader();
        $loader->setNamespaces(
            [
                'Multi\Back\Controllers' => '../apps/back/controllers/',
                'Multi\Back\Models'      => '../apps/back/models/',
            ]
        );

        $loader->register();
    }

    public function registerServices(DiInterface $container)
    {
        // Dispatcher
        $container->set(
            'dispatcher',
            function () {
                $dispatcher = new Dispatcher();
                $dispatcher->setDefaultNamespace(
                    'Multi\Back\Controllers'
                );

                return $dispatcher;
            }
        );

        // View
        $container->set(
            'view',
            function () {
                $view = new View();
                $view->setViewsDir(
                    '../apps/back/views/'
                );

                return $view;
            }
        );
    }
}
```

**Bootstrap File for Multi-Module Architecture** The bootstrap file for a multi-module MVC architecture requires a slightly modified setup. The router is explicitly configured, and modules are registered with the application. Here is an example bootstrap file:

```php
<?php

use Phalcon\Di\FactoryDefault;
use Phalcon\Mvc\Application;
use Phalcon\Mvc\Router;

$container = new FactoryDefault();

$container->set(
    'router',
    function () {
        $router = new Router();

        $router->setDefaultModule('front');

        $router->add(
            '/login',
            [
                'module'     => 'back',
                'controller' => 'login',
                'action'     => 'index',
            ]
        );

        $router->add(
            '/admin/products/:action',
            [
                'module'     => 'back',
                'controller' => 'products',
                'action'     => 1,
            ]
        );

        $router->add(
            '/products/:action',
            [
                'controller' => 'products',
                'action'     => 1,
            ]
        );

        return $router;
    }
);

$application = new Application($container);

$application->registerModules(
    [
        'front' => [
            'className' => \Multi\Front\Module::class,
            'path'      => '../apps/front/Module.php',
        ],
        'back'  => [
            'className' => \Multi\Back\Module::class,
            'path'      => '../apps/back/Module.php',
        ]
    ]
);

try {
    $response = $application->handle(
        $_SERVER["REQUEST_URI"]
    );

    $response->send();
} catch (\Exception $e) {
    echo $e->getMessage();
}
```

Alternatively, you can keep the module configuration in your bootstrap file using anonymous functions to register modules. Here's an example:

```php
<?php

use Phalcon\Mvc\View;

$view = new View();

// ...

$application->registerModules(
    [
        'front' => function ($container) use ($view) {
            $container->setShared(
                'view',
                function () use ($view) {
                    $view->setViewsDir(
                        '../apps/front/views/'
                    );

                    return $view;
                }
            );
        },
        'back' => function ($container) use ($view) {
            $container->setShared(
                'view',
                function () use ($view) {
                    $view->setViewsDir(
                        '../apps/back/views/'
                    );

                    return $view;
                }
            );
        }
    ]
);
```

When a [Phalcon\Mvc\Application][mvc-application] has modules registered, it's crucial that every matched route returns a valid module. Each registered module has an associated class exposing methods for the module setup.

Module definition classes must implement two methods: `registerAutoloaders()` and `registerServices()`. These methods will be called by the [Phalcon\Mvc\Application][mvc-application] accordingly.

## Events

[Phalcon\Mvc\Application][mvc-application] can send events to the [EventsManager][events] if present. Events are triggered using the type application. The supported events are:

| Event Name            | Triggered                                                      |
|-----------------------|----------------------------------------------------------------|
| `boot`                | Executed when the application handles its first request        |
| `beforeStartModule`   | Before initializing a module, only when modules are registered |
| `afterStartModule`    | After initializing a module, only when modules are registered  |
| `beforeHandleRequest` | Before execute the dispatch loop                               |
| `afterHandleRequest`  | After execute the dispatch loop                                |
| `viewRender`          | Before the automatic render of the view                        |
| `beforeSendResponse`  | Before `handle()` sends the headers and the cookies            |

Returning `false` from a listener cancels further processing for the `boot`, `beforeStartModule`, and `beforeHandleRequest` events. If more than one listener is attached, call `$event->stop()` before `return false;`. Without this call, a subsequent listener can replace the `false`, and the processing continues: see [Propagation](https://docs.phalcon.io/5/events/#propagation). The `afterStartModule` and `afterHandleRequest` events are notifications fired after the work has completed; their return values are not honored. This differs from the CLI console, where a `false` returned from `afterStartModule` aborts handling. For `viewRender`, `false` cancels only the automatic render of the view. The application does not send this event for a [refused action](https://docs.phalcon.io/5/dispatcher/#refused-actions). The return value of `beforeSendResponse` is not honored.

(Changed in 5.14) If `viewRender` cancels the render and no other code sets the content of the view, the body of the response is empty. Before 5.14 (5.13), `handle()` threw a `TypeError`.

Here's an example of how to attach listeners to this component:

```php
<?php

use Phalcon\Events\Event;
use Phalcon\Events\Manager;

$manager = new Manager();

$application->setEventsManager($manager);

$manager->attach(
    'application',
    function (Event $event, $application) {
        // ...
    }
);
```

## External Resources

* [MVC examples on GitHub][mvc-examples]

## Exceptions

Any exceptions thrown in the [Phalcon\Mvc\Application][mvc-application] component will be of type [Phalcon\Mvc\Application\Exception][mvc-application-exception] or [Phalcon\Application\Exception][application-exception]. You can use this exception to selectively catch exceptions thrown only from this component.

```php
<?php

use Phalcon\Di\FactoryDefault;
use Phalcon\Mvc\Application;
use Phalcon\Mvc\Application\Exception;

try {
    $container   = new FactoryDefault();

    // ...

    $application = new Application($container);
    $application->registerModules(
        [
            'front' => false,
        ]
    );

    $response = $application->handle(
        $_SERVER["REQUEST_URI"]
    );

    $response->send();
} catch (Exception $e) {
    echo $e->getMessage();
}
```

### Granular Exceptions

(5.14+)

The component raises granular subclasses so callers can catch a specific failure mode. Every subclass extends its respective parent (`Phalcon\Application\Exception` or `Phalcon\Mvc\Application\Exception`), so existing `catch` blocks against the umbrella types continue to work unchanged.

| Class                                                             | Parent                              | Thrown when                                                                          |
|-------------------------------------------------------------------|-------------------------------------|--------------------------------------------------------------------------------------|
| `Phalcon\Application\Exceptions\ModuleNotRegistered`              | `Phalcon\Application\Exception`     | A module name passed to `getModule()` was never registered with `registerModules()`. |
| `Phalcon\Mvc\Application\Exceptions\ContainerRequired`            | `Phalcon\Mvc\Application\Exception` | The application is invoked without a DI container.                                   |
| `Phalcon\Mvc\Application\Exceptions\InvalidModuleDefinition`      | `Phalcon\Mvc\Application\Exception` | A registered module definition is not a string, array, or callable.                  |
| `Phalcon\Mvc\Application\Exceptions\ModuleDefinitionPathNotFound` | `Phalcon\Mvc\Application\Exception` | The `path` key of a module definition points at a file that does not exist.          |

(Changed in 5.15) `Phalcon\Mvc\Application\Exceptions\InvalidModuleDefinition` reports which module was rejected and why. Before 5.15, the message was always `Invalid module definition`, and the constructor had no parameters.

(5.15+) The constructor accepts an optional module name and reason, both folded into the exception message. Both parameters are optional, so `new InvalidModuleDefinition()` still produces the base `Invalid module definition` message.

```php
<?php

use Phalcon\Mvc\Application\Exceptions\InvalidModuleDefinition;

$exception = new InvalidModuleDefinition(
    'frontend',
    'The module definition must be an array or an object'
);

echo $exception->getMessage();
// Invalid module definition for module 'frontend': The module definition must be an array or an object
```

[application-exception]: https://docs.phalcon.io/5/api/phalcon_application/#applicationexception
[events]: https://docs.phalcon.io/5/events/
[mvc-application]: https://docs.phalcon.io/5/api/phalcon_mvc/#mvcapplication
[mvc-application-exception]: https://docs.phalcon.io/5/api/phalcon_mvc/#mvcapplicationexception
[mvc-examples]: https://github.com/phalcon/mvc
[mvc-moduledefinitioninterface]: https://docs.phalcon.io/5/api/phalcon_mvc/#mvcmoduledefinitioninterface

Source: https://docs.phalcon.io/5/application/index.mdx
