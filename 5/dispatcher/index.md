---
title: "Dispatcher Component"
version: "5"
---

> Documentation Index
> Fetch the complete documentation index at: https://docs.phalcon.io/llms.txt
> Use this file to discover all available pages before exploring further.

# Dispatcher Component

## Overview

The [Phalcon\Mvc\Dispatcher][mvc-dispatcher] is the component responsible for instantiating controllers and executing the required actions on them in an MVC application. Dispatching is the process of taking the request object, extracting the module name, controller name, action name, and optional parameters contained in it, and then instantiating a controller and calling the action of that controller.

```php
<?php

use Phalcon\Di\Di;
use Phalcon\Mvc\Dispatcher;

$container  = new Di();
$dispatcher = new Dispatcher();

$dispatcher->setDI($container);

$dispatcher->setControllerName("posts");
$dispatcher->setActionName("index");
$dispatcher->setParams([]);

$controller = $dispatcher->dispatch();
```

## Methods

```php
public function callActionMethod(
    mixed $handler, 
    string $actionMethod, 
    array $params = []
)
```

Calls an action method with a handler and parameters

```php
public function dispatch(): object | bool
```

Process the results of the router by calling into the appropriate controller action(s) including any routing data or injected parameters. Returns the dispatched handler class (the Controller for Mvc dispatching or a Task for CLI dispatching) or `false` if an exception occurred and the operation was stopped by returning `false` in the exception handler. Throws an Exception if any uncaught or unhandled exception occurs during the dispatcher process.

```php
public function forward(
    array $forward
): void
```

Forwards the execution flows to another controller/action.

```php
<?php

use Phalcon\Events\Event;
use Phalcon\Mvc\Dispatcher;
use MyApp\Back\Bootstrap as Back;
use MyApp\Front\Bootstrap as Front;

$modules = [
    "frontend" => [
        "className" => Front::class,
        "path"      => __DIR__ . "/app/Modules/Front/Bootstrap.php",
        "metadata"  => [
            "controllersNamespace" => "MyApp\Front\Controllers",
        ],
    ],
    "backend" => [
        "className" => Back::class,
        "path"      => __DIR__ . "/app/Modules/Back/Bootstrap.php",
        "metadata"  => [
            "controllersNamespace" => "MyApp\Back\Controllers",
        ],
    ],
];

$application->registerModules($modules);

$eventsManager = $container->getShared("eventsManager");

$eventsManager->attach(
    "dispatch:beforeForward",
    function (
        Event $event, 
        Dispatcher $dispatcher, 
        array $forward
    ) use ($modules) {
        $metadata = $modules[$forward["module"]]["metadata"];

        $dispatcher->setModuleName(
            $forward["module"]
        );

        $dispatcher->setNamespaceName(
            $metadata["controllersNamespace"]
        );
    }
);

// Forward
$this->dispatcher->forward(
    [
        "module"     => "backend",
        "controller" => "posts",
        "action"     => "index",
    ]
);
```

```php
public function getActionName(): string
```

Gets the latest dispatched action name

```php
public function getActionSuffix(): string
```

Gets the default action suffix

```php
public function getActiveController(): ControllerInterface
```

Returns the active controller in the dispatcher

```php
public function getActiveMethod(): string
```

Returns the current method to be/executed in the dispatcher

```php
public function getBoundModels(): array
```

Returns bound models from binder instance

```php
<?php

use Phalcon\Mvc\Dispatcher;

/**
 * @property Dispatcher $dispatcher
 */
class InvoicesController extends Controller
{
    public function viewAction(Invoices $invoice)
    {
        $boundModels = $this
            ->dispatcher
            ->getBoundModels()
        ;
    }
}
```

```php
public function getControllerClass(): string
```

Possible controller class name that will be located to dispatch the request

```php
public function getControllerName(): string
```

Gets last dispatched controller name

:::warning[WARNING]
`getControllerName()` returns the controller name exactly as it was defined - no case conversion is applied. When using string-based route definitions (e.g. `$router->add('/path', 'Page::action')`), the name returned will match the case used in the route string (`'Page'`). If your code (or Volt templates) compares `getControllerName()` against a lowercase or uncamelized value, you must update those comparisons to match the exact case used in your route definitions. Do not use this name to refuse access to a controller: see [Controllers](https://docs.phalcon.io/5/controllers/#events).
:::

```php
public function getDefaultNamespace(): string
```

Returns the default namespace

```php
public function getHandlerClass(): string
```

Possible class name that will be located to dispatch the request

```php
public function getHandlerSuffix(): string
```

Gets the default handler suffix

```php
public function getLastController(): ControllerInterface
```

Returns the latest dispatched controller

```php
public function getModelBinder(): BinderInterface | null
```

Gets the model binder

```php
public function getModuleName(): string
```

Gets the module where the controller class is

```php
public function getNamespaceName(): string
```

Gets a namespace to be prepended to the current handler name

```php
public function getParam(
    mixed $param, 
    string | array $filters = null, 
    mixed $defaultValue = null
): mixed
```

Gets a parameter by its name or numeric index. (5.15+) Deprecated; use `getParameter()` instead.

```php
public function getParameter(
    mixed $param,
    string | array $filters = null,
    mixed $defaultValue = null
): mixed
```

(5.1+) Gets a parameter by its name or numeric index

```php
public function getParameters(): array
```

(5.1+) Gets action params

```php
public function getParams(): array
```

Gets action params. (5.15+) Deprecated; use `getParameters()` instead.

```php
public function getPreviousActionName(): string
```

Gets previous dispatched action name

```php
public function getPreviousControllerName(): string
```

Gets previous dispatched controller name. (5.15+) This is an MVC-specific alias for `getPreviousHandlerName()`.

```php
public function getPreviousHandlerName(): string
```

(5.15+) Gets previous dispatched handler name. Available on the base dispatcher, so both [Phalcon\Mvc\Dispatcher][mvc-dispatcher] and `Phalcon\Cli\Dispatcher` expose it.

```php
public function getPreviousNamespaceName(): string
```

Gets previous dispatched namespace name

```php
public function getReturnedValue(): mixed
```

Returns value returned by the latest dispatched action

```php
public function hasParam(
    mixed $param
): bool
```

Check if a param exists. (5.15+) Deprecated; use `hasParameter()` instead.

```php
public function hasParameter(
    mixed $param
): bool
```

(5.1+) Check if a param exists

```php
public function isFinished(): bool
```

Check if the dispatch loop is finished or has more pending controllers/tasks to dispatch

```php
public function setActionName(
    string $actionName
): void
```

Sets the action name to be dispatched

```php
public function setActionSuffix(
    string $actionSuffix
): void
```

Sets the default action suffix

```php
public function setControllerName(
    string $controllerName
)
```

Sets the controller name to be dispatched

```php
public function setControllerSuffix(
    string $controllerSuffix
)
```

Sets the default controller suffix

```php
public function setDefaultAction(
    string $actionName
): void
```

Sets the default action name

```php
public function setDefaultController(
    string $controllerName
)
```

Sets the default controller name

```php
public function setDefaultNamespace(
    string $namespaceName
): void
```

Sets the default namespace

```php
public function setHandlerSuffix(
    string $handlerSuffix
): void
```

Sets the default suffix for the handler

```php
public function setModelBinder(
    BinderInterface $modelBinder, 
    mixed $cache = null
): DispatcherInterface
```

Enable model binding during dispatch

```php
$container->set(
    'dispatcher',
    function() {
        $dispatcher = new Dispatcher();

        $dispatcher->setModelBinder(
            new Binder(),
            'cache'
        );

        return $dispatcher;
    }
);
```

```php
public function setModuleName(
    string $moduleName
): void
```

Sets the module where the controller is (only informative)

```php
public function setNamespaceName(
    string $namespaceName
): void
```

Sets the namespace where the controller class is

```php
public function setParam(
    mixed $param, 
    mixed $value
): void
```

Set a param by its name or numeric index. (5.15+) Deprecated; use `setParameter()` instead.

```php
public function setParameter(
    mixed $param,
    mixed $value
): void
```

(5.1+) Set a param by its name or numeric index

```php
public function setParams(
    array $params
): void
```

Sets action params to be dispatched. (5.15+) Deprecated; use `setParameters()` instead.

```php
public function setParameters(
    array $params
): void
```

(5.1+) Sets action params to be dispatched

```php
public function setReturnedValue(
    mixed $value
): void
```

Sets the latest returned value by an action manually. (Changed in 5.26) `dispatch()` removes a value that you set before this call, so set it in a listener of `dispatch:beforeDispatchLoop`. Before 5.26, this value stayed.

```php
public function wasCanceled(): bool
```

(5.26+) Checks if the last action did not run, because a listener, a method of the controller or a handled exception stopped it

```php
public function wasForwarded(): bool
```

Check if the current executed action was forwarded by another one

## Dispatch Loop

This is an important process that has much to do with the MVC flow itself, especially with the controller part. The work occurs within the controller dispatcher. The controller files are read, loaded, and instantiated. Then the required actions are executed. If an action forwards the flow to another controller/action, the controller dispatcher starts again. To better illustrate this, the following example shows approximately the process performed within the [Phalcon\Mvc\Dispatcher][mvc-dispatcher] component.

```php
<?php

$finished = false;

while (true !== $finished) {
    $finished = true;

    $controllerClass = $controllerName . 'Controller';
    $controller      = new $controllerClass();

    call_user_func_array(
        [
            $controller,
            $actionName . 'Action',
        ],
        $params
    );

    $finished = true;
}
```

In the code above, we calculate the controller name, instantiate it, and call the relevant action. After that, we finish the loop. The example is very simplified and lacks validations, filters, and additional checks, but it demonstrates the normal flow of operation within the dispatcher.

## Forwarding

The dispatch loop allows you to forward the execution flow to another controller/action. This is very useful in situations when checking if the user has access to certain areas and if not allowed to be forwarded to other controllers and actions, thus allowing you to reuse code.

```php
<?php

use Phalcon\Mvc\Controller;
use Phalcon\Mvc\Dispatcher;

/**
 * @property Dispatcher $dispatcher
 */
class InvoicesController extends Controller
{
    public function saveAction($year, $postTitle)
    {
        // ... 

        $this->dispatcher->forward(
            [
                'controller' => 'invoices',
                'action'     => 'list',
            ]
        );
    }
}
```

:::info[NOTE]
Keep in mind that performing a `forward` is not the same as making an HTTP redirect. Although they produce the same result, performing a `forward` will not reload the current page, while the HTTP redirect needs two requests to complete the process.
:::

Examples:

```php
<?php

$this->dispatcher->forward(
    [
        'action' => 'search',
    ]
);
```

Forward flow to another action in the current controller

```php
<?php

$this->dispatcher->forward(
    [
        'action' => 'search',
        'params' => [1, 2, 3],
    ]
);
```

Forward flow to another action in the current controller, passing parameters

A `forward` action accepts the following parameters:

| Parameter    | Description                                             |
|--------------|---------------------------------------------------------|
| `controller` | A valid controller name to forward to.                  |
| `action`     | A valid action name to forward to.                      |
| `params`     | An array of parameters for the action.                  |
| `namespace`  | A valid namespace name where the controller is part of. |

## Parameters

### Preparing

By using events or hook points available by the [Phalcon\Mvc\Dispatcher][mvc-dispatcher], you can adjust your application to accept any URL schema that suits your application. This is particularly useful when upgrading your application and want to transform some legacy URLs. For instance, you might want your URLs to be:

```
https://domain.com/controller/key1/value1/key2/value
```

Since parameters are passed in the order that they are defined in the URL to actions, you can transform them into the desired schema:

```php
<?php

use Phalcon\Mvc\Dispatcher as MvcDispatcher;
use Phalcon\Events\Event;
use Phalcon\Events\Manager;

$container->set(
    'dispatcher',
    function () {
        $eventsManager = new Manager();

        $eventsManager->attach(
            'dispatch:beforeDispatchLoop',
            function (Event $event, $dispatcher) {
                $params    = $dispatcher->getParams();
                $keyParams = [];

                foreach ($params as $index => $value) {
                    if ($index & 1) {
                        $key = $params[$index - 1];

                        $keyParams[$key] = $value;
                    }
                }

                $dispatcher->setParams($keyParams);
            }
        );

        $dispatcher = new MvcDispatcher();
        $dispatcher->setEventsManager($eventsManager);

        return $dispatcher;
    }
);
```

If the desired schema is:

```
https://example.com/controller/key1:value1/key2:value
```

you can use the following code:

```php
<?php

use Phalcon\Events\Event;
use Phalcon\Events\Manager;
use Phalcon\Mvc\Dispatcher as MvcDispatcher;

$container->set(
    'dispatcher',
    function () {
        $eventsManager = new Manager();

        $eventsManager->attach(
            'dispatch:beforeDispatchLoop',
            function (Event $event, $dispatcher) {
                $params    = $dispatcher->getParams();
                $keyParams = [];

                foreach ($params as $param) {
                    $parts = explode(':', $param);
                    $key   = $parts[0];
                    $value = $parts[1];

                    $keyParams[$key] = $value;
                }

                $dispatcher->setParams($keyParams);
            }
        );

        $dispatcher = new MvcDispatcher();
        $dispatcher->setEventsManager($eventsManager);

        return $dispatcher;
    }
);
```

## Getting

When a route provides named parameters you can receive them in a controller, a view, or any other component that extends [Phalcon\Di\Injectable][di-injectable]

```php
<?php

use Phalcon\Mvc\Controller;
use Phalcon\Mvc\Dispatcher;

/**
 * @property Dispatcher $dispatcher
 */
class InvoicesController extends Controller
{
    public function viewAction()
    {
        $invoiceId = $this
            ->dispatcher
            ->getParam('invoiceId', 'int')
        ;
        $filter = $this
            ->dispatcher
            ->getParam('filter', 'string')
        ;

        // ...
    }
}
```

In the example above, we get the `invoiceId` as the first parameter passed and automatically sanitize it as an `integer`. The second parameter is the `filter` one, which is sanitized as a `string`

(Changed in 5.9) The dispatcher gives the parameters to the action in their order, and not by name. Thus the action can have no parameters, or other names for them. Before 5.9, with PHP 8, it gave a named parameter by name: an action without a parameter of this name, as in this example, stopped with the error `Unknown named parameter`.

:::info\[NOTE] (5.1+) The `getParameter()`, `getParameters()`, `hasParameter()`, `setParameter()`, and `setParameters()` methods are the canonical parameter accessors. The shorter `getParam()`, `getParams()`, `hasParam()`, `setParam()`, and `setParams()` spellings behave identically today, so existing code continues to work. (5.15+) The shorter spellings are deprecated and will be removed in a future major release.
:::

## Actions

You can also define an arbitrary schema for actions `before` the dispatch loop is invoked.

### Camelize Names

If the original URL is

```
https://example.com/admin/invoices/show-unpaid
```

for example you want to camelize `show-unpaid` to `ShowUnpaid`, the `beforeDispatchLoop` can be used to achieve that.

```php
<?php

use Phalcon\Mvc\Dispatcher as MvcDispatcher;
use Phalcon\Events\Event;
use Phalcon\Events\Manager as Manager;

$helper = $container->getShared('helper');
$container->set(
    'dispatcher',
    function () use ($helper) {
        $eventsManager = new Manager();

        $eventsManager->attach(
            'dispatch:beforeDispatchLoop',
            function (Event $event, $dispatcher) {
                $dispatcher->setActionName(
                    $helper->camelize(
                        $dispatcher->getActionName()
                    )
                );
            }
        );

        $dispatcher = new MvcDispatcher();
        $dispatcher->setEventsManager($eventsManager);

        return $dispatcher;
    }
);
```

### Filter File Extensions

If the original URL always contains a `.php` extension:

```
https://example.com/admin/invoices/show-unpaid.php
https://example.com/admin/invoices/index.php
```

You can remove it before dispatching the controller/action combination:

```php
<?php

use Phalcon\Mvc\Dispatcher as MvcDispatcher;
use Phalcon\Events\Event;
use Phalcon\Events\Manager;

$container->set(
    'dispatcher',
    function () {
        $eventsManager = new Manager();

        $eventsManager->attach(
            'dispatch:beforeDispatchLoop',
            function (Event $event, $dispatcher) {
                $action = $dispatcher->getActionName();
                $action = preg_replace('/\.php$/', '', $action);

                $dispatcher->setActionName($action);
            }
        );

        $dispatcher = new MvcDispatcher();
        $dispatcher->setEventsManager($eventsManager);

        return $dispatcher;
    }
);
```

:::info[NOTE]
The code above can be used as is or adjusted to help with legacy URL transformations or other use cases where we need to manipulate the action name.
:::

### Model Injection

There are instances that you might want to inject automatically model instances that have been matched with the parameters passed in the URL.

Our controller is:

```php
<?php

use Phalcon\Mvc\Controller;
use Phalcon\Mvc\View;

/**
 * @property View $view
 */
class InvoicesController extends Controller
{
    public function viewAction(Invoices $invoice)
    {
        $this->view->invoice = $invoice;
    }
}
```

The `viewAction` receives an instance of the model `Invoices`. If you try to execute this method without any checks and manipulations, the call will fail. You can however inspect the passed parameters before the dispatch loop and manipulate the parameters accordingly.

```php
<?php

use \Exception;
use Phalcon\Events\Event;
use Phalcon\Events\Manager;
use Phalcon\Mvc\Model;
use Phalcon\Mvc\Dispatcher as MvcDispatcher;
use \ReflectionMethod;

$container->set(
    'dispatcher',
    function () {
        $eventsManager = new Manager();

        $eventsManager->attach(
            'dispatch:beforeDispatchLoop',
            function (Event $event, $dispatcher) {
                $controllerName = $dispatcher->getControllerClass();
                $actionName     = $dispatcher->getActiveMethod();

                try {
                    $reflection = new ReflectionMethod(
                        $controllerName, 
                        $actionName
                    );
                    $parameters = $reflection->getParameters();

                    foreach ($parameters as $parameter) {
                        $className = $parameter->getClass()->name;

                        if (is_subclass_of($className, Model::class)) {
                            $model = $className::findFirstById(
                                $dispatcher->getParams()[0]
                            );

                            $dispatcher->setParams(
                                [
                                    $model,
                                ]
                            );
                        }
                    }
                } catch (Exception $e) {
                }
            }
        );

        $dispatcher = new MvcDispatcher();
        $dispatcher->setEventsManager($eventsManager);

        return $dispatcher;
    }
);
```

In the example above, we get the controller class and active method from the dispatcher. Looping through the parameters, we use reflection to check the method to be executed. We calculate the model name and also check if the parameter is expecting a model name. If yes, we override the parameter by passing the model found. If an exception was thrown, we can handle that accordingly, for instance, if the class or action does not exist or the record has not been found.

The above example has been simplified. You can adjust it according to your needs and inject any kind of dependency or model into an action before it gets executed.

The dispatcher also comes with an option to handle this internally for all models passed into a controller action by using the [Phalcon\Mvc\Model\Binder][mvc-model-binder] object.

```php
<?php

use Phalcon\Mvc\Dispatcher;
use Phalcon\Mvc\Model\Binder;

$dispatcher = new Dispatcher();

$dispatcher->setModelBinder(
    new Binder()
);

return $dispatcher;
```

The binder uses the parameter as the value of the primary key. (Changed in 5.26) This is also true for text. If the primary key is a number, other text gives no record. Before 5.26, the binder used text as a PHQL condition: in these versions, use it only for a route that accepts numbers, for example `/invoices/view/{id:[0-9]+}`.

To use a different condition, return an array with the parameters of `findFirst()` from a converter of the route.

(Changed in 5.26) If there is no record, the action gets `null`. Declare the parameter as `?Invoices $invoice`, or PHP throws a `TypeError`. Before 5.26, the action could also get the text of the URL.

:::warning[WARNING]
The [Phalcon\Mvc\Model\Binder][mvc-model-binder] component uses PHP's Reflection API internally, which consumes additional processing cycles. For that reason, it has the ability to use a `cache` instance or a cache service name. To use this feature, you can pass the cache service name or instance as the second argument in the `setModelBinder()` method or by passing the cache instance in the `Binder` constructor.
:::

Also, by using the [Phalcon\Mvc\Model\Binder\BindableInterface][mvc-model-binder-bindableinterface] in controllers, you can define the models binding in base controllers.

In the example below, we have a base controller `CrudController` which `InvoicesController` extends from.

```php
<?php

use Phalcon\Mvc\Controller;
use Phalcon\Mvc\Model;
use Phalcon\Mvc\View;

/**
 * @property View $view
 */
class CrudController extends Controller
{
    public function viewAction(Model $model)
    {
        $this->view->model = $model;
    }
}
```

In the `InvoicesController` we will define which model the controller is associated with. This is done by implementing the [Phalcon\Mvc\Model\Binder\BindableInterface][mvc-model-binder-bindableinterface], which will make the `getModelName()` method available. This method is used to return the model name. It can return a string with one model name or an associative array with the key as the parameter name.

```php
<?php

use Phalcon\Mvc\Model\Binder\BindableInterface;

class InvoicesController extends CrudController implements BindableInterface
{
    public function getModelName(): string
    {
        return Invoices::class;
    }
}
```

(Changed in 5.14) `getModelName()` must have a return type: `string`, `array` or `string | array`. You can use these types in all versions with PHP 8.0 or later. Before 5.14, a class without this return type was also accepted.

By declaring the model associated with the `InvoicesController` the binder can check the controller for the `getModelName()` method before passing the defined model into the parent `view` action.

If your project structure does not use any base controllers, you can of course still bind the model directly into the controller action:

```php
<?php

use Phalcon\Mvc\Controller;
use Phalcon\Mvc\View;

/**
 * @property View $view
 */
class InvoicesController extends Controller
{
    public function showAction(Invoices $invoice)
    {
        $this->view->invoice = $invoice;
    }
}
```

:::warning[WARNING]
Currently, the binder will only use the model's primary key to perform a `findFirst()`. An example route for the above would be `/posts/show/{1}`
:::

## Not-Found (404)

If an [Events Manager][events] has been defined, you can use it to intercept exceptions that are thrown when the controller/action pair is not found.

```php
<?php

use Exception;
use Phalcon\Mvc\Dispatcher as MvcDispatcher;
use Phalcon\Events\Event;
use Phalcon\Events\Manager;
use Phalcon\Mvc\Dispatcher\Exception as DispatchException;

$container->setShared(
    'dispatcher',
    function () {
        $eventsManager = new Manager();

        $eventsManager->attach(
            'dispatch:beforeException',
            function (
                Event $event, 
                $dispatcher, 
                Exception $exception
            ) {
                // 404
                if ($exception instanceof DispatchException) {
                    $dispatcher->forward(
                        [
                            'controller' => 'index',
                            'action'     => 'fourOhFour',
                        ]
                    );

                    return false;
                }
            }
        );

        $dispatcher = new MvcDispatcher();
        $dispatcher->setEventsManager($eventsManager);

        return $dispatcher;
    }
);
```

or use an alternative syntax checking for the exception.

```php
<?php

use Exception;
use Phalcon\Dispatcher\Exception as DispatcherException;
use Phalcon\Mvc\Dispatcher as MvcDispatcher;
use Phalcon\Events\Event;
use Phalcon\Events\Manager;

$container->setShared(
    'dispatcher',
    function () {
        $eventsManager = new Manager();

        $eventsManager->attach(
            'dispatch:beforeException',
            function (
                Event $event, 
                $dispatcher, 
                Exception $exception
            ) {
                switch ($exception->getCode()) {
                    case DispatcherException::EXCEPTION_HANDLER_NOT_FOUND:
                    case DispatcherException::EXCEPTION_ACTION_NOT_FOUND:
                        // 404
                        $dispatcher->forward(
                            [
                                'controller' => 'index',
                                'action'     => 'fourOhFour',
                            ]
                        );

                        return false;
                }
            }
        );

        $dispatcher = new MvcDispatcher();
        $dispatcher->setEventsManager($eventsManager);

        return $dispatcher;
    }
);
```

We can move this method to a plugin class:

```php
<?php

use Exception;
use Phalcon\Events\Event;
use Phalcon\Mvc\Dispatcher;
use Phalcon\Mvc\Dispatcher\Exception as DispatchException;

class ExceptionsPlugin
{
    public function beforeException(
        Event $event, 
        Dispatcher $dispatcher, 
        Exception $exception
    ) {
        $action = 'fiveOhThree';

        if ($exception instanceof DispatchException) {
            $action = 'fourOhFour';
        }

        $dispatcher->forward(
            [
                'controller' => 'index',
                'action'     => $action,
            ]
        );

        return false;
    }
}
```

:::danger[DANGER]
Only exceptions produced by the dispatcher and exceptions produced in the executed action notify the `beforeException` events. Exceptions produced in listeners or controller events are redirected to the latest try/catch.
:::

## Events

[Phalcon\Mvc\Dispatcher][mvc-dispatcher] is able to send events to a [Manager][events] if it is present. Events are triggered using the type `dispatch`. Some events when returning boolean `false` could stop the active operation. The following events are supported:

| Event Name | Triggered | Can stop |
| - | - | :-: |
| `afterBinding` | After models are bound but before executing route | Yes |
| `afterCallAction` (5.9+) | After executing the action method; the action result is set on the observer. | No |
| `afterDispatch` | After executing the controller/action method. | No |
| `afterDispatchLoop` | After exiting the dispatch loop | No |
| `afterExecuteRoute` | After executing the controller/action method. | Yes |
| `afterInitialize` | Allow to globally initialize the controller in the request | Yes |
| `beforeCallAction` (5.9+) | Before executing the action method. Listeners may rewrite the handler, action, and params. | No |
| `beforeDispatch` | After entering in the dispatch loop. The Dispatcher only knows the information passed by the Router. | Yes |
| `beforeDispatchLoop` | Before entering in the dispatch loop. The Dispatcher only knows the information passed by the Router. | Yes |
| `beforeException` | Before the dispatcher throws any exception | Yes |
| `beforeExecuteRoute` | Before executing the controller/action method. The Dispatcher has initialized the controller and knows if the action exists. | Yes |
| `beforeForward` | Before forwarding to a controller/action method. (MVC Dispatcher) | No |
| `beforeNotFoundAction` | when the action was not found in the controller | Yes |

The [INVO][invo] sample application, demonstrates how you can take advantage of dispatching events, implementing a security filter with [Acl][acl]

The following example demonstrates how to attach listeners to this component:

```php
<?php

use Phalcon\Mvc\Dispatcher as MvcDispatcher;
use Phalcon\Events\Event;
use Phalcon\Events\Manager;

$container->set(
    'dispatcher',
    function () {
        $eventsManager = new Manager();

        $eventsManager->attach(
            'dispatch',
            function (Event $event, $dispatcher) {
                // ...
            }
        );

        $dispatcher = new MvcDispatcher();
        $dispatcher->setEventsManager($eventsManager);

        return $dispatcher;
    },
    true
);
```

An instantiated controller automatically acts as a listener for dispatch events, so you can implement methods as callbacks:

```php
<?php

use Phalcon\Mvc\Controller;
use Phalcon\Mvc\Dispatcher;

class InvoicesController extends Controller
{
    public function beforeExecuteRoute(
        Dispatcher $dispatcher
    ) {
        // ...
    }

    public function afterExecuteRoute(
        Dispatcher $dispatcher
    ) {
        // ...
    }
}
```

:::warning[WARNING]
Methods on event listeners accept a [Phalcon\Events\Event][events-event] object as their first parameter - methods in controllers do not.
:::

## Hook Channels

A single lifecycle point can be intercepted through three independent channels. For any given point they run in this order:

1. **Events-manager listener** - for example `dispatch:beforeExecuteRoute`. A listener returning `false` cancels the dispatch; calling `forward()` re-enters the loop; throwing routes the exception through the `beforeException` channel. For an event other than `dispatch:beforeDispatch` and `dispatch:beforeExecuteRoute`, also call `$event->stop()`: without it, a subsequent listener can replace the `false`, see [Propagation](https://docs.phalcon.io/5/events/#propagation). (Changed in 5.20) After a `false` from a listener of `dispatch:beforeDispatch` or `dispatch:beforeExecuteRoute`, the subsequent listeners do not run. Before 5.20, a subsequent listener could replace the `false`, also one with no return value, and the dispatch continued: see [Stop on False](https://docs.phalcon.io/5/events/#stop-on-false). Thus call `$event->stop()` for these two events also.
2. **Duck-typed handler method** - for example a `beforeExecuteRoute()` method on the controller or task itself. The presence of the method is cached per class. The `false` and `forward()` cancellation semantics match the event.
3. (5.9+) **`dispatch:beforeCallAction` observer** - fired immediately before the action method runs. The dispatcher passes a [Phalcon\Support\Collection][support-collection] carrying the mutable keys `handler`, `action`, and `params`. Listeners may rewrite those keys to change what is invoked. The matching `dispatch:afterCallAction` event receives the same Collection plus a `result` key holding the action's return value. (Changed in 5.15) The substituted callable is re-validated before the call; a substituted action that does not exist raises a `Phalcon\Dispatcher\Exception` with code `EXCEPTION_ACTION_NOT_FOUND`. Before 5.15 (5.9 to 5.14), there was no exception: PHP gave a warning, and no action ran.

```php
<?php

use Phalcon\Di\Di;
use Phalcon\Events\Event;
use Phalcon\Events\Manager;
use Phalcon\Mvc\Dispatcher;
use Phalcon\Support\Collection;

$container     = new Di();
$eventsManager = new Manager();

$eventsManager->attach(
    'dispatch:beforeCallAction',
    function (Event $event, Dispatcher $dispatcher, Collection $observer) {
        // Read the resolved handler, action, and params
        $action = $observer->get('action');

        // Rewrite the parameters before the action runs
        $observer->set('params', ['invoiceId' => 100]);
    }
);

$eventsManager->attach(
    'dispatch:afterCallAction',
    function (Event $event, Dispatcher $dispatcher, Collection $observer) {
        $result = $observer->get('result');
    }
);

$dispatcher = new Dispatcher();
$dispatcher->setDI($container);
$dispatcher->setEventsManager($eventsManager);
```

:::info[NOTE]
The `afterBinding` event and method are the one lifecycle point that does not route exceptions through the `beforeException` channel. By the time they run, the parameters are already bound and the action is about to execute, so an exception thrown from an `afterBinding` listener bubbles up unchanged. Returning `false` (cancel) and calling `forward()` are still honored.
:::

### Refused Actions

A listener refuses an action if it returns `false` for `beforeDispatch`, `beforeExecuteRoute`, `afterInitialize` or `afterBinding`. The action does not run. It also does not run if an exception occurs before it, and a listener of `dispatch:beforeException` handles this exception.

(Changed in 5.26) `Phalcon\Mvc\Application` then does not render a view, and the answer has only the text that the listener printed. To show a page, forward to a different action, select a view with `pick()`, or set a response with `setReturnedValue()`. Before 5.26, the application rendered the view of the refused action: in these versions, forward to a different action or call `$view->disable()`.

:::warning[WARNING]
The dispatcher runs `deleteAction()` for the action names `delete`, `DELETE` and `de_lete`: PHP ignores the case of a method name, and the dispatcher changes the name to camel case. `getActionName()` returns the name as it is in the URL. Thus, do not make a list of refused names. Permit only the names in a list, and refuse all the others.

With [Phalcon\Acl][acl], permit each action with its name. If you permit `*` and then deny `delete`, the action `DELETE` is permitted.
:::

## Events Manager

You can use the `dispatcher::beforeForward` event to change modules and perform redirections.

```php
<?php

use MyApp\Back\Bootstrap;
use Phalcon\Di\Di;
use Phalcon\Events\Manager;
use Phalcon\Mvc\Dispatcher;
use Phalcon\Events\Event;

$container = new Di();

$modules = [
    'backend' => [
        'className' => Bootstrap::class,
        'path'      => '/app/Modules/Back/Bootstrap.php',
        'metadata'  => [
            'controllersNamespace' => 'MyApp\Back\Controllers',
        ],
    ],
];

$manager = new Manager();
$manager->attach(
    'dispatch:beforeForward',
    function (
        Event $event, 
        Dispatcher $dispatcher, 
        array $forward
    ) use ($modules) {
        $moduleName = $forward['module'];
        $metadata   = $modules[$moduleName]['metadata'];

        $dispatcher->setModuleName($moduleName);
        $dispatcher->setNamespaceName(
            $metadata['controllersNamespace']
        );
    }
);

$dispatcher = new Dispatcher();
$dispatcher->setDI($container);
$dispatcher->setEventsManager($manager);
$container->set('dispatcher', $dispatcher);

$dispatcher->forward(
    [
        'module'     => 'backend',
        'controller' => 'invoices',
        'action'     => 'index',
    ]
);

echo $dispatcher->getModuleName();
```

## Interfaces and Contracts

(5.15+)

The dispatcher exposes canonical contracts under the `Phalcon\Contracts` namespace. These are the long-term types to code against. The historical `*Interface` types still exist and now extend the matching contract, so existing type hints keep working, but they are deprecated and will be removed in a future major release.

| Deprecated interface                     | Canonical contract                        |
|------------------------------------------|-------------------------------------------|
| `Phalcon\Dispatcher\DispatcherInterface` | `Phalcon\Contracts\Dispatcher\Dispatcher` |
| `Phalcon\Mvc\DispatcherInterface`        | `Phalcon\Contracts\Mvc\Dispatcher`        |
| `Phalcon\Cli\DispatcherInterface`        | `Phalcon\Contracts\Cli\Dispatcher`        |

`Phalcon\Contracts\Mvc\Dispatcher` and `Phalcon\Contracts\Cli\Dispatcher` both extend `Phalcon\Contracts\Dispatcher\Dispatcher`, mirroring the previous interface hierarchy. An existing `Phalcon\Mvc\Dispatcher` instance is an instance of both its `*Interface` type and the new contract.

```php
<?php

use Phalcon\Contracts\Mvc\Dispatcher as DispatcherContract;

function configure(DispatcherContract $dispatcher): void
{
    $dispatcher->setControllerName('invoices');
    $dispatcher->setActionName('index');
}
```

## Custom

The [Phalcon\Mvc\DispatcherInterface][mvc-dispatcherinterface] interface must be implemented to create your own dispatcher. (Changed in 5.1) The interface declares the methods `getParameter()` and `getParameters()`, and your class must have them. Before 5.1, the interface did not have these methods.

(Changed in 5.14) `setControllerName()`, `setControllerSuffix()` and `setDefaultController()` must have the return type `DispatcherInterface`, which you can use in all versions. Before 5.14, a class without this return type was also accepted.

:::info\[NOTE] (5.15+) Prefer implementing the canonical `Phalcon\Contracts\Mvc\Dispatcher` contract. `Phalcon\Mvc\DispatcherInterface` still works (it extends the contract) but is deprecated. See [Interfaces and Contracts](#interfaces-and-contracts).
:::

```php
<?php

namespace MyApp\Mvc;

use Phalcon\Mvc\ControllerInterface;
use Phalcon\Mvc\DispatcherInterface;

class MyDispatcher implements DispatcherInterface
{
    /**
     * Dispatches a handle action taking into account the routing parameters
     */
    public function dispatch(): object | bool
    {
        // Custom implementation
    }

    /**
     * Forwards the execution flow to another controller/action
     */
    public function forward(array $forward): void
    {
        // Custom implementation
    }

    /**
     * Gets last dispatched action name
     */
    public function getActionName(): string
    {
        // Custom implementation
    }

    /**
     * Gets the default action suffix
     */
    public function getActionSuffix(): string
    {
        // Custom implementation
    }

    /**
     * Returns the active controller in the dispatcher
     */
    public function getActiveController(): ControllerInterface
    {
        // Custom implementation
    }

    /**
     * Gets last dispatched controller name
     */
    public function getControllerName(): string
    {
        // Custom implementation
    }

    /**
     * Gets the default handler suffix
     */
    public function getHandlerSuffix(): string
    {
        // Custom implementation
    }

    /**
     * Returns the latest dispatched controller
     */
    public function getLastController(): ControllerInterface
    {
        // Custom implementation
    }

    /**
     * Gets a param by its name or numeric index
     *
     * @param string|array filters
     */
    public function getParam($param, $filters = null)
    {
        // Custom implementation
    }

    /**
     * Gets a parameter by its name or numeric index
     *
     * @param string|array filters
     */
    public function getParameter($param, $filters = null)
    {
        // Custom implementation
    }

    /**
     * Gets action parameters
     */
    public function getParameters(): array
    {
        // Custom implementation
    }

    /**
     * Gets action params
     */
    public function getParams(): array
    {
        // Custom implementation
    }

    /**
     * Returns value returned by the latest dispatched action
     */
    public function getReturnedValue()
    {
        // Custom implementation
    }

    /**
     * Check if a param exists
     */
    public function hasParam($param): bool
    {
        // Custom implementation
    }

    /**
     * Checks if the dispatch loop is finished or has more pending
     * controllers/tasks to dispatch
     */
    public function isFinished(): bool
    {
        // Custom implementation
    }

    /**
     * Sets the action name to be dispatched
     */
    public function setActionName(string $actionName): void
    {
        // Custom implementation
    }

    /**
     * Sets the default action suffix
     */
    public function setActionSuffix(string $actionSuffix): void
    {
        // Custom implementation
    }

    /**
     * Sets the default controller suffix
     */
    public function setControllerSuffix(string $controllerSuffix): DispatcherInterface
    {
        // Custom implementation
    }

    /**
     * Sets the controller name to be dispatched
     */
    public function setControllerName(string $controllerName): DispatcherInterface
    {
        // Custom implementation
    }

    /**
     * Sets the default action name
     */
    public function setDefaultAction(string $actionName): void
    {
        // Custom implementation
    }

    /**
     * Sets the default controller name
     */
    public function setDefaultController(string $controllerName): DispatcherInterface
    {
        // Custom implementation
    }

    /**
     * Sets the default namespace
     */
    public function setDefaultNamespace(string $defaultNamespace): void
    {
        // Custom implementation
    }

    /**
     * Sets the default suffix for the handler
     */
    public function setHandlerSuffix(string $handlerSuffix): void
    {
        // Custom implementation
    }

    /**
     * Sets the module name which the application belongs to
     */
    public function setModuleName(?string $moduleName = null): void
    {
        // Custom implementation
    }

    /**
     * Sets the namespace to which the controller belongs to
     */
    public function setNamespaceName(string $namespaceName): void
    {
        // Custom implementation
    }

    /**
     * Set a param by its name or numeric index
     *
     * @param  mixed value
     */
    public function setParam($param, $value): void
    {
        // Custom implementation
    }

    /**
     * Sets action params to be dispatched
     */
    public function setParams(array $params): void
    {
        // Custom implementation
    }
}
```

## Exceptions

Any exception thrown by the `Phalcon\Dispatcher\AbstractDispatcher` or its MVC/CLI subclasses will be a `Phalcon\Dispatcher\Exception` (or its `Phalcon\Mvc\Dispatcher\Exception` / `Phalcon\Cli\Dispatcher\Exception` subclass). You can use this exception to selectively catch exceptions thrown only from this component.

### Granular Exceptions

(5.14+)

The dispatcher raises granular subclasses of its `Exception` types so callers can catch a specific failure mode. Existing `catch (Phalcon\Dispatcher\Exception $e)` blocks continue to work unchanged.

| Class                                                          | Parent                             | Thrown when                                                                     |
|----------------------------------------------------------------|------------------------------------|---------------------------------------------------------------------------------|
| `Phalcon\Dispatcher\Exceptions\ForwardInInitializeForbidden`   | `Phalcon\Dispatcher\Exception`     | `forward()` is invoked from within a controller's `initialize()` (not allowed). |
| `Phalcon\Mvc\Dispatcher\Exceptions\ResponseServiceUnavailable` | `Phalcon\Mvc\Dispatcher\Exception` | The dispatcher cannot resolve the `response` service from the DI container.     |

[acl]: https://docs.phalcon.io/5/acl/
[di-injectable]: https://docs.phalcon.io/5/api/phalcon_di/#diinjectable
[events]: https://docs.phalcon.io/5/events/
[events-event]: https://docs.phalcon.io/5/api/phalcon_events/#eventsevent
[invo]: https://github.com/phalcon/invo
[mvc-dispatcher]: https://docs.phalcon.io/5/api/phalcon_mvc/#mvcdispatcher
[mvc-dispatcher-exception]: https://docs.phalcon.io/5/api/phalcon_mvc/#mvcdispatcherexception
[mvc-dispatcherinterface]: https://docs.phalcon.io/5/api/phalcon_mvc/#mvcdispatcherinterface
[mvc-model-binder]: https://docs.phalcon.io/5/api/phalcon_mvc/#mvcmodelbinder
[mvc-model-binder-bindableinterface]: https://docs.phalcon.io/5/api/phalcon_mvc/#mvcmodelbinderbindableinterface
[mvc-model-binderinterface]: https://docs.phalcon.io/5/api/phalcon_mvc/#mvcmodelbinderinterface
[support-collection]: https://docs.phalcon.io/5/api/phalcon_support/#supportcollection

Source: https://docs.phalcon.io/5/dispatcher/index.mdx
