---
title: "Authentication and Authorization"
version: "5"
---

> Documentation Index
> Fetch the complete documentation index at: https://docs.phalcon.io/llms.txt
> Use this file to discover all available pages before exploring further.

# Authentication and Authorization

(5.14+)

## Overview

`Phalcon\Auth` provides authentication (who the user is) and authorization (what the user may do) behind a single facade, `Phalcon\Auth\Manager`.

The layer is composed of four building blocks:

- **Guards** answer "is there an authenticated user, and who is it?". Two ship in the box: `session` (cookie/session backed, with remember-me and HTTP Basic) and `token` (bearer/API token).
- **Adapters** are user providers - they load user records from a backing store. Three ship in the box: `memory`, `model` (Phalcon ORM), and `stream` (JSON file).
- **Access gates** answer "is this action allowed?". Three ship in the box: `auth` (requires a logged-in user), `guest` (requires no logged-in user), and `acl` (checks the authenticated user's role against a `Phalcon\Acl` adapter).
- **`AuthUser`** is the authenticated user value object returned by guards.

Guards resolve the framework services they need (request, cookies, session manager) from a container, so they wire against the real application singletons. The container can be the modern `Phalcon\Container\Container` or the classic `Phalcon\Di\Di`.

---

## Bootstrapping with ManagerFactory

`Phalcon\Auth\ManagerFactory` builds a fully wired `Manager` from a configuration tree. It needs a password hasher (`Phalcon\Encryption\Security`) and a container that provides the framework services the guards consume - either a `Phalcon\Container\Container` or a `Phalcon\Di\DiInterface`. The built-in `Phalcon\Container\Provider\Web` registers those services on a `Phalcon\Container\Container`.

```php
<?php

use Phalcon\Auth\Access\Auth;
use Phalcon\Auth\Access\Guest;
use Phalcon\Auth\ManagerFactory;
use Phalcon\Container\ContainerFactory;
use Phalcon\Container\Provider\Web;
use Phalcon\Encryption\Security;

$container = (new ContainerFactory())
    ->addProvider(new Web())
    ->newContainer();

/**
 * Alternative 
 *
$container = new Phalcon\Di\FactoryDefault();
*/

$factory = new ManagerFactory(new Security(), $container);

$manager = $factory->load([
    'guards' => [
        'web' => [
            'type'    => 'session',
            'default' => true,
            'adapter' => [
                'name'    => 'model',
                'options' => ['model' => Users::class],
            ],
        ],
        'api' => [
            'type'    => 'token',
            'adapter' => [
                'name'    => 'model',
                'options' => ['model' => Users::class],
            ],
            'options' => [
                'inputKey'   => 'api_token',
                'storageKey' => 'api_token',
            ],
        ],
    ],
    'access' => [
        'auth'  => Auth::class,
        'guest' => Guest::class,
    ],
]);
```

`load()` accepts an array or a `Phalcon\Config\ConfigInterface`. Each guard entry declares its `type` (`session` or `token`), an `adapter` (`name` plus adapter `options`), and optional guard `options`. Exactly one guard should be marked `default`. (Changed in 5.15) A guard entry missing its `type`, its `adapter`, or the adapter `name` - or providing them with the wrong type - throws `Phalcon\Auth\Exception` with a message naming the offending guard and key (for the adapter `name`, the message does not name the guard). Before 5.15, the message did not name the guard, and a missing `adapter` gave a `TypeError`.

---

## The Container

Every entry point that takes a container - `ManagerFactory::__construct()`, the guards' `fromOptions()` factories, and the adapter, guard, and access locators - accepts either of two container types:

- `Phalcon\Container\Container`, the modern service container (it implements `Phalcon\Contracts\Container\Service\Collection`).
- `Phalcon\Di\DiInterface`, the classic dependency-injection container (for example `Phalcon\Di\FactoryDefault`).

The intent is Container-first: pass a `Phalcon\Container\Container`. The classic `Phalcon\Di\Di` is supported with provisions - its service definitions must be pre-registered, since it does not autowire. Passing any other type throws a `\TypeError`.

Each guard resolves the framework services it needs as shared services from the container. For each service the guard tries three names in order and uses the first the container provides:

1. an explicit override in the guard `options` under the `services` key;
2. the service interface ID (its fully-qualified interface name);
3. the conventional short name.

| Service | Interface ID                             | Short name | Required by              |
|---------|------------------------------------------|------------|--------------------------|
| Request | `Phalcon\Http\RequestInterface`          | `request`  | session and token guards |
| Cookies | `Phalcon\Http\Response\CookiesInterface` | `cookies`  | session guard            |
| Session | `Phalcon\Session\ManagerInterface`       | `session`  | session guard            |

This candidate order lets both container styles work without extra aliases. `Phalcon\Container\Provider\Web` binds the interface IDs on a `Phalcon\Container\Container`. A classic `Phalcon\Di\FactoryDefault` registers `request` and `cookies` under their short names, which the guards find directly; it ships no session manager, so a session guard needs one bound under `session` (or the interface ID).

When none of the candidate names resolves, the guard throws `Phalcon\Container\Exceptions\Exception`. Resolution failures raised by the classic `Phalcon\Di\Di` are re-issued as `Phalcon\Container\Exceptions` so a caller catches a single exception family regardless of the container in use.

```php
<?php

use Phalcon\Auth\ManagerFactory;
use Phalcon\Di\FactoryDefault;
use Phalcon\Encryption\Security;
use Phalcon\Session\Adapter\Stream;
use Phalcon\Session\Manager as SessionManager;

$di = new FactoryDefault();

// request and cookies already exist on FactoryDefault under their short
// names, so the guards resolve them directly. Only the session manager has
// to be added.
$di->setShared('session', function () {
    $session = new SessionManager();
    $session->setAdapter(new Stream(['savePath' => '/var/app/cache/session']));

    return $session;
});

$factory = new ManagerFactory(new Security(), $di);
```

A token-only setup needs only the request service, which `FactoryDefault` already provides.

To resolve a service from a custom container key, set the `services` override in the guard `options`:

```php
<?php

$config = [
    'guards' => [
        'web' => [
            'type'    => 'session',
            'default' => true,
            'adapter' => [
                'name'    => 'model',
                'options' => ['model' => Users::class],
            ],
            'options' => [
                'services' => [
                    'request' => 'my_request_service',
                    'cookies' => 'my_cookies_service',
                    'session' => 'my_session_service',
                ],
            ],
        ],
    ],
];
```

---

## The Manager

The `Manager` is the entry point for both authentication and authorization. Authentication calls delegate to the active guard; authorization calls drive the active access gate.

```php
<?php

// Authenticate against the default guard
if ($manager->attempt(['email' => 'jane@example.com', 'password' => 's3cret'])) {
    $user = $manager->user();
    echo $user->getAuthIdentifier();
}

$manager->check();   // bool - is someone authenticated on the default guard
$manager->id();      // int|string|null - the authenticated identifier

// Reach a specific guard by name
$manager->guard('api')->validate(['api_token' => $token]);

$manager->logout();
```

| Method                                                     | Returns                    | Purpose                                                            |
|------------------------------------------------------------|----------------------------|--------------------------------------------------------------------|
| `guard(?string $name = null)`                              | `Guard`                    | The named guard, or the default guard when `$name` is `null`       |
| `attempt(array $credentials = [], bool $remember = false)` | `bool`                     | Authenticate against the default guard (requires a stateful guard) |
| `validate(array $credentials = [])`                        | `bool`                     | Verify credentials without logging in                              |
| `check()`                                                  | `bool`                     | Whether a user is authenticated                                    |
| `user()`                                                   | `AuthUser` or `null`       | The authenticated user                                             |
| `id()`                                                     | `int`, `string`, or `null` | The authenticated identifier                                       |
| `logout()`                                                 | `void`                     | Log out of the default guard (requires a stateful guard)           |
| `access(string $name)`                                     | `self`                     | Activate an access gate for the current request                    |
| `only(string ...$actions)`                                 | `self`                     | Allow only the listed actions; deny all others                     |
| `except(string ...$actions)`                               | `self`                     | Apply the active gate to every action except those listed          |

`attempt()` and `logout()` throw `Phalcon\Auth\Exception` when the default guard is not stateful. The `token` guard is stateless; use `validate()` with it.

---

## Guards

:::warning\[WARNING]
A guard keeps the user that it finds for the life of the guard object. With PHP-FPM, each request builds a new manager with new guards. In a long-running worker (for example Swoole, RoadRunner or the FrankenPHP worker mode), build the manager for each request. If you keep one manager for many requests, a guard gives the user of an earlier request. (Changed in 5.20) The token guard also clears its user when you call `setRequest()` with the new request. Before 5.20, the token guard kept the user of the request before.
:::

### Session Guard

`Phalcon\Auth\Guard\Session` keeps the authenticated identifier in the session manager and supports remember-me cookies and HTTP Basic. It implements `GuardStateful` and `BasicAuth`.

```php
<?php

$session = $manager->guard('web');

// Verify credentials, start a session, set a remember-me cookie
$session->attempt(
    ['email' => 'jane@example.com', 'password' => 's3cret'],
    true
);

// Log a known user in by identifier
$session->loginById(42);

// One-off authentication that does not persist a session
$session->once(['email' => 'jane@example.com', 'password' => 's3cret']);

// HTTP Basic authentication against the 'email' field
$session->basic('email');

$session->logout();
```

(Changed in 5.20) The guard makes a new session id when a user logs in, when the remember-me cookie logs the user in, and when a user logs out. Before 5.20, the session id stayed the same. In these versions, call `regenerateId()` of the session manager after a login, after a logout, and when `viaRemember()` of the guard returns `true` after a call of `check()` or `user()`.

Remember-me requires an adapter that implements `Phalcon\Contracts\Auth\Adapter\RememberAdapter` (the `model` adapter does). Passing `true` to `attempt()`/`login()` with an adapter that does not implement it throws `Phalcon\Auth\Exceptions\DoesNotImplement`.

The session key and remember-cookie name are configurable through the guard `options`:

| Option | Default | Purpose |
| - | - | - |
| `name` | `auth` | Session key holding the authenticated identifier |
| `rememberName` | `remember` | Remember-me cookie name |
| `rememberSecure` (5.20+) | `true` | `Secure` flag of the remember-me cookie. Set to `false` only for a deployment that serves plain HTTP on purpose; it does not depend on the scheme the backend sees. Before 5.20, the cookie had no `Secure` flag and no `HttpOnly` flag |
| `rememberTtl` (5.15+) | `31536000` | Remember-me cookie lifetime in seconds (365 days). Before 5.15, the lifetime was always 360 days |
| `suffix` | none | Derives `auth_<suffix>` / `remember_<suffix>` names for multi-guard apps |

### Token Guard

`Phalcon\Auth\Guard\Token` authenticates API requests by a token. It reads the token from the request input key, or from an `Authorization: Bearer <token>` header. It is stateless - it has no `login()`/`logout()`.

:::warning[WARNING]
The token guard reads the token from the query string and request body (the configured `inputKey`) before it reads the `Authorization` header. Never place an API token in a URL: it leaks through server logs, browser history, and the `Referer` header. Send the token in the `Authorization: Bearer <token>` header.
:::

```php
<?php

$api = $manager->guard('api');

// Resolves the user from the request token (input key or Bearer header)
$user = $api->user();

// Verify a token explicitly
$api->validate(['api_token' => 'the-token-value']);
```

| Option | Purpose |
|---|---|
| `inputKey` | Request field that carries the token (for example `api_token`) |
| `storageKey` | Column/field the adapter matches the token against |

Both options are required and must be non-empty; an empty value throws `Phalcon\Auth\Exceptions\ConfigRequiresNonEmptyValue`.

---

## User Providers (Adapters)

Adapters load user rows and verify passwords. All three share password verification via `Phalcon\Encryption\Security::checkHash()` against the user's stored hash.

### Model Adapter

`Phalcon\Auth\Adapter\Model` loads users through the Phalcon ORM. The model class must implement `Phalcon\Contracts\Auth\AuthUser`; for remember-me it must also implement `Phalcon\Contracts\Auth\AuthRemember`.

```php
'adapter' => [
    'name'    => 'model',
    'options' => [
        'model'    => Users::class,
        'idColumn' => 'id',        // optional, defaults to 'id'
    ],
],
```

The `memory` and `stream` adapters accept the same optional `model` key. (Changed in 5.15) In the three adapters, a configured `model` that does not implement `Phalcon\Contracts\Auth\AuthUser` throws `Phalcon\Auth\Exceptions\DoesNotImplement` when a user is hydrated. Before 5.15, there was no check when a user was hydrated. With the session guard, `attempt()` or `validate()` gave a `TypeError`. The token guard accepted the object.

:::warning[SECURITY]
The remember-me token is matched by your model's `getRememberToken()` implementation, which the framework calls with the token from the cookie. Store a hash of the token, not the plaintext value, and look it up in constant time, for example with an indexed exact-match query or `hash_equals()` when comparing in PHP. A plaintext token column turns a database or backup leak into account takeover.
:::

### Memory Adapter

`Phalcon\Auth\Adapter\Memory` serves an in-memory list of user rows. It is useful for tests and small read-only user sets.

```php
'adapter' => [
    'name'    => 'memory',
    'options' => [
        'users' => [
            ['id' => 1, 'email' => 'jane@example.com', 'password' => '<hashed>'],
            ['id' => 2, 'email' => 'john@example.com', 'password' => '<hashed>'],
        ],
    ],
],
```

### Stream Adapter

`Phalcon\Auth\Adapter\Stream` reads users from a JSON file containing an array of user records.

```php
'adapter' => [
    'name'    => 'stream',
    'options' => [
        'file' => '/var/app/config/users.json',
    ],
],
```

```json
[
    {"id": 1, "email": "jane@example.com", "password": "<hashed>"},
    {"id": 2, "email": "john@example.com", "password": "<hashed>"}
]
```

The `stream` adapter throws `Phalcon\Auth\Exceptions\FileDoesNotExist`, `FileCannotRead`, `FileNotValidJson`, or `FileDoesNotContainJson` when the file is missing, unreadable, or not a JSON array.

---

## The Authenticated User

When a `model` adapter is not configured, array-backed adapters (`memory`, `stream`) return a `Phalcon\Auth\AuthUser` value object. Its data must contain a scalar `id` key (`int` or `string`); otherwise the constructor throws `Phalcon\Auth\Exceptions\DataMustContainIdKey`.

```php
<?php

$user = $manager->user();

$user->getAuthIdentifier();  // int|string - the 'id'
$user->getAuthPassword();    // string - the stored hash, or '' when absent
$user->toArray();            // the underlying user row
```

A `model` adapter returns your model instance directly, which implements the same `Phalcon\Contracts\Auth\AuthUser` contract.

---

## Authorization (Access Gates)

An access gate decides whether the current action is allowed. A gate receives the active guard and a context describing the current dispatch (`handler`, `module`, and `params`); the enforcement listener builds that context. The two binary gates read only guard state and ignore the context:

- `Phalcon\Auth\Access\Auth` allows the action when a user is authenticated.
- `Phalcon\Auth\Access\Guest` allows the action when no user is authenticated.

The `Phalcon\Auth\Access\Acl` gate uses the context to authorize against a `Phalcon\Acl` adapter; it is documented below.

Activate a gate on the manager and scope it to specific actions with `only()` or `except()`:

```php
<?php

// Allow only 'dashboard' and 'profile' (when authenticated); deny all other actions
$manager->access('auth')->only('dashboard', 'profile');

// Gate every action except 'logout', which always passes
$manager->access('auth')->except('logout');
```

### ACL Access Gate

`Phalcon\Auth\Access\Acl` authorizes an action against a [`Phalcon\Acl`][acl] adapter, using the authenticated user's role. It brings role-based, per-handler authorization into the Auth layer.

- The ACL **component** is the request handler - the controller name (MVC), task name (CLI), or component name (Micro). When the dispatch carries a module, it is prefixed: `module` + separator + handler.
- The ACL **access** is the action name.
- The **role** comes from the authenticated user. A user that implements `Phalcon\Acl\RoleAwareInterface` supplies it through `getRoleName()`. When no user is authenticated, the gate uses the guest role (`guest` by default).

Dispatch or route parameters are passed through to the ACL adapter, so function-based ACL rules receive them.

The gate takes the ACL adapter and an options array. Activate it with `setAccess()`:

```php
<?php

use Phalcon\Acl\Adapter\Memory as AclMemory;
use Phalcon\Acl\Enum;
use Phalcon\Auth\Access\Acl;

$acl = new AclMemory();
$acl->setDefaultAction(Enum::DENY);

$acl->addRole('admins');
$acl->addRole('guests');

$acl->addComponent('invoices', ['index', 'edit', 'delete']);

$acl->allow('admins', 'invoices', ['index', 'edit', 'delete']);
$acl->allow('guests', 'invoices', 'index');

$manager->setAccess(new Acl($acl));
```

The authenticated user model supplies the role through `Phalcon\Acl\RoleAwareInterface`:

```php
<?php

use Phalcon\Acl\RoleAwareInterface;
use Phalcon\Contracts\Auth\AuthUser;
use Phalcon\Mvc\Model;

class Users extends Model implements AuthUser, RoleAwareInterface
{
    public function getAuthIdentifier(): int | string
    {
        return $this->id;
    }

    public function getAuthPassword(): string
    {
        return $this->password;
    }

    public function getRoleName(): string
    {
        return $this->role;
    }
}
```

The gate reads two options:

| Option            | Default | Purpose                                                        |
|-------------------|---------|----------------------------------------------------------------|
| `guestRole`       | `guest` | ACL role used when no user is authenticated                    |
| `moduleSeparator` | `:`     | Joins module and handler into the component (`module:handler`) |

```php
<?php

use Phalcon\Auth\Access\Acl;

$manager->setAccess(
    new Acl($acl, ['guestRole' => 'anonymous', 'moduleSeparator' => '-'])
);
```

A user that is authenticated but does not implement `Phalcon\Acl\RoleAwareInterface` throws `Phalcon\Auth\Exception`.

`except()` works as it does on the binary gates: the listed actions bypass the gate and are always allowed. `only()` differs: with the binary `auth`/`guest` gates an action not listed is denied, whereas with this gate an action not listed is allowed without an ACL check.

:::warning[WARNING]
Do not use `only()` with this gate. The gate compares the names exactly, but the dispatcher runs `editAction()` for `edit` and for `Edit`. With `only('edit')`, the action `Edit` is thus allowed without an ACL check. Set the default action of the ACL to `Enum::DENY`, as in the example above, and name the public actions with `except()`.
:::

### Enforcing Gates

Gates are enforced per dispatch by a listener. `Phalcon\Auth\Mvc\AuthDispatcherListener` guards MVC dispatch, `Phalcon\Auth\Cli\AuthDispatcherListener` guards CLI tasks, and `Phalcon\Auth\Micro\AuthMicroListener` guards [`Phalcon\Mvc\Micro`][micro] applications.

Call the listener from a function, and do not attach the object itself. The events manager calls the method `beforeExecuteRoute()` with three arguments, but the method of these three classes accepts only two. Thus each request stops with an `ArgumentCountError`. Attach the function to the dispatcher events manager:

```php
<?php

use Phalcon\Auth\Mvc\AuthDispatcherListener;
use Phalcon\Events\Event;
use Phalcon\Events\Manager as EventsManager;
use Phalcon\Mvc\Dispatcher;

$listener      = new AuthDispatcherListener($manager);
$eventsManager = new EventsManager();

$eventsManager->attach(
    'dispatch:beforeExecuteRoute',
    function (Event $event, Dispatcher $dispatcher) use ($listener) {
        return $listener->beforeExecuteRoute($event, $dispatcher);
    }
);

$dispatcher->setEventsManager($eventsManager);
```

For a CLI application, use the same function with `Phalcon\Auth\Cli\AuthDispatcherListener` and `Phalcon\Cli\Dispatcher`.

Enforcement is opt-in and fail-open: the listener is a no-op when no gate is active. With no gate activated (`$manager->getAccess()` is `null`) every dispatch is allowed, so a gate must be activated for protection to apply. A gate activated with `access()` stays active for the rest of the request - including forwards and nested dispatches - until it is replaced. When a gate denies the action, the listener forwards to the gate's `redirectTo()` target if one is provided; otherwise it throws `Phalcon\Auth\Exceptions\AccessDenied`. The default `redirectTo()` returns `null` - override a gate to supply a forward target.

```php
<?php

use Phalcon\Auth\Access\Auth;

class RedirectToLogin extends Auth
{
    public function redirectTo(): array | null
    {
        return ['controller' => 'session', 'action' => 'login'];
    }
}
```

`Phalcon\Auth\Micro\AuthMicroListener` enforces the active gate on a [`Phalcon\Mvc\Micro`][micro] application. Attach it to the `micro:beforeExecuteRoute` event, also with a function:

```php
<?php

use Phalcon\Auth\Micro\AuthMicroListener;
use Phalcon\Events\Event;
use Phalcon\Events\Manager as EventsManager;
use Phalcon\Mvc\Micro;

$listener      = new AuthMicroListener($manager, 'Api');
$eventsManager = new EventsManager();

$eventsManager->attach(
    'micro:beforeExecuteRoute',
    function (Event $event, Micro $app) use ($listener) {
        return $listener->beforeExecuteRoute($event, $app);
    }
);

$app->setEventsManager($eventsManager);
```

The action name is the matched route's name, or the route pattern when the route is unnamed. The ACL component defaults to `Micro`; pass a custom name as the listener's second argument (`Api` above). `redirectTo()` targets are ignored - Micro has no forward mechanism, so a denied action always throws `Phalcon\Auth\Exceptions\AccessDenied`.

---

## Events

The session guard fires events around login and logout on its events manager. Attach an events manager to the guard to observe them.

```php
<?php

use Phalcon\Events\Manager as EventsManager;

$eventsManager = new EventsManager();
$eventsManager->attach('auth', function ($event, $guard) {
    // $event->getType(): beforeLogin, afterLogin, beforeLogout, afterLogout
});

$manager->guard('web')->setEventsManager($eventsManager);
```

| Event               | Fired                     |
|---------------------|---------------------------|
| `auth:beforeLogin`  | Before a login is applied |
| `auth:afterLogin`   | After a successful login  |
| `auth:beforeLogout` | Before logout             |
| `auth:afterLogout`  | After logout              |

These events are notifications: a listener that returns `false` does not abort the login or the logout. (Changed in 5.15) The events are not cancelable, thus a call of `stop()` on the event throws `Phalcon\Events\Exceptions\EventNotCancelable`. Before 5.15, `stop()` only prevented the calls of the subsequent listeners.

---

## Exceptions

Any exceptions thrown in the `Phalcon\Auth` namespace will be of type `Phalcon\Auth\Exception`. You can use this exception to selectively catch exceptions thrown only from this component.

```php
<?php

use Phalcon\Auth\Exception;
use Phalcon\Auth\Exceptions\AccessDenied;

try {
    $manager->access('auth')->only('admin');
    // ... dispatch ...
} catch (AccessDenied $ex) {
    // authorization denied for an action with no redirect target
} catch (Exception $ex) {
    // any other auth failure
}
```

### Granular Exceptions

The component raises granular subclasses of `Phalcon\Auth\Exception` so callers can catch a specific failure mode. Existing `catch (Phalcon\Auth\Exception $e)` blocks continue to work unchanged.

| Class | Parent | Thrown when |
| - | - | - |
| `Phalcon\Auth\Exceptions\AccessDenied` | `Phalcon\Auth\Exception` | An access gate denies an action and no redirect target is set. |
| `Phalcon\Auth\Exceptions\AccessNotRegistered` (5.17+) | `Phalcon\Auth\Exception` | `Manager::access()` names an access gate that is not registered. |
| `Phalcon\Auth\Exceptions\ActiveAccessRequired` (5.17+) | `Phalcon\Auth\Exception` | `except()` or `only()` is called before `access()` activates a gate. |
| `Phalcon\Auth\Exceptions\ConfigRequiresNonEmptyValue` | `Phalcon\Auth\Exception` | A guard or adapter config receives a required empty value. |
| `Phalcon\Auth\Exceptions\DataMustContainIdKey` | `Phalcon\Auth\Exception` | An `AuthUser` is built from data with no scalar `id`. |
| `Phalcon\Auth\Exceptions\DefaultGuardNotRegistered` (5.17+) | `Phalcon\Auth\Exception` | A guard is requested with no name and no default guard is registered. |
| `Phalcon\Auth\Exceptions\DoesNotImplement` | `Phalcon\Auth\Exception` | A required contract is missing: a remember-me adapter or model, a user model that is not an `AuthUser`, a default guard that is not `GuardStateful`, or an authenticated user that is not `RoleAwareInterface`. |
| `Phalcon\Auth\Exceptions\FileCannotRead` | `Phalcon\Auth\Exception` | The `stream` adapter file cannot be read. |
| `Phalcon\Auth\Exceptions\FileDoesNotContainJson` | `Phalcon\Auth\Exception` | The `stream` adapter file does not decode to an array. |
| `Phalcon\Auth\Exceptions\FileDoesNotExist` | `Phalcon\Auth\Exception` | The `stream` adapter file is missing. |
| `Phalcon\Auth\Exceptions\FileNotValidJson` | `Phalcon\Auth\Exception` | The `stream` adapter file is not valid JSON. |
| `Phalcon\Auth\Exceptions\GuardNotDefined` (5.17+) | `Phalcon\Auth\Exception` | A guard is requested by a name that is not registered on the manager. |
| `Phalcon\Auth\Exceptions\InvalidCredentialKey` (5.20+) | `Phalcon\Auth\Exception` | A credential key of the `model` adapter is not a plain name: only letters, digits and `_` are permitted, with no digit at the start. |
| `Phalcon\Auth\Exceptions\MissingHandlerContext` (5.17+) | `Phalcon\Auth\Exception` | The ACL access gate is invoked without a `handler` context key. |
| `Phalcon\Auth\Exceptions\OptionRequiresArray` (5.17+) | `Phalcon\Auth\Exception` | A factory option that must be a non-empty array is missing or not an array. |
| `Phalcon\Auth\Exceptions\OptionRequiresString` (5.17+) | `Phalcon\Auth\Exception` | A factory option that must be a non-empty string is missing or empty. |
| `Phalcon\Auth\Exceptions\SessionNamesMustDiffer` (5.17+) | `Phalcon\Auth\Exception` | A session guard resolves the same value for `name` and `rememberName`. |
| `Phalcon\Auth\Exceptions\UnknownAdapter` (5.17+) | `Phalcon\Auth\Exception` | `ManagerFactory` is asked to build an adapter whose name is not registered. |
| `Phalcon\Auth\Exceptions\UnknownGuard` (5.17+) | `Phalcon\Auth\Exception` | `ManagerFactory` is asked to build a guard whose type is not registered. |

(Changed in 5.17) `DoesNotImplement` is thrown for an authenticated user that is not `RoleAwareInterface`. Before 5.17, this case threw the base class `Phalcon\Auth\Exception`. (Changed in 5.15) `DoesNotImplement` is thrown for a default guard that is not `GuardStateful` and for a user model that is not an `AuthUser`. Before 5.15, the guard case threw the base class, and the user model case gave a `TypeError`.

---

[acl]: https://docs.phalcon.io/5/acl/
[auth-user]: https://docs.phalcon.io/5/api/phalcon_auth/#authauthuser
[container]: https://docs.phalcon.io/5/container/
[manager]: https://docs.phalcon.io/5/api/phalcon_auth/#authmanager
[manager-factory]: https://docs.phalcon.io/5/api/phalcon_auth/#authmanagerfactory
[micro]: https://docs.phalcon.io/5/application-micro/
[security]: https://docs.phalcon.io/5/encryption-security/
[session-guard]: https://docs.phalcon.io/5/api/phalcon_auth/#authguardsession
[support-locator]: https://docs.phalcon.io/5/support-locator/
[token-guard]: https://docs.phalcon.io/5/api/phalcon_auth/#authguardtoken

Source: https://docs.phalcon.io/5/auth/index.mdx
