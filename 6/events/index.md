---
title: "Events Manager"
version: "6"
---

> Documentation Index
> Fetch the complete documentation index at: https://docs.phalcon.io/llms.txt
> Use this file to discover all available pages before exploring further.

# Events Manager

## Overview

The purpose of this component is to intercept the execution of components in the framework by creating _hooks_. These hooks allow developers to obtain status information, manipulate data, or change the flow of execution during the process of a component. The component consists of a [Phalcon\Events\Manager][events-manager] that handles event propagation and execution of events. The manager contains various [Phalcon\Events\Event][events-event] objects, which contain information about each hook/event.

```php
<?php

use Phalcon\Events\Event;
use Phalcon\Events\Manager as EventsManager;
use Phalcon\Db\Adapter\Pdo\Mysql as DbAdapter;

$eventsManager = new EventsManager();

$eventsManager->attach(
    'db:afterQuery',
    function (Event $event, $connection) {
        echo $connection->getSQLStatement();
    }
);

$connection = new DbAdapter(
    [
        'host'     => 'localhost',
        'username' => 'root',
        'password' => 'secret',
        'dbname'   => 'invo',
    ]
);

$connection->setEventsManager($eventsManager);
$connection->query(
    'SELECT * FROM products p WHERE p.status = 1'
);
```

## Naming Convention

Phalcon events use namespaces to avoid naming collisions. Each component in Phalcon occupies a different event namespace, and you are free to create your own as you see fit. Event names are formatted as `component:event`. For example, as [Phalcon\Db][db] occupies the `db` namespace, its `afterQuery` event's full name is `db:afterQuery`.

When attaching event listeners to the events manager, you can use `component` to catch all events from that component ( e.g. `db` to catch all the [Phalcon\Db][db] events) or `component:event` to target a specific event (eg. `db:afterQuery`).

## Manager

The [Phalcon\Events\Manager][events-manager] is the main component that handles all the events in Phalcon. Different implementations in other frameworks refer to this component as _a handler_. Regardless of the name, the functionality and purpose are the same.

The component stores listeners in priority-sorted arrays keyed by event type. Each listener is registered with a priority (default `100`); when the matching event fires, the manager iterates the queue in order. Priorities are disabled by default - call [`enablePriorities(true)`](#manager) to honor them.

Listeners with the same priority run in the order in which you attached them. While priorities are disabled, this applies to all listeners.

The methods exposed by the manager are:

```php
public function addSubscriber(Subscriber $subscriber): void
```

Registers an event subscriber. The subscriber's `getSubscribedEvents()` map is parsed and each entry is attached through the regular listener pipeline. See [Subscribers](#subscribers).

```php
final public function attach(
    string $eventType, 
    mixed $handler, 
    int $priority = self::DEFAULT_PRIORITY
): void
```

Attaches a listener to the events manager. The `handler` is an object or a `callable`.

```php
public function arePrioritiesEnabled(): bool
```

Returns if priorities are enabled.

```php
public function clearSubscribers(): void
```

Removes every registered subscriber and detaches each listener they contributed. Listeners attached via `attach()` are untouched, with one exception: see [Subscribers](#subscribers).

```php
public function collectResponses(bool $collect): void
```

Tells the event manager whether to collect responses returned by every registered listener in a single `fire` call.

```php
public function detach(string $eventType, mixed $handler): void
```

Detaches the listener from the events manager. When the last listener for an event type is removed, the event-type key is dropped entirely so `hasListeners()` reports the truth.

```php
public function detachAll(string $type = null): void
```

Removes all events from the events manager. With a `$type` argument, removes only the queue for that event type.

```php
public function dispatch(
    object $event, 
    string | array | null $name = null, 
    ?object $source = null
): mixed
```

Dispatches an event object to its listeners, routed by an explicit name or by the event's class name. Returns the last listener's return value, or `null` when no queue matches. See [Object and Class-Based Events](#object-and-class-based-events).

```php
public function enablePriorities(bool $enablePriorities): void
```

Sets whether priorities are honored when dispatching (default `false`).

```php
public function fire(
    string $eventType, 
    object $source, 
    mixed $data = null, 
    bool $cancelable = true,
    mixed $stopOnFalse = null
): mixed
```

Fires an event causing the active listeners to be notified. Returns the last non-`null` listener return value (or the stopping listener's return value when `$event->stop()` is called).

The listeners of the type (`db`) run before the listeners of the full event name (`db:beforeQuery`), and each kind has its own result. If the event goes to listeners of the two kinds, `fire()` returns the result of the second kind, also when it is `null`.

The parameter `$stopOnFalse` replaces the setting of [Stop on False](#stop-on-false) for this call: `true` makes a `false` from a listener final, `false` does not, and `null` uses the setting of the manager. `ManagerInterface` does not have this parameter.

```php
public function fireAll(
    string $eventType, 
    object $source, 
    mixed $data = null, 
    bool $cancelable = true
): array
```

Fires an event and returns every listener's return value as an indexed array. Independent of `collectResponses()`. See [All Responses](#all-responses).

```php
final public function fireQueue(array $queue, EventInterface $event): mixed
```

Internal handler to call a queue of events. Kept at this signature for backward compatibility with direct callers; the framework's own `fire()` path uses a private typed dispatch helper instead.

```php
public function getListenerMap(): array
```

Returns every event type that currently has at least one listener, mapped to that type's listeners - see [Introspection](#introspection).

```php
public function getListeners(string $type): array
```

Returns all the attached listeners of a certain event type.

```php
public function getMethodExistsCacheLimit(): int
```

Returns the configured cap on the method-exists cache (`0` means unlimited) - see [Method-Exists Cache](#method-exists-cache).

```php
public function getResponses(): array
```

Returns the responses collected by the last `fire()` call when `collectResponses(true)` is in effect. A `fire()` call that finds no listener keeps the responses of the call before it.

```php
public function getSubscribers(): array
```

Returns the list of registered subscriber instances.

```php
public function halt(): void
```

Engages the manager-level kill switch - see [Kill Switch](#kill-switch).

```php
public function hasListeners(string $type): bool
```

Checks whether a certain event type has listeners.

```php
public function isCollecting(): bool
```

Returns whether the manager is currently collecting responses.

```php
public function isHalted(): bool
```

Returns whether the manager-level kill switch is engaged.

```php
public function isStopOnFalse(): bool
```

Returns whether the stop-on-`false` short-circuit is enabled - see [Stop on False](#stop-on-false).

```php
public function isStrict(): bool
```

Returns whether strict mode is enabled - see [Strict Mode](#strict-mode).

```php
public function isValidHandler(mixed $handler): bool
```

Checks whether the handler is an object or a callable.

```php
public function removeSubscriber(Subscriber $subscriber): void
```

Removes a previously registered subscriber. Idempotent.

```php
public function resume(): void
```

Clears the manager-level kill switch set by `halt()`.

```php
public function setMethodExistsCacheLimit(int $methodExistsCacheLimit): void
```

Caps the number of distinct handler classes retained in the method-exists cache. `0` (the default) keeps the unbounded behavior - see [Method-Exists Cache](#method-exists-cache).

```php
public function setStopOnFalse(bool $flag): void
```

Enables the opt-in per-event short-circuit on a `false` listener return - see [Stop on False](#stop-on-false).

```php
public function setStrict(bool $strict): void
```

Toggles strict mode - see [Strict Mode](#strict-mode).

## Usage

If you are using the [Phalcon\Di\FactoryDefault][di-factorydefaul] DI container, the [Phalcon\Events\Manager][events-manager] is already registered for you with the name `eventsManager`. This is a _global_ events manager. However, you are not restricted to use only that one. You can always create a separate manager to handle events for any component that you require.

The following example shows how you can create a query logging mechanism using the _global_ events manager:

```php
<?php

use Phalcon\Di\FactoryDefault;
use Phalcon\Events\Event;
use Phalcon\Db\Adapter\Pdo\Mysql as DbAdapter;

$container     = Di::getDefault();
$eventsManager = $container->get('eventsManager');

$eventsManager->attach(
    'db:afterQuery',
    function (Event $event, $connection) {
        echo $connection->getSQLStatement();
    }
);

$connection = new DbAdapter(
    [
        'host'     => 'localhost',
        'username' => 'root',
        'password' => 'secret',
        'dbname'   => 'invo',
    ]
);

$connection->setEventsManager($eventsManager);
$connection->query(
    'SELECT * FROM products p WHERE p.status = 1'
);
```

or if you want a separate events manager:

```php
<?php

use Phalcon\Events\Event;
use Phalcon\Events\Manager as EventsManager;
use Phalcon\Db\Adapter\Pdo\Mysql as DbAdapter;

$eventsManager = new EventsManager();
$eventsManager->attach(
    'db:afterQuery',
    function (Event $event, $connection) {
        echo $connection->getSQLStatement();
    }
);

$connection = new DbAdapter(
    [
        'host'     => 'localhost',
        'username' => 'root',
        'password' => 'secret',
        'dbname'   => 'invo',
    ]
);

$connection->setEventsManager($eventsManager);
$connection->query(
    'SELECT * FROM products p WHERE p.status = 1'
);
```

In the above example, we are using the events manager to listen to the `afterQuery` event produced by the `db` service, in this case, MySQL. We use the `attach` method to attach our event to the manager and use the `db:afterQuery` event. We add an anonymous function as the handler for this event, which accepts a [Phalcon\Events\Event][events-event] as the first parameter. This object contains contextual information regarding the event that has been fired. The database connection object as the second. Using the connection variable we print out the SQL statement. You can always pass a third parameter with arbitrary data specific to the event, or even a logger object in the anonymous function so that you can log your queries in a separate log file.

:::warning[WARNING]
You must explicitly set the Events Manager to a component using the `setEventsManager()` method in order for that component to trigger events. You can create a new Events Manager instance for each component, or you can set the same Events Manager to multiple components as the naming convention will avoid conflicts
:::

## Handlers

The events manager wires a handler to an event. A handler is a piece of code that will do something when the event fires. As seen in the above example, you can use an anonymous function as your handler:

```php
<?php

use Phalcon\Events\Event;
use Phalcon\Events\Manager as EventsManager;
use Phalcon\Db\Adapter\Pdo\Mysql as DbAdapter;

$eventsManager = new EventsManager();
$eventsManager->attach(
    'db:afterQuery',
    function (Event $event, $connection) {
        echo $connection->getSQLStatement();
    }
);

$connection = new DbAdapter(
    [
        'host'     => 'localhost',
        'username' => 'root',
        'password' => 'secret',
        'dbname'   => 'invo',
    ]
);

$connection->setEventsManager($eventsManager);
$connection->query(
    'SELECT * FROM products p WHERE p.status = 1'
);
```

You can also create a _listener_ class, which offers more flexibility. In a listener, you can listen to multiple events and even extend [Phalcon\Di\Injectable][di-injectable] which will give you fill access to the services of the Di container. The example above can be enhanced by implementing the following listener:

```php
<?php

namespace MyApp\Listeners;

use Phalcon\Logger\Logger;
use Phalcon\Config\Config;
use Phalcon\Db\Adapter\AdapterInterface;
use Phalcon\Di\Injectable;
use Phalcon\Events\Event;

/**
 * Class QueryListener
 *
 * @property Config $config
 * @property Logger $logger
 */
class QueryListener extends Injectable
{
    public function beforeQuery(Event $event, AdapterInterface $connection)
    {
        if ($this->config->path('app.logLevel') > 1) {
            $this->logger->info(
                sprintf(
                    '%s - [%s]',
                    $connection->getSQLStatement(),
                    json_encode($connection->getSQLVariables())
                )
            );
        }
    }

    public function rollbackTransaction(Event $event)
    {
        if ($this->config->path('app.logLevel') > 1) {
            $this->logger->warning($event->getType());
        }
    }
}
```

Attaching the listener to our events manager is very simple:

```php
<?php

$eventsManager->attach(
    'db',
    new QueryListener()
);
```

The resulting behavior will be that if the `app.logLevel` configuration variable is set to greater than `1` ( representing that we are in development mode), all queries will be logged along with the actual parameters that were bound to each query. Additionally, we will log every time we have a rollback in a transaction.

Another handy listener is the `404` one:

```php
<?php

namespace MyApp\Listeners\Dispatcher;

use Phalcon\Logger\Logger;
use Phalcon\Di\Injectable;
use Phalcon\Events\Event;
use Phalcon\Mvc\Dispatcher;
use MyApp\Auth\Adapters\AbstractAdapter;

/**
 * Class NotFoundListener
 *
 * @property AbstractAdapter $auth
 * @property Logger          $logger
 */
class NotFoundListener extends Injectable
{
    public function beforeException(
        Event $event, 
        Dispatcher $dispatcher, 
        \Exception $ex
    ) {
        switch ($ex->getCode()) {
            case Dispatcher::EXCEPTION_HANDLER_NOT_FOUND:
            case Dispatcher::EXCEPTION_ACTION_NOT_FOUND:
                $dispatcher->setModuleName('main');
                $params = [
                    'namespace'  => 'MyApp\Controllers',
                    'controller' => 'session',
                    'action'     => 'fourohfour',
                ];

                /**
                 * 404 not logged in
                 */
                if (true !== $this->auth->isLoggedIn()) {
                    $params['action'] = 'login';
                }

                $dispatcher->forward($params);

                return false;
            default:
                $this->logger->error($ex->getMessage());
                $this->logger->error($ex->getTraceAsString());

                return false;
        }
    }
}
``` 

and attaching it to the events manager:

```php
<?php

$eventsManager->attach(
    'dispatch:beforeException',
    new NotFoundListener(),
    200
);
```

First, we attach the listener to the `dispatcher` component and the `beforeException` event. This means that the events manager will fire only for that event calling our listener. We could have changed the hook point to `dispatcher` so that we are able in the future to add more dispatcher events in the same listener.

The `beforeException` function accepts the `$event` as the first parameter, the `$dispatcher` as the second, and the `$ex` exception thrown from the dispatcher component. Using those, we can then figure out if a handler (or controller) or an action was not found. If that is the case, we forward the user to a specific module, controller, and action. If our user is not logged in, then we send them to the login page. Alternatively, we log the exception message in our logger.

The example demonstrates clearly the power of the events manager, and how you can alter the flow of the application using listeners.

## Subscribers

Subscribers group multiple listeners for a single class behind a static `getSubscribedEvents()` method, similar to the pattern in Symfony's EventDispatcher. The events manager parses that map once at registration time and attaches each entry through the regular listener pipeline - no reflection at fire time.

Implement the [Phalcon\Contracts\Events\Subscriber][events-subscriber] contract on the class. Each entry in `getSubscribedEvents()` accepts three shapes:

- `'event:name' => 'methodName'` - plain method name
- `'event:name' => ['methodName', priority]` - method with priority
- `'event:name' => [['methodA', priorityA], ['methodB', priorityB]]` - multiple listeners for the same event

```php
<?php

namespace MyApp\Listeners;

use Phalcon\Contracts\Events\Subscriber;
use Phalcon\Events\Event;
use Phalcon\Mvc\Model;

class AuditSubscriber implements Subscriber
{
    public static function getSubscribedEvents(): array
    {
        return [
            'model:beforeSave'   => 'recordIntent',
            'model:afterSave'    => ['logSave', 150],
            'model:beforeDelete' => [
                ['markForArchive', 200],
                ['notifyAuditor', 100],
            ],
        ];
    }

    public function recordIntent(Event $event, Model $model): void
    {
        // ...
    }

    public function logSave(Event $event, Model $model): void
    {
        // ...
    }

    public function markForArchive(Event $event, Model $model): void
    {
        // ...
    }

    public function notifyAuditor(Event $event, Model $model): void
    {
        // ...
    }
}
```

Register and manage subscribers through the dedicated API:

```php
<?php

use MyApp\Listeners\AuditSubscriber;
use Phalcon\Events\Manager as EventsManager;

$eventsManager = new EventsManager();
$subscriber    = new AuditSubscriber();

$eventsManager->addSubscriber($subscriber);

// Inspect what is registered.
$registered = $eventsManager->getSubscribers();

// Remove a specific subscriber, or remove every one in a single call.
$eventsManager->removeSubscriber($subscriber);
$eventsManager->clearSubscribers();
```

`addSubscriber()` reads `getSubscribedEvents()` once and caches the resulting map per class name, so registering several instances of the same subscriber class does not re-invoke the static method. `removeSubscriber()` is idempotent - removing an instance that was never added (or already removed) is a no-op. `clearSubscribers()` detaches every listener contributed by every registered subscriber; listeners attached via `attach()` are untouched. There is one exception: if you also attached the same method of the subscriber object with `attach()`, for the same event, `clearSubscribers()` and `removeSubscriber()` detach it too.

:::info[NOTE]
If you add the same instance again, its listeners are attached again, and each listener runs two times. `getSubscribers()` shows the instance only one time, and `removeSubscriber()` detaches all its listeners. Registering two distinct instances of the same subscriber class is allowed and attaches the listeners twice.
:::

## Introspection

`getListeners()` and `hasListeners()` both require an event type, so they can only confirm what you already suspect. `getListenerMap()` supplies the missing half: every type that currently has at least one listener, mapped to that type's listeners.

```php
<?php

use MyApp\Listeners\AuditSubscriber;
use MyApp\Listeners\QueryLogger;
use Phalcon\Events\Manager as EventsManager;

$eventsManager = new EventsManager();

$eventsManager->attach('db:beforeQuery', new QueryLogger());
$eventsManager->addSubscriber(new AuditSubscriber());

foreach ($eventsManager->getListenerMap() as $type => $listeners) {
    echo $type . ': ' . count($listeners) . PHP_EOL;
}
```

The map covers both registration routes. `addSubscriber()` attaches through the same pipeline as `attach()`, so subscriber-contributed types appear alongside directly attached ones. `getSubscribers()` alone cannot tell you this, because it reports subscriber instances and never sees a listener attached with `attach()`.

Each value holds exactly what `getListeners()` returns for that type, in the same order, so walking the map does not need a second call per type.

Only live types are reported. When the last listener for a type is detached the key is dropped, so a type that once had listeners and no longer does is absent rather than present with an empty list.

:::info[NOTE]
`getListenerMap()` is declared on `Phalcon\Contracts\Events\Enumerable`, a capability contract separate from `Phalcon\Contracts\Events\Manager`. `Phalcon\Events\Manager` implements both. Detect support with `instanceof` and type against `Enumerable` rather than against the concrete class. Keeping the method off the `Manager` contract leaves every third-party implementation of it valid.
:::

## Object and Class-Based Events

In addition to the string-based `fire()` API, the manager can dispatch an event **object** and route it to listeners by the object's class name or by an explicit name. This follows the dispatch model used by Symfony's EventDispatcher and PSR-14, but is built on Phalcon's own contracts - the extension does not require the `psr/event-dispatcher` package.

```php
public function dispatch(
    object $event, 
    string | array | null $name = null, 
    ?object $source = null
): mixed
```

The queue is resolved in this order:

- When `$name` is a string, the queue registered under that exact name is used.
- When `$name` is a `[class, method]` array, the parts are joined with `:` to form the name; the method portion is used when calling plain-object listeners.
- When `$name` is `null`, the queue registered under the event object's own class name (`$event::class`) is used.

`dispatch()` returns the last listener's return value, or `null` when no queue matches. String-based `fire()` is unaffected and continues to work alongside it.

### Dispatching by Class Name

Attach a listener under an event class name, then dispatch an instance of that class. The listener receives the event object as its only argument.

```php
<?php

use Phalcon\Events\Manager as EventsManager;

final class UserRegistered
{
    public function __construct(
        public readonly int $userId
    ) {
    }
}

$eventsManager = new EventsManager();

$eventsManager->attach(
    UserRegistered::class,
    function (UserRegistered $event) {
        echo 'Welcome user ' . $event->userId;
    }
);

$eventsManager->dispatch(new UserRegistered(42));
```

### Dispatching by Name

Pass an explicit name to route the event object to a named queue. The array form is joined with `:`, so the last two calls below are equivalent.

```php
<?php

use Phalcon\Events\Manager as EventsManager;

final class CacheCleared
{
}

$eventsManager = new EventsManager();

$eventsManager->attach(
    'cache:cleared',
    function (CacheCleared $event) {
        // ...
    }
);

$eventsManager->dispatch(new CacheCleared(), 'cache:cleared');
$eventsManager->dispatch(new CacheCleared(), ['cache', 'cleared']);
```

### Listener Kinds

For an object dispatch, a listener registered under the matched queue is handled as follows:

- A closure or callable - including an invokable object or a `[object, method]` pair - receives the event object as its only argument.
- A plain object, one that is not itself callable, is dispatched to the method named by the dispatch name. When the name carries no method, or the object has no such method, the listener is skipped.

```php
<?php

use Phalcon\Events\Manager as EventsManager;

final class OrderPlaced
{
}

class OrderListener
{
    public function onPlaced(OrderPlaced $event): void
    {
        // Called because the dispatch name "order:onPlaced" carries the
        // "onPlaced" method and OrderListener defines it.
    }
}

$eventsManager = new EventsManager();
$eventsManager->attach('order:onPlaced', new OrderListener());

$eventsManager->dispatch(new OrderPlaced(), ['order', 'onPlaced']);
```

### Stopping Propagation

When the dispatched event implements [Phalcon\Contracts\Events\Stoppable][contracts-stoppable], the manager checks `isPropagationStopped()` after each listener and stops the queue once it returns `true`. This is the object-event counterpart of calling `$event->stop()` on a [Phalcon\Events\Event][events-event].

```php
<?php

use Phalcon\Contracts\Events\Stoppable;
use Phalcon\Events\Manager as EventsManager;

final class PaymentEvent implements Stoppable
{
    private bool $stopped = false;

    public function isPropagationStopped(): bool
    {
        return $this->stopped;
    }

    public function stop(): void
    {
        $this->stopped = true;
    }
}

$eventsManager = new EventsManager();

$eventsManager->attach(
    PaymentEvent::class,
    function (PaymentEvent $event) {
        $event->stop();
    }
);

$eventsManager->attach(
    PaymentEvent::class,
    function (PaymentEvent $event) {
        // Not reached - propagation was stopped by the first listener.
    }
);

$eventsManager->dispatch(new PaymentEvent());
```

:::info[NOTE]
Object dispatch and string `fire()` share the same listener store, so a queue attached under a name can be reached by either entry point. Response collection via [`collectResponses()`](#responses) applies to both.
:::

## Events: Trigger

You can create components in your application that trigger events to an events manager. Listeners attached to those events will be invoked when the events are fired. In order to create a component that triggers events, we need to implement the [Phalcon\Events\EventsAwareInterface][events-eventsawareinterface].

### Custom Component

Let's consider the following example:

```php
<?php

namespace MyApp\Components;

use Phalcon\Di\Injectable;
use Phalcon\Events\EventsAwareInterface;
use Phalcon\Events\ManagerInterface;

/**
 * @property ManagerInterface $eventsManager
 * @property Logger           $logger
 */
class NotificationsAware extends Injectable implements EventsAwareInterface
{
    protected $eventsManager;
    
    public function getEventsManager(): ?ManagerInterface
    {
        return $this->eventsManager;
    }

    public function setEventsManager(ManagerInterface $eventsManager): void
    {
        $this->eventsManager = $eventsManager;
    }


    public function process()
    {
        $this->eventsManager->fire('notifications:beforeSend', $this);

        $this->logger->info('Processing...');

        $this->eventsManager->fire('notifications:afterSend', $this);
    }
}
```

The above component implements the [Phalcon\Events\EventsAwareInterface][events-eventsawareinterface] and as a result, it uses the `getEventsManager` and `setEventsManager`. The last method is what does the work. In this example we want to send some notifications to users and want to fire an event before and after the notification is sent.

We chose to name the component `notification` and the events are called `beforeSend` and `afterSend`. In the `process` method, you can add any code you need in between the calls to fire the relevant events. Additionally, you can inject more data in this component that would help with your implementation and processing of the notifications.

### Custom Listener

Now we need to create a listener for this component:

```php
<?php

namespace MyApp\Listeners;

use MyApp\Components\NotificationsAware;
use Phalcon\Events\Event;
use Phalcon\Logger\Logger;

/**
 * @property Logger $logger
 */
class NotificationsListener
{
    /**
     * @var Logger
     */
    private $logger;

    public function __construct(Logger $logger)
    {
        $this->logger = $logger;
    }

    public function afterSend(
        Event $event, 
        NotificationsAware $component
    ) {
        $this->logger->info('After Notification');
    }

    public function beforeSend(
        Event $event, 
        NotificationsAware $component
    ) {
        $this->logger->info('Before Notification');
    }
}
```

Putting it all together

```php
<?php

use MyApp\Components\NotificationsAware;
use MyApp\Listeners\NotificationsListener;
use Phalcon\Events\Manager as EventsManager;

// The container has a `logger` service
$logger        = $container->get('logger');
$eventsManager = new EventsManager();
$component     = new NotificationsAware();

$component->setEventsManager($eventsManager);

$eventsManager->attach(
    'notifications',
    new NotificationsListener($logger)
);

$component->process();
```

When `process` is executed, the two methods in the listener will be executed. Your log will then have the following entries:

```txt
[2019-12-25 01:02:03][info] Before Notification
[2019-12-25 01:02:03][info] Processing...
[2019-12-25 01:02:03][info] After Notification
```

### Custom Data

Additional data may also be passed when triggering an event using the third parameter of `fire()`:

```php
<?php

$data = [
    'name'     => 'Darth Vader',
    'password' => '12345',
];

$eventsManager->fire('notifications:afterSend', $this, $data);
```

In a listener the third parameter also receives data:

```php
<?php

use Phalcon\Events\Event;

$data = [
    'name'     => 'Darth Vader',
    'password' => '12345',
];

$eventsManager->attach(
    'notifications',
    function (Event $event, $component, $data) {
        print_r($data);
    }
);

$eventsManager->attach(
    'notifications',
    function (Event $event, $component) {
        print_r($event->getData());
    }
);
```

## Propagation

An events manager can have multiple listeners attached to it. Once an event fires, all listeners that can be notified for the particular event will be notified. This is the default behavior but can be altered if need be by stopping the propagation early:

```php
<?php

use Phalcon\Events\Event;

$eventsManager->attach(
    'db',
    function (Event $event, $connection) {
        if ('2019-01-01' < date('Y-m-d')) {
            $event->stop();
        }
    }
);
```

In the above simple example, we stop all events if today is later than `2019-01-01`.

When a listener of the type (`db`) calls `stop()`, the listeners of the full event name (`db:beforeQuery`) do not run.

## Cancellation

By default, all events are cancelable. However, you might want to set a particular event to not be cancelable, allowing the particular event to fire on all available listeners that implement it.

```php
<?php

use Phalcon\Events\Event;

$eventsManager->attach(
    'db',
    function (Event $event, $connection) {
        if ($event->isCancelable()) {
            $event->stop();
        }
    }
);
```

In the above example, if the event is cancelable, we will stop propagation. You can set a particular event to **not** be cancelable by utilizing the fourth parameter of `fire()`:

```php
<?php

$eventsManager->fire('notifications:afterSend', $this, $data, false);
```

The `afterSend` event will no longer be cancelable and will execute on all listeners that implement it.

:::warning[WARNING]
You can stop the execution by returning `false` in your event (but not always). For instance, if you attach an event to `dispatch:beforeDispatchLoop` and your listener returns `false` the dispatch process will be halted. This is true if you only have **one listener** listening to the `dispatch:beforeDispatchLoop` event which returns `false`. If two listeners are attached to the event and the second one that executes returns `true` then the process will continue. If you wish to stop any subsequent events from firing, you will have to issue a `stop()` in your listener on the Event object - or enable [Stop on False](#stop-on-false) so the manager treats a `false` return as a hard cancel.
:::

## Stop on False

`setStopOnFalse(true)` enables an opt-in per-event short-circuit. When the flag is on and the fire's `cancelable` argument is also `true`, a listener returning literal `false` halts the dispatch loop for that event and pins the `fire()` return value as `false`. Later listeners attached to the same event do not run, and a subsequent listener returning `true` cannot revive the chain.

```php
<?php

use Phalcon\Events\Manager as EventsManager;

$eventsManager = new EventsManager();
$eventsManager->setStopOnFalse(true);

$eventsManager->attach(
    'orders:beforePay',
    function ($event, $order) {
        return $order->isValid();
    }
);

$eventsManager->attach(
    'orders:beforePay',
    function ($event, $order) {
        // Skipped entirely if the first listener returned false.
        return $order->reserveStock();
    }
);

$result = $eventsManager->fire('orders:beforePay', $order);
// $result === false when the first listener returns false
```

Default is off. `isStopOnFalse()` reports the current state. The flag is independent of [`halt()`](#kill-switch) and `$event->stop()` - it only governs how the dispatch loop reacts to a literal `false` listener return.

For these events, a `false` from a listener is always final, also when the flag is off: `acl:beforeCheckAccess`, `dispatch:beforeDispatch`, `dispatch:beforeExecuteRoute`, `micro:beforeHandleRoute` and `micro:beforeExecuteRoute`.

## Kill Switch

`halt()` engages a manager-level kill switch that survives across `fire()` calls. Once halted, every subsequent `fire()`, `fireAll()`, and `fireQueue()` call returns immediately (`null` or `[]`) without dispatching, until `resume()` clears the flag. Use this when no listener must run for the rest of a request, for example after a fatal configuration error.

:::danger[WARNING]
`halt()` does not stop an action. After `halt()`, the listeners that check the access do not run, and the action runs. To refuse a request, return `false` or throw an exception in a listener of `dispatch:beforeExecuteRoute`.
:::

```php
<?php

use Phalcon\Events\Event;
use Phalcon\Events\Manager as EventsManager;

$eventsManager = new EventsManager();

$eventsManager->attach(
    'metrics:sendFailed',
    function (Event $event, $metrics) use ($eventsManager) {
        // The metrics server does not answer. Send no more events.
        $eventsManager->halt();
    }
);

// After the listener calls halt(), no other event fires.
$eventsManager->fire('metrics:sendFailed', $metrics);

$eventsManager->isHalted();                     // true
$eventsManager->fire('metrics:send', $metrics); // returns null, no dispatch

// Lift the kill switch when normal operation should resume.
$eventsManager->resume();
```

`halt()` is distinct from `$event->stop()`. `stop()` only halts the current dispatch chain on the Event instance; `halt()` survives across `fire()` boundaries on the manager itself.

## Priorities

When attaching listeners you can set a specific priority. Setting up priorities when attaching listeners to your events manager defines the order in which they are called:

```php
<?php

use Phalcon\Events\Manager as EventsManager;

$eventsManager = new EventsManager();

$eventsManager->enablePriorities(true);

$eventsManager->attach(
    'db', 
    new QueryListener(), 
    150
);
$eventsManager->attach(
    'db', 
    new QueryListener(), 
    100
);
$eventsManager->attach(
    'db', 
    new QueryListener(), 
    50
); 
```

:::info[NOTE]
In order for the priorities to work `enablePriorities()` has to be called with `true` to enable them. Priorities are disabled by default
:::

:::warning[WARNING]
A high priority number means that the listener will be processed before those with lower priorities
:::

## Responses

The events manager can also collect any responses returned by each event and return them back using the `getResponses()` method. The method returns an array with the responses:

```php
<?php

use Phalcon\Events\Manager as EventsManager;

$eventsManager = new EventsManager();

$eventsManager->collectResponses(true);

$eventsManager->attach(
    'custom:custom',
    function () {
        return 'first response';
    }
);

$eventsManager->attach(
    'custom:custom',
    function () {
        return 'second response';
    }
);

$eventsManager->fire('custom:custom', $eventsManager, null);

print_r($eventsManager->getResponses());
```

The above example produces:

```bash
[
    0 => 'first response',
    1 => 'second response',
]
```

:::info[NOTE]
In order for responses to be collected, `collectResponses()` has to be called with `true` to enable collection.
:::

### All Responses

`fireAll()` returns every listener's return value as an indexed array in a single call - without enabling `collectResponses()` and without depending on `getResponses()`:

```php
<?php

use Phalcon\Events\Manager as EventsManager;

$eventsManager = new EventsManager();

$eventsManager->attach(
    'reports:collect',
    function () {
        return 'metrics';
    }
);

$eventsManager->attach(
    'reports:collect',
    function () {
        return 'audit';
    }
);

$results = $eventsManager->fireAll('reports:collect', $context);
// $results === ['metrics', 'audit']
```

`fireAll()` stashes the caller's `$this->responses` state on entry and restores it on exit, so a `fireAll()` call from inside a `collect`-mode `fire()` does not pollute the outer accumulator. Nested `fire()` calls also stash and restore their outer accumulator on a per-call basis, eliminating cross-fire response clobbering.

## Strict Mode

Strict mode throws `Phalcon\Events\Exception` when an event is fired with no matching listeners. Useful in development for catching typos in event names that would otherwise dispatch silently.

```php
<?php

use Phalcon\Events\Exception;
use Phalcon\Events\Manager as EventsManager;

$eventsManager = new EventsManager();
$eventsManager->setStrict(true);

try {
    $eventsManager->fire('typo:eventName', $source);
} catch (Exception $ex) {
    echo $ex->getMessage();
    // "No listeners attached for event typo:eventName"
}
```

`setStrict(true)` toggles the flag; `isStrict()` reports the current state. Default is `false`, so existing application code is unaffected. Strict mode applies to both `fire()` and `fireAll()`.

## Method-Exists Cache

The manager memoizes `method_exists()` results for the object-method dispatch path - a plain-object listener whose method name matches the event. The cache is keyed by handler class so a class that never gains methods at runtime stops paying the lookup cost from the second `fire()` onward. The cache covers only the OBJECT_METHOD dispatch path (listener type `2`); closures, `[$obj, 'method']` callables, and generic callables are unaffected.

In long-running processes that load many distinct listener classes over time the cache grows alongside the class set. Call `setMethodExistsCacheLimit()` to drop the cache when adding a new class would exceed the cap; the lookup re-warms on subsequent fires.

```php
<?php

use Phalcon\Events\Manager as EventsManager;

$eventsManager = new EventsManager();
$eventsManager->setMethodExistsCacheLimit(256);
```

The default value `0` preserves the original unbounded behavior. `getMethodExistsCacheLimit()` returns the current cap.

## Controllers

Controllers act as listeners already registered in the events manager. As a result, you only need to create a method with the same name as a registered event, and it will be fired.

For instance, if we want to send a user to the `/login` page if they are not logged in, we can add the following code in our master controller:

```php
<?php

namespace MyApp\Controller;

use Phalcon\Logger\Logger;
use Phalcon\Mvc\Dispatcher;
use Phalcon\Http\Response;
use Phalcon\Mvc\Controller;
use MyApp\Auth\Adapters\AbstractAdapter;

/**
 * Class BaseController
 *
 * @property AbstractAdapter $auth
 * @property Logger          $logger
 * @property Response        $response
 */
class BaseController extends Controller
{
    public function beforeExecuteRoute(Dispatcher $dispatcher)
    {
        /**
         * Send them to the login page if no identity exists
         */
        if (true !== $this->auth->isLoggedIn()) {
            $this->response->redirect(
                '/login',
                true
            );

            return false;
        }

        return true;
    }
}
``` 

Execute the code before the router, so we can determine if the user is logged in or not. If not, forward them to the login page.

## Models

Similar to Controllers, Models also act as listeners already registered in the events manager. As a result, you only need to create a method with the same name as a registered event, and it will be fired.

In the following example, we are using the `beforeCreate` event, to automatically calculate an invoice number:

```php
<?php

namespace MyApp\Models;

use Phalcon\Mvc\Model;

use function str_pad;

/**
 * Class Invoices
 *
 * @property string $inv_created_at
 * @property int    $inv_cst_id
 * @property int    $inv_id
 * @property string $inv_number
 * @property string $inv_title
 * @property float  $inv_total
 */
class Invoices extends Model
{
    /**
     * @var int
     */
    public $inv_cst_id;

    /**
     * @var string
     */
    public $inv_created_at;

    /**
     * @var int
     */
    public $inv_id;

    /**
     * @var string
     */
    public $inv_number;

    /**
     * @var string
     */
    public $inv_title;

    /**
     * @var float
     */
    public $inv_total;

    public function beforeCreate()
    {
        $date     = date('YmdHis');
        $customer = substr(
            str_pad(
                $this->inv_cst_id, 6, '0', STR_PAD_LEFT
            ),
            -6
        );

        $this->inv_number = 'INV-' . $customer . '-' . $date;
    }
}
``` 

## Contracts

The canonical contracts for the Events component live under the `Phalcon\Contracts\Events\` namespace:

| Contract                                                      | Replaces                              |
|---------------------------------------------------------------|---------------------------------------|
| [Phalcon\Contracts\Events\Event][contracts-event]             | `Phalcon\Events\EventInterface`       |
| [Phalcon\Contracts\Events\EventsAware][contracts-eventsaware] | `Phalcon\Events\EventsAwareInterface` |
| [Phalcon\Contracts\Events\Manager][contracts-manager]         | `Phalcon\Events\ManagerInterface`     |
| [Phalcon\Contracts\Events\Stoppable][contracts-stoppable]     | _new - PSR-14-shaped mirror_          |
| [Phalcon\Contracts\Events\Subscriber][events-subscriber]      | _new - Symfony-style subscribers_     |

The legacy `Phalcon\Events\*Interface` types are kept as thin extensions of their canonical counterparts and are marked `@deprecated`. Existing typehints continue to work, and also the classes that implement `EventInterface` or `EventsAwareInterface`. An events manager that you write must implement `ManagerInterface`: see [Custom Manager](#custom-manager). Use the contracts in the type hints of new code.

### Stoppable Events

[Phalcon\Contracts\Events\Stoppable][contracts-stoppable] mirrors PSR-14's `StoppableEventInterface` with a single `isPropagationStopped(): bool` method. [Phalcon\Events\Event][events-event] implements it and routes the call through the same internal `stopped` flag as `isStopped()`, so calling `$event->stop()` flips both accessors and a PSR-14-aware library reading `isPropagationStopped()` sees the same state.

:::info[NOTE]
For a custom event type, implement [Phalcon\Contracts\Events\Event][contracts-event] - and [Phalcon\Contracts\Events\Stoppable][contracts-stoppable] when the event must control propagation - rather than extending the concrete [Phalcon\Events\Event][events-event].
:::

## Custom Manager

The [Phalcon\Events\ManagerInterface][events-managerinterface] interface must be implemented to create your own events manager replacing the one provided by Phalcon. It extends the [Phalcon\Contracts\Events\Manager][contracts-manager] contract. Do not implement only the contract: `setEventsManager()` throws a `TypeError` for such a class.

```php
<?php

namespace MyApp\Events;

use Phalcon\Contracts\Events\Subscriber;
use Phalcon\Events\ManagerInterface;

class EventsManager implements ManagerInterface
{
    public function addSubscriber(Subscriber $subscriber): void
    {
        // ...
    }

    public function arePrioritiesEnabled(): bool
    {
        // ...
    }

    public function attach(
        string $eventType,
        mixed $handler,
        int $priority = self::DEFAULT_PRIORITY
    ): void {
        // ...
    }

    public function clearSubscribers(): void
    {
        // ...
    }

    public function collectResponses(bool $collect): void
    {
        // ...
    }

    public function detach(string $eventType, mixed $handler): void
    {
        // ...
    }

    public function detachAll(?string $type = null): void
    {
        // ...
    }

    public function enablePriorities(bool $enablePriorities): void
    {
        // ...
    }

    public function fire(
        string $eventType,
        object $source,
        mixed $data = null,
        bool $cancelable = true
    ): mixed {
        // ...
    }

    public function getListeners(string $type): array
    {
        // ...
    }

    public function getResponses(): array
    {
        // ...
    }

    public function getSubscribers(): array
    {
        // ...
    }

    public function hasListeners(string $type): bool
    {
        // ...
    }

    public function isCollecting(): bool
    {
        // ...
    }

    public function isValidHandler(mixed $handler): bool
    {
        // ...
    }

    public function removeSubscriber(Subscriber $subscriber): void
    {
        // ...
    }
}
```

### Extending the Built-in Manager

Instead of implementing the contract from scratch, you can extend [Phalcon\Events\Manager][events-manager] directly. `fire()` is not `final`, so a subclass can hook the dispatch lifecycle. Two protected extension seams are provided so common cases do not require reimplementing `fire()` itself:

- `beforeFire(string $eventType, object $source, mixed $data = null, bool $cancelable = true): bool` runs before the event is dispatched. Returning `false` aborts the fire and `fire()` returns `null`. It runs before the no-listener short-circuit, so it observes every `fire()` call, including those with no attached listeners. The base implementation returns `true`.
- `afterFire(mixed $status, string $eventType, object $source, mixed $data = null, bool $cancelable = true): mixed` runs after the event has been dispatched. It receives the computed dispatch result as `$status` and returns the value `fire()` hands back to its caller. The base implementation returns `$status` unchanged.

Within `fire()` the seams sit around the dispatch in this order:

1. the manager-level [`halt()`](#kill-switch) kill switch returns before `beforeFire()`,
2. `beforeFire()`,
3. the no-listener short-circuit,
4. listener dispatch,
5. `afterFire()`.

Because `afterFire()` sits after steps 1 and 3, a halted manager or a `fire()` with no attached listeners returns without calling it. `beforeFire()` sits before step 3, so it runs on every `fire()` regardless of attached listeners.

```php
<?php

namespace MyApp\Events;

use MyApp\Queue\QueueClient;
use Phalcon\Events\Manager as EventsManager;
use Psr\Log\LoggerInterface;

class QueueAwareManager extends EventsManager
{
    public function __construct(
        private LoggerInterface $logger,
        private QueueClient $queue
    ) {
    }

    /**
     * Push deferred events onto an external queue and skip local dispatch.
     */
    protected function beforeFire(
        string $eventType,
        object $source,
        mixed $data = null,
        bool $cancelable = true
    ): bool {
        if (str_starts_with($eventType, 'queue:')) {
            $this->queue->push($eventType, $data);

            return false;
        }

        return true;
    }

    /**
     * Record the dispatch result, then return it unchanged.
     */
    protected function afterFire(
        mixed $status,
        string $eventType,
        object $source,
        mixed $data = null,
        bool $cancelable = true
    ): mixed {
        $this->logger->info('Fired ' . $eventType);

        return $status;
    }
}
```

A `fire()` whose event type starts with `queue:` is pushed onto the external queue and never reaches the local listener queues, so `fire()` returns `null`. Every other event dispatches normally, and `afterFire()` records the result before it is returned.

:::info[NOTE]
The events manager can be subclassed. To add a custom event type, implement [Phalcon\Contracts\Events\Event][contracts-event] rather than extending the concrete class.
:::

## List of Events

The events available in Phalcon are:

| Component                   | Event                                | Parameters                                              |
|-----------------------------|--------------------------------------|---------------------------------------------------------|
| [ACL][acl]                  | `acl:afterCheckAccess`               | Acl                                                     |
| [ACL][acl]                  | `acl:beforeCheckAccess`              | Acl                                                     |
| [Application][application]  | `application:afterHandleRequest`     | Application, Controller                                 |
| [Application][application]  | `application:afterStartModule`       | Application, Module                                     |
| [Application][application]  | `application:beforeHandleRequest`    | Application, Dispatcher                                 |
| [Application][application]  | `application:beforeSendResponse`     | Application, Response                                   |
| [Application][application]  | `application:beforeStartModule`      | Application, Module                                     |
| [Application][application]  | `application:boot`                   | Application                                             |
| [Application][application]  | `application:viewRender`             | Application, View                                       |
| [Auth][auth]                | `auth:afterLogin`                    | Auth                                                    |
| [Auth][auth]                | `auth:afterLogout`                   | Auth, User                                              |
| [Auth][auth]                | `auth:beforeLogin`                   | Auth                                                    |
| [Auth][auth]                | `auth:beforeLogout`                  | Auth, User                                              |
| [Cache][cache]              | `cache:afterSet`                     | Cache                                                   |
| [Cache][cache]              | `cache:afterGet`                     | Cache                                                   |
| [Cache][cache]              | `cache:afterHas`                     | Cache                                                   |
| [Cache][cache]              | `cache:afterIncrement`               | Cache                                                   |
| [Cache][cache]              | `cache:afterDecrement`               | Cache                                                   |
| [Cache][cache]              | `cache:afterDelete`                  | Cache                                                   |
| [Cache][cache]              | `cache:beforeSet`                    | Cache                                                   |
| [Cache][cache]              | `cache:beforeGet`                    | Cache                                                   |
| [Cache][cache]              | `cache:beforeHas`                    | Cache                                                   |
| [Cache][cache]              | `cache:beforeIncrement`              | Cache                                                   |
| [Cache][cache]              | `cache:beforeDecrement`              | Cache                                                   |
| [Cache][cache]              | `cache:beforeDelete`                 | Cache                                                   |
| [Cache][cache]              | `cache:afterGetMultiple`             | Cache                                                   |
| [Cache][cache]              | `cache:afterSetMultiple`             | Cache                                                   |
| [Cache][cache]              | `cache:afterDeleteMultiple`          | Cache                                                   |
| [Cache][cache]              | `cache:beforeGetMultiple`            | Cache                                                   |
| [Cache][cache]              | `cache:beforeSetMultiple`            | Cache                                                   |
| [Cache][cache]              | `cache:beforeDeleteMultiple`         | Cache                                                   |
| [CLI][application-cli]      | `dispatch:beforeException`           | Console, Exception                                      |
| [Console][application-cli]  | `console:afterHandleTask`            | Console, Task                                           |
| [Console][application-cli]  | `console:afterStartModule`           | Console, Module                                         |
| [Console][application-cli]  | `console:beforeHandleTask`           | Console, Dispatcher                                     |
| [Console][application-cli]  | `console:beforeStartModule`          | Console, Module                                         |
| [Console][application-cli]  | `console:boot`                       | Console                                                 |
| [DataMapper][datamapper]    | `dm:afterBeginTransaction`           | Connection                                              |
| [DataMapper][datamapper]    | `dm:afterCommit`                     | Connection                                              |
| [DataMapper][datamapper]    | `dm:afterConnect`                    | Connection                                              |
| [DataMapper][datamapper]    | `dm:afterDisconnect`                 | Connection                                              |
| [DataMapper][datamapper]    | `dm:afterExec`                       | Connection, Statement, Affected Rows                    |
| [DataMapper][datamapper]    | `dm:afterPerform`                    | Connection, Statement, Values                           |
| [DataMapper][datamapper]    | `dm:afterQuery`                      | Connection, Statement, Arguments                        |
| [DataMapper][datamapper]    | `dm:afterRollBack`                   | Connection                                              |
| [DataMapper][datamapper]    | `dm:beforeBeginTransaction`          | Connection                                              |
| [DataMapper][datamapper]    | `dm:beforeCommit`                    | Connection                                              |
| [DataMapper][datamapper]    | `dm:beforeConnect`                   | Connection                                              |
| [DataMapper][datamapper]    | `dm:beforeDisconnect`                | Connection                                              |
| [DataMapper][datamapper]    | `dm:beforeExec`                      | Connection, Statement                                   |
| [DataMapper][datamapper]    | `dm:beforePerform`                   | Connection, Statement, Values                           |
| [DataMapper][datamapper]    | `dm:beforeQuery`                     | Connection, Statement, Arguments                        |
| [DataMapper][datamapper]    | `dm:beforeRollBack`                  | Connection                                              |
| [DataMapper][datamapper]    | `dm:connectionLost`                  | Connection                                              |
| [Db][db-layer]              | `db:afterQuery`                      | Db                                                      |
| [Db][db-layer]              | `db:beforeQuery`                     | Db                                                      |
| [Db][db-layer]              | `db:connectionLost`                  | Db                                                      |
| [Db][db-layer]              | `db:beginTransaction`                | Db                                                      |
| [Db][db-layer]              | `db:createSavepoint`                 | Db, Savepoint Name                                      |
| [Db][db-layer]              | `db:commitTransaction`               | Db                                                      |
| [Db][db-layer]              | `db:releaseSavepoint`                | Db, Savepoint Name                                      |
| [Db][db-layer]              | `db:rollbackTransaction`             | Db                                                      |
| [Db][db-layer]              | `db:rollbackSavepoint`               | Db, Savepoint Name                                      |
| [Dispatcher][dispatcher]    | `dispatch:afterBinding`              | Dispatcher                                              |
| [Dispatcher][dispatcher]    | `dispatch:afterCallAction`           | Dispatcher, Collection                                  |
| [Dispatcher][dispatcher]    | `dispatch:afterDispatch`             | Dispatcher                                              |
| [Dispatcher][dispatcher]    | `dispatch:afterDispatchLoop`         | Dispatcher                                              |
| [Dispatcher][dispatcher]    | `dispatch:afterExecuteRoute`         | Dispatcher                                              |
| [Dispatcher][dispatcher]    | `dispatch:afterInitialize`           | Dispatcher                                              |
| [Dispatcher][dispatcher]    | `dispatch:beforeDispatch`            | Dispatcher                                              |
| [Dispatcher][dispatcher]    | `dispatch:beforeCallAction`          | Dispatcher, Collection                                  |
| [Dispatcher][dispatcher]    | `dispatch:beforeDispatchLoop`        | Dispatcher                                              |
| [Dispatcher][dispatcher]    | `dispatch:beforeException`           | Dispatcher, Exception                                   |
| [Dispatcher][dispatcher]    | `dispatch:beforeExecuteRoute`        | Dispatcher                                              |
| [Dispatcher][dispatcher]    | `dispatch:beforeForward`             | Dispatcher, array  (MVC Dispatcher)                     |
| [Dispatcher][dispatcher]    | `dispatch:beforeNotFoundAction`      | Dispatcher                                              |
| [Loader][autoload]          | `loader:afterCheckClass`             | Loader, Class Name                                      |
| [Loader][autoload]          | `loader:beforeCheckClass`            | Loader, Class Name                                      |
| [Loader][autoload]          | `loader:beforeCheckPath`             | Loader, File Path                                       |
| [Loader][autoload]          | `loader:pathFound`                   | Loader, File Path                                       |
| [Micro][application-micro]  | `micro:afterBinding`                 | Micro                                                   |
| [Micro][application-micro]  | `micro:afterHandleRoute`             | Micro, return value mixed                               |
| [Micro][application-micro]  | `micro:afterExecuteRoute`            | Micro                                                   |
| [Micro][application-micro]  | `micro:beforeException`              | Micro, Exception                                        |
| [Micro][application-micro]  | `micro:beforeExecuteRoute`           | Micro                                                   |
| [Micro][application-micro]  | `micro:beforeHandleRoute`            | Micro                                                   |
| [Micro][application-micro]  | `micro:beforeNotFound`               | Micro                                                   |
| [Model][db-models]          | `model:afterCreate`                  | Model                                                   |
| [Model][db-models]          | `model:afterDelete`                  | Model                                                   |
| [Model][db-models]          | `model:afterFetch`                   | Model                                                   |
| [Model][db-models]          | `model:afterSave`                    | Model                                                   |
| [Model][db-models]          | `model:afterUpdate`                  | Model                                                   |
| [Model][db-models]          | `model:afterValidation`              | Model                                                   |
| [Model][db-models]          | `model:afterValidationOnCreate`      | Model                                                   |
| [Model][db-models]          | `model:afterValidationOnUpdate`      | Model                                                   |
| [Model][db-models]          | `model:beforeDelete`                 | Model                                                   |
| [Model][db-models]          | `model:beforeCreate`                 | Model                                                   |
| [Model][db-models]          | `model:beforeSave`                   | Model                                                   |
| [Model][db-models]          | `model:beforeUpdate`                 | Model                                                   |
| [Model][db-models]          | `model:beforeValidation`             | Model                                                   |
| [Model][db-models]          | `model:beforeValidationOnCreate`     | Model                                                   |
| [Model][db-models]          | `model:beforeValidationOnUpdate`     | Model                                                   |
| [Model][db-models]          | `model:notDeleted`                   | Model                                                   |
| [Model][db-models]          | `model:notSaved`                     | Model                                                   |
| [Model][db-models]          | `model:onValidationFails`            | Model                                                   |
| [Model][db-models]          | `model:prepareSave`                  | Model                                                   |
| [Model][db-models]          | `model:validation`                   | Model                                                   |
| [Models Manager][db-models] | `modelsManager:afterInitialize`      | Manager, Model                                          |
| [Request][request]          | `request:afterAuthorizationResolve`  | Request, ['server' => Server array]                     |
| [Request][request]          | `request:beforeAuthorizationResolve` | Request, ['headers' => [Headers], 'server' => [Server]] |
| [Response][response]        | `response:afterSendHeaders`          | Response                                                |
| [Response][response]        | `response:beforeSendHeaders`         | Response                                                |
| [Router][routing]           | `router:afterCheckRoutes`            | Router                                                  |
| [Router][routing]           | `router:beforeCheckRoutes`           | Router                                                  |
| [Router][routing]           | `router:beforeCheckRoute`            | Router, Route                                           |
| [Router][routing]           | `router:beforeMount`                 | Router, Group                                           |
| [Router][routing]           | `router:matchedRoute`                | Router, Route                                           |
| [Router][routing]           | `router:notMatchedRoute`             | Router, Route                                           |
| [Storage][storage]          | `storage:afterSet`                   | Storage                                                 |
| [Storage][storage]          | `storage:afterGet`                   | Storage                                                 |
| [Storage][storage]          | `storage:afterHas`                   | Storage                                                 |
| [Storage][storage]          | `storage:afterIncrement`             | Storage                                                 |
| [Storage][storage]          | `storage:afterDecrement`             | Storage                                                 |
| [Storage][storage]          | `storage:afterDelete`                | Storage                                                 |
| [Storage][storage]          | `storage:beforeSet`                  | Storage                                                 |
| [Storage][storage]          | `storage:beforeGet`                  | Storage                                                 |
| [Storage][storage]          | `storage:beforeHas`                  | Storage                                                 |
| [Storage][storage]          | `storage:beforeIncrement`            | Storage                                                 |
| [Storage][storage]          | `storage:beforeDecrement`            | Storage                                                 |
| [Storage][storage]          | `storage:beforeDelete`               | Storage                                                 |
| [Storage][storage]          | `storage:afterDeleteMultiple`        | Storage                                                 |
| [Storage][storage]          | `storage:beforeDeleteMultiple`       | Storage                                                 |
| [View][views]               | `view:afterCompile`                  | Volt                                                    |
| [View][views]               | `view:afterRender`                   | View                                                    |
| [View][views]               | `view:afterRenderView`               | View                                                    |
| [View][views]               | `view:beforeCompile`                 | Volt                                                    |
| [View][views]               | `view:beforeRender`                  | View                                                    |
| [View][views]               | `view:beforeRenderView`              | View, View Engine Path                                  |
| [View][views]               | `view:notFoundView`                  | View, View Engine Path                                  |
| [Volt][volt]                | `compileFilter`                      | Volt, [name, arguments, function arguments]             |
| [Volt][volt]                | `compileFunction`                    | Volt, [name, arguments, function arguments]             |
| [Volt][volt]                | `compileStatement`                   | Volt, [statement]                                       |
| [Volt][volt]                | `resolveExpression`                  | Volt, [expression]                                      |

## Exceptions

Any exceptions thrown in the Events component will be of type [Phalcon\Events\Exception][events-exception]. You can use this exception to selectively catch exceptions thrown only from this component.

```php
<?php

use Phalcon\Events\Manager as EventsManager;
use Phalcon\Events\Exception;

try {
    $eventsManager = new EventsManager();
    $eventsManager->attach('custom:custom', true);
} catch (Exception $ex) {
    echo $ex->getMessage();
}
```

### Granular Exceptions

The component raises granular subclasses of `Phalcon\Events\Exception` so callers can catch a specific failure mode. Existing `catch (Phalcon\Events\Exception $e)` blocks continue to work unchanged.

| Class                                                      | Parent                     | Thrown when                                                                    |
|------------------------------------------------------------|----------------------------|--------------------------------------------------------------------------------|
| `Phalcon\Events\Exceptions\EventNotCancelable`             | `Phalcon\Events\Exception` | `stop()` is called on an event that was registered as non-cancellable.         |
| `Phalcon\Events\Exceptions\InvalidEventHandler`            | `Phalcon\Events\Exception` | A handler registered against an event is not callable or an object.            |
| `Phalcon\Events\Exceptions\InvalidEventSource`             | `Phalcon\Events\Exception` | The event's source argument is not a valid origin.                             |
| `Phalcon\Events\Exceptions\InvalidEventType`               | `Phalcon\Events\Exception` | An event name does not follow the `type:event` convention.                     |
| `Phalcon\Events\Exceptions\InvalidSubscriberConfiguration` | `Phalcon\Events\Exception` | An object subscribed via `attach()` does not implement the expected interface. |
| `Phalcon\Events\Exceptions\NoListenersForEvent`            | `Phalcon\Events\Exception` | Strict mode is enabled and an event is fired that has no registered listeners. |

[acl]: https://docs.phalcon.io/6/acl/
[application]: https://docs.phalcon.io/6/application/
[application-cli]: https://docs.phalcon.io/6/application-cli/
[application-micro]: https://docs.phalcon.io/6/application-micro/
[auth]: https://docs.phalcon.io/6/auth/
[autoload]: https://docs.phalcon.io/6/autoload/
[cache]: https://docs.phalcon.io/6/cache/
[contracts-event]: https://docs.phalcon.io/6/api/phalcon_contracts/#contractseventsevent
[contracts-eventsaware]: https://docs.phalcon.io/6/api/phalcon_contracts/#contractseventseventsaware
[contracts-manager]: https://docs.phalcon.io/6/api/phalcon_contracts/#contractseventsmanager
[contracts-stoppable]: https://docs.phalcon.io/6/api/phalcon_contracts/#contractseventsstoppable
[datamapper]: https://docs.phalcon.io/6/datamapper/
[db]: https://docs.phalcon.io/6/api/phalcon_db/
[db-layer]: https://docs.phalcon.io/6/db-layer/
[db-models]: https://docs.phalcon.io/6/db-models/
[di-factorydefaul]: https://docs.phalcon.io/6/api/phalcon_di/#difactorydefault
[di-injectable]: https://docs.phalcon.io/6/api/phalcon_di/#diinjectable
[dispatcher]: https://docs.phalcon.io/6/dispatcher/
[events-event]: https://docs.phalcon.io/6/api/phalcon_events/#eventsevent
[events-eventinterface]: https://docs.phalcon.io/6/api/phalcon_events/#eventseventinterface
[events-eventsawareinterface]: https://docs.phalcon.io/6/api/phalcon_events/#eventseventsawareinterface
[events-exception]: https://docs.phalcon.io/6/api/phalcon_events/#eventsexception
[events-manager]: https://docs.phalcon.io/6/api/phalcon_events/#eventsmanager
[events-managerinterface]: https://docs.phalcon.io/6/api/phalcon_events/#eventsmanagerinterface
[events-subscriber]: https://docs.phalcon.io/6/api/phalcon_contracts/#contractseventssubscriber
[mvc-controller]: https://docs.phalcon.io/6/api/phalcon_mvc/#mvccontroller
[mvc-model]: https://docs.phalcon.io/6/api/phalcon_mvc/#mvcmodel
[request]: https://docs.phalcon.io/6/request/
[response]: https://docs.phalcon.io/6/response/
[routing]: https://docs.phalcon.io/6/routing/
[storage]: https://docs.phalcon.io/6/storage/
[views]: https://docs.phalcon.io/6/views/
[volt]: https://docs.phalcon.io/6/volt/

Source: https://docs.phalcon.io/6/events/index.mdx
