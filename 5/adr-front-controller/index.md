---
title: "ADR - Front Controller"
version: "5"
---

> Documentation Index
> Fetch the complete documentation index at: https://docs.phalcon.io/llms.txt
> Use this file to discover all available pages before exploring further.

# ADR - Front Controller

(5.18+)

## Overview

The front controller is the entry point of an ADR application. A single call to its `run()` method boots the container, wires the services, handles the incoming request, emits the response, and returns a process exit code.

Phalcon's front controller follows the [front-interop][front-interop] contract, `Phalcon\Contracts\Front\FrontController`:

```php
public function run(): int;   // 0 = success, 1 to 254 = failure
```

The contract is deliberately generic: it describes an entry point into the outermost presentation layer in any context (HTTP, CLI, and so on), so it is not tied to ADR and could be implemented by other stacks as well.

## HttpFront

`Phalcon\ADR\Front\HttpFront` is the ready-to-use HTTP front controller, a concrete subclass of `Phalcon\ADR\Front\AbstractHttpFront`. Its `run()` performs the whole request lifecycle:

1. build the container
2. load the environment and register providers
3. resolve the request from the container and build the application
4. handle the request and emit the response
5. return `0`, or hand any `Throwable` to a boot-error handler and return `1`

Bootstrapping an application is a single line, typically in `public/index.php`:

```php
exit((new MyApp\AppFront(dirname(__DIR__)))->run());
```

Note that `run()` returns the exit status rather than calling `exit()` itself, leaving termination to the caller. This is what makes the same front controller usable from a worker loop or a test harness.

(Changed in 5.20) If you call `run()` again on the same object, the request has only the attributes of the new route. Before 5.20 (5.18 and 5.19), and in 5.20.0 to 5.20.2, the request also kept the attributes of the route before.

## Booting without running

`boot()` performs steps 1 and 2 of that lifecycle - build the container, load the environment, register the providers - and returns the container:

```php
public function boot(): Container;
```

Use it when you need the wired container before, or instead of, handling a request: a bootstrap file that hands the container to a test harness, a console script, or a task runner.

```php
<?php

// bootstrap.php
return (new MyApp\AppFront(dirname(__DIR__)))->boot();
```

The container is built once and cached, so `run()` calls `boot()` internally and the two share the same instance. Calling `boot()` yourself and then `run()` does not repeat the work.

`boot()` does not resolve the request, build the application, or emit a response - that is the rest of `run()`. It also does not catch exceptions: a failure while booting propagates to the caller, where `run()` would have routed it to `handleBootError()`.

## The application

The front does not resolve the application from the container. It builds one through the `getApplication()` template method, which returns a `Phalcon\Contracts\ADR\Application`. The default wraps the container the front has already wired:

```php
protected function getApplication(Container $container): ApplicationInterface
{
    return new Application($container);
}
```

`Phalcon\ADR\Application` is the composition root. Given a container it resolves the router, dispatcher, events manager, and error responder from it, then handles the request. Constructed with no argument - `new Application()` - it builds its own container with the ADR [provider][provider] already registered, which is how you run an ADR application without a front controller.

The application exposes a fluent surface for configuration and service registration:

| Method | Purpose |
| ------ | ------- |
| `setBaseNamespace()` | set the namespace the router derives action classes from |
| `secureWith()` | attach a guard (middleware) to every action under a namespace prefix |
| `bind()`, `define()`, `factory()`, `set()`, `extend()` | register services - see the [container and provider][provider] page |
| `getContainer()` | return the underlying container |

## Customizing boot

`AbstractHttpFront` exposes template methods you override to shape the boot process. A typical application supplies its own subclass:

```php
<?php

namespace MyApp;

use MyApp\Infrastructure\DbOrderRepository;
use MyApp\Order\OrderRepositoryInterface;
use MyApp\Security\AuthGuard;
use Phalcon\ADR\Application;
use Phalcon\ADR\Front\AbstractHttpFront;
use Phalcon\Container\Container;
use Phalcon\Contracts\ADR\Application as ApplicationInterface;

final class AppFront extends AbstractHttpFront
{
    protected function loadEnvironment(Container $container): void
    {
        // load configuration, .env, and so on
    }

    protected function registerProviders(Container $container): void
    {
        parent::registerProviders($container);   // registers the ADR seams

        $container->bind(OrderRepositoryInterface::class, DbOrderRepository::class);
    }

    protected function getApplication(Container $container): ApplicationInterface
    {
        return (new Application($container))
            ->setBaseNamespace('MyApp\\Action')
            ->secureWith(AuthGuard::class, '\\Admin');
    }
}
```

| Method | Purpose |
| ------ | ------- |
| `buildContainer()` | create the DI container (defaults to a new `Phalcon\Container\Container`) |
| `loadEnvironment()` | load configuration before services are registered |
| `registerProviders()` | register services; the default registers the ADR [provider][provider] |
| `getApplication()` | build the application handed the request; override to configure it or to wire a different implementation |
| `handleBootError()` | turn a boot-time `Throwable` into an exit code (defaults to logging and a plain `500`) |

`handleBootError()` covers failures during boot only. Once the application is running, an exception from the pipeline is turned into a response by the [error responder][error-responder], not here.

[front-interop]: https://github.com/front-interop/interface
[provider]: https://docs.phalcon.io/5/adr-container/
[error-responder]: https://docs.phalcon.io/5/adr-error-responder/

Source: https://docs.phalcon.io/5/adr-front-controller/index.mdx
