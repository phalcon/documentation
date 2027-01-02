---
title: "Long-running Workers"
description: "How to serve more than one request in one PHP process, and which objects must be new for each request."
version: "5"
---

> Documentation Index
> Fetch the complete documentation index at: https://docs.phalcon.io/llms.txt
> Use this file to discover all available pages before exploring further.

# Long-running Workers

## Overview

With PHP-FPM, each request starts with empty memory. In a worker, one PHP process serves many requests, one after the other. Examples are the worker mode of FrankenPHP, RoadRunner and Swoole. An object that the process keeps also keeps its data, so **the next visitor can get the data of the last one**.

There are two rules:

- Keep only the objects that have no data of a visitor, for example the database connection and the configuration.
- Make everything else new for each request.

The examples on this page are for a process that serves one request at a time. The session of PHP, `$_SESSION` and the default container belong to the full process, so do not use them for requests that run at the same time in one process, for example in the coroutines of Swoole.

## With Phalcon\Di\Di

Make a new container for each request. The view, the response, the router, the dispatcher and the security component are then also new. Put the objects that the process keeps into each new container.

```php
<?php

use Phalcon\Db\Adapter\Pdo\Mysql;
use Phalcon\Di\Di;
use Phalcon\Di\FactoryDefault;
use Phalcon\Mvc\Micro;
use Phalcon\Session\Adapter\Stream;
use Phalcon\Session\Manager;

// One time for the process
$connection = new Mysql(
    [
        'host'     => 'localhost',
        'username' => 'app',
        'password' => getenv('DB_PASSWORD'),
        'dbname'   => 'app',
    ]
);

$handler = static function () use ($connection): void {
    $session = new Manager();
    $session->setAdapter(new Stream(['savePath' => '/var/lib/app/sessions']));

    // New for each request
    Di::reset();

    $container = new FactoryDefault();
    $container->setShared('db', $connection);
    $container->setShared(
        'session',
        function () use ($session): Manager {
            $session->start();

            return $session;
        }
    );

    $application = new Micro($container);
    $application->get(
        '/visits',
        function () {
            $visits = $this->session->get('visits', 0) + 1;
            $this->session->set('visits', $visits);

            return $this->response->setJsonContent(['visits' => $visits]);
        }
    );

    try {
        $application->handle($_SERVER['REQUEST_URI']);
    } finally {
        $session->reset();
    }
};

while (frankenphp_handle_request($handler)) {
    // The next request
}
```

:::warning[WARNING]
Call `Phalcon\Di\Di::reset()` before you make the new container. The first container of the process is the default container, and a later container does not replace it. An object that you make with `new`, for example a model, gets its services from the default container. Without `reset()`, it gets the services of the first request.
:::

`Phalcon\Mvc\Application` works the same: make it in the handler, with the new container.

## With Phalcon\Container\Container

The container can stay for the full process. Each service has a [lifetime](https://docs.phalcon.io/5/container/#service-lifetimes):

- Give `SINGLETON` to the services that the process keeps.
- All other services are `SCOPED`. Remove them at the end of each request with `unsetInstances()`.

```php
<?php

use MyApp\Connection;
use Phalcon\Container\Container;
use Phalcon\Container\Definition\ServiceLifetime;

// One time for the process
$container = new Container();
$container
    ->set(Connection::class, Connection::class)
    ->setLifetime(ServiceLifetime::SINGLETON);

$handler = static function () use ($container): void {
    try {
        // Handle the request with the services of $container
    } finally {
        $container->unsetInstances(ServiceLifetime::SCOPED);
    }
};
```

(Changed in 5.26) The container gives the parameters of a constructor for each new object. Before 5.26, it kept the objects that it found for the first one. An object that was made after `unsetInstances()` then had the dependencies of the first request. In these versions, make a new container for each request.

A `SINGLETON` service must not have a `SCOPED` service in its constructor: it keeps the object of the first request.

## The session

The session belongs to the PHP process, not to the session manager. Also with a new manager, PHP keeps the id of the last session.

(5.26+) Call `reset()` at the end of each request, also if the request gives an exception. It writes and closes the session. The next `start()` uses the id of the cookie of the next request, or a new id.

Before 5.26, there is no `reset()`. Close the session at the end of each request, and give PHP the id of the next request before `start()`:

```php
<?php

// At the end of each request
session_write_close();

// At the start of each request
$id = $_COOKIE[$session->getName()] ?? '';

if (1 !== preg_match('/^[a-zA-Z0-9,-]+$/D', $id)) {
    $id = '';
}

session_id($id);
$session->start();
```

## What an object keeps

Make these objects new for each request:

| Object | Data that stays |
|--------|-----------------|
| `Phalcon\Assets\Manager` | The assets of the pages before |
| `Phalcon\Auth\Manager` and its guards | The user |
| `Phalcon\Encryption\Security` | The CSRF token. `checkToken()` then accepts the token of a different visitor |
| `Phalcon\Flash\Direct` | The messages, with `setImplicitFlush(false)` |
| `Phalcon\Http\Request` | The body of the request and the data of a `PUT` or a `PATCH` |
| `Phalcon\Http\Response` | The headers, the cookies and the content |
| `Phalcon\Mvc\Dispatcher` | The controller, the action, the parameters and the returned value |
| `Phalcon\Mvc\Model\Manager` | The related records that models keep with `reusable` |
| `Phalcon\Mvc\View`, `Phalcon\Mvc\View\Simple` | The variables, the selected view and the content |

These values are static, so a new container does not remove them:

| Value | At the end of each request |
|-------|----------------------------|
| `Phalcon\Support\Settings` | Call `Settings::reset()` if the request changes a setting |
| `Phalcon\Tag` | Call `Tag::resetInput()`. It removes the title and the default values of the fields |

A connection that stays needs two checks for each request:

- Roll back a transaction that is open at the end of a request.
- Call `ensureConnection()` at the start, because the server closes an idle connection. See [the database layer](https://docs.phalcon.io/5/db-layer/).

Source: https://docs.phalcon.io/5/workers/index.mdx
