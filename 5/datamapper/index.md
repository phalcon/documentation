---
title: "Data Mapper"
version: "5"
---

> Documentation Index
> Fetch the complete documentation index at: https://docs.phalcon.io/llms.txt
> Use this file to discover all available pages before exploring further.

# Data Mapper

:::info[NOTE]
These components have been heavily influenced by [Aura PHP][auraphp] and [Atlas PHP][atlasphp]
:::

:::warning[WARNING]
The full implementation of a DataMapper is not yet complete. There are however a few components that can be used in any project, such as the `Connection` and `Query/Select`
:::

## Overview

The Data Mapper pattern as described by [Martin Fowler][datamapper] in [Patterns of Enterprise Application Architecture][eaa] is:

:::info[NOTE]
A layer of Mappers that moves data between objects and a database while keeping them independent of each other and the mapper itself.
:::

The `Phalcon\DataMapper` namespace contains components to help with accessing your data source, with the [Data Mapper][datamapper].

## PDO

### Connection

One of the components required by this implementation is a PDO connector. The [Phalcon\DataMapper\Pdo\Connection][datamapper-pdo-connection] offers a wrapper to PHP's PDO implementation, making it easier to maintain connections.

**Connecting to a source**

Connecting to a database requires the DSN string as well as the username and the password of the account with permission to access the database we need to connect to.

The DSN is as follows:

|   Engine   | DSN                                                                      |
|:----------:|--------------------------------------------------------------------------|
|   Mysql    | `mysql:host=<host>;dbname=<database name>;charset=<charset>;port=<port>` |
| Postgresql | `pgsql:host=<host>;dbname=<database name>`                               |
|   Sqlite   | `sqlite:<file>`                                                          |

You will only need to substitute the values in `<>` with the respective values for your environment. The `charset` and `port` are optional for `Mysql`. For `Sqlite` you can use `memory` as the `<file>` but the database will not persist. A file name in an appropriate location will create the necessary storage file for `Sqlite`.

```php
<?php

use Phalcon\DataMapper\Pdo\Connection;

$host     = '127.0.0.1';
$database = 'phalon_test';
$charset  = 'utf8mb4';
$port     = 3306;
$username = 'phalcon';
$password = 'secret';

$dsn = sprintf(
    "mysql:host=%s;dbname=%s;charset=%s;port=%s",
    $host,
    $database,
    $charset,
    $port
);

$connection = new Connection($dsn, $username, $password);

$sql = '
    SELECT
        inv_id,
        inv_title
    FROM
        co_invoices
    WHERE
        inv_cst_id = :cst_id
';

$bind = [
    'cst_id' => 1
];

$result = $connection->fetchAll($statement, $bind);
```

#### Methods

```php
public function __construct(
    string $dsn,
    string $username = null,
    string $password = null,
    array $options = [],
    array $queries = [],
    ProfilerInterface $profiler = null
)
```

Constructs the object. The `$dsn`, `$username` and `$password` are used to connect to the source. The `$options` allows for additional `PDO` options to be specified. The `$queries` array contains a list of queries that will be executed when the connection is established. The `$profiler` is an optional object implementing the `ProfilerInterface` interface, used to profile the connection.

```php
public function __debugInfo():  array
```

The purpose of this method is to hide sensitive data from stack traces (such as usernames, passwords).

```php
public function beginTransaction(): bool
```

Begins a transaction. If the profiler is enabled, the operation will be recorded.

```php
public function commit(): bool
```

Commits the existing transaction. If the profiler is enabled, the operation will be recorded.

```php
abstract public function connect(): void;
```

Connects to the database.

```php
abstract public function disconnect(): void;
```

Disconnects from the database.

```php
public function ensureConnection(): void
```

(5.16+) Ensures the connection is alive, reconnecting in place when the liveness probe fails.

```php
public function errorCode(): string | null
```

Gets the most recent error code.

```php
public function errorInfo(): array
```

Gets the most recent error info.

```php
public function exec(string $statement): int
```

Executes an SQL statement and returns the number of affected rows. If the profiler is enabled, the operation will be recorded.

```php
public function fetchAffected(string $statement, array $values = []): int
```

Performs a statement and returns the number of affected rows.

```php
public function fetchAll(string $statement, array $values = []): array
```

Fetches a sequential array of rows from the database; the rows are returned as associative arrays.

```php
public function fetchAssoc(string $statement, array $values = []): array
```

Fetches an associative array of rows from the database; the rows are returned as associative arrays, and the array of rows is keyed on the first column of each row.

If multiple rows have the same first column value, the last row with that value will overwrite earlier rows. This method is more resource intensive and should be avoided if possible.

```php
public function fetchColumn(
    string $statement,
    array $values = [],
    int $column = 0
): array
```

Fetches a column of rows as a sequential array (default first one).

```php
public function fetchGroup(
    string $statement,
    array $values = [],
    int $flags = \PDO::FETCH_ASSOC
): array
```

Fetches multiple from the database as an associative array. The first column will be the index key. The default flags are `PDO::FETCH_ASSOC` | `PDO::FETCH_GROUP`

```php
public function fetchObject(
    string $statement,
    array $values = [],
    string $className = "stdClass",
    array $arguments = []
): object
```

Fetches one row from the database as an object where the column values are mapped to object properties.

Since PDO injects property values before invoking the constructor, any initializations for defaults that you potentially have in your object's constructor, will override the values that have been injected by `fetchObject`. The default object returned is `\stdClass`

```php
public function fetchObjects(
    string $statement,
    array $values = [],
    string $className = "stdClass",
    array $arguments = []
): array {
```

Fetches a sequential array of rows from the database; the rows are returned as objects where the column values are mapped to object properties.

Since PDO injects property values before invoking the constructor, any initializations for defaults that you potentially have in your object's constructor, will override the values that have been injected by `fetchObject`. The default object returned is `\stdClass`

```php
public function fetchOne(string $statement, array $values = []): array
```

Fetches one row from the database as an associative array.

```php
public function fetchPairs(string $statement, array $values = []): array
```

Fetches an associative array of rows as key-value pairs (first column is the key, second column is the value).

```php
public function fetchValue(string $statement, array $values = [])
```

Fetches the very first value (i.e., first column of the first row).

```php
public function getAdapter(): \PDO
```

Return the inner PDO (if any)

```php
public function getAttribute(int $attribute): var
```

Retrieve a database connection attribute

```php
public function getAutoReconnect(): bool
```

(5.16+) Returns whether transparent auto-reconnect is enabled.

```php
public static function getAvailableDrivers(): array
```

Return an array of available PDO drivers (empty array if none available)

```php
public function getDriverName(): string
```

Return the driver name

```php
public function getProfiler(): <ProfilerInterface>
```

Returns the Profiler instance.

```php
public function getQuoteNames(string $driver = ""): array
```

Gets the quote parameters based on the driver

```php
public function inTransaction(): bool
```

Is a transaction currently active? If the profiler is enabled, the operation will be recorded. If the profiler is enabled, the operation will be recorded.

```php
public function isConnected(): bool
```

Is the PDO connection active?

```php
public function lastInsertId(string $name = null): string
```

Returns the last inserted autoincrement sequence value. If the profiler is enabled, the operation will be recorded.

```php
public function perform(
    string $statement,
    array $values = []
): \PDOStatement
```

Performs a query with bound values and returns the resulting PDOStatement. To set the type of a value, use an array with the value and the type, for example `[1, \PDO::PARAM_INT]`. (Changed in 5.26) The type must be an integer, or PHP throws a `TypeError`. Before 5.26, text was also accepted. If the profiler is enabled, the operation will be recorded.

:::warning[WARNING]
A request can send an array. Before you bind a value of a request, check that it is not an array, or the client can select the type of the value.
:::

```php
public function ping(): bool
```

(5.16+) Checks whether the underlying connection is still alive by issuing a trivial query. Returns `false` when there is no handle or the probe fails.

```php
public function prepare(
    string $statement,
    array $options = []
): \PDOStatement
```

Prepares an SQL statement for execution.

```php
public function query(string $statement, ...$fetch): <\PDOStatement> | bool
```

Queries the database and returns a PDOStatement. If the profiler is enabled, the operation will be recorded.

```php
public function quote(mixed $value, int $type = \PDO::PARAM_STR): string
```

Quotes the name of a table or a column. An array of names gives a string of comma-separated quoted names. The component does not use `$type`.

:::danger[WARNING]
This method is not `PDO::quote()`. Do not use it for a value: `quote('status')` gives the name of a column, `"status"`, and not the text `'status'`. Bind the value with `perform()`.
:::

```php
public function rollBack(): bool
```

Rolls back the current transaction, and restores autocommit mode. If the profiler is enabled, the operation will be recorded.

```php
public function setAttribute(int $attribute, mixed $value): bool
```

Set a database connection attribute

```php
public function setAutoReconnect(bool $autoReconnect): static
```

(5.16+) Enables or disables transparent auto-reconnect on a lost connection.

```php
public function setProfiler(ProfilerInterface $profiler)
```

Sets the Profiler instance.

```php
protected function fetchData(
    string $method,
    array $arguments,
    string $statement,
    array $values = []
): array
```

Helper method to get data from PDO based on the method passed

```php
protected function performBind(
    \PDOStatement $statement,
    mixed $name,
    mixed $arguments
): void
```

Bind a value using the proper `PDO::PARAM_*` type.

#### Connection Liveness and Auto-Reconnect

(5.16+)

Long-running processes can keep a connection open longer than the database server permits. When the server closes an idle connection, the next statement fails with a "gone away" error. The connection provides a liveness probe and an opt-in transparent retry to handle this.

- MySQL recognizes a lost connection from driver error codes `2006` and `2013`
- PostgreSQL recognizes it from SQLSTATE `08003`, `08006`, `57P01`, `57P02`, and `57P03`, with a message fallback
- SQLite is file-based and has no "gone away" condition, so auto-reconnect is a no-op

`ping()` runs a `SELECT 1` and returns `true` when the connection is alive, or `false` otherwise. `ensureConnection()` calls `ping()` and reconnects in place when the probe fails. The existing `isConnected()` method is unchanged and stays a cheap presence check.

Auto-reconnect is disabled by default. When `setAutoReconnect(true)` is set and a statement fails on a lost connection outside a transaction, `exec()`, `perform()`, `prepare()`, and `query()` reconnect and retry once. A failure inside a transaction is re-thrown without a retry, because the transaction state is lost when the connection drops. (Changed in 5.19) With an events manager, the connection fires the `dm:connectionLost` event before it reconnects: see [Events](#events). Before 5.19 (5.16 to 5.18), this connection had no events manager and fired no event. The `Phalcon\Db\Adapter\Pdo` adapters fire a `db:connectionLost` event for the same condition.

```php
<?php

use Phalcon\DataMapper\Pdo\Connection;

$dsn        = 'mysql:host=127.0.0.1;dbname=phalcon_test;charset=utf8mb4';
$connection = new Connection($dsn, 'phalcon', 'secret');

$connection->setAutoReconnect(true);

// At the top of a long-running loop
$connection->ensureConnection();

$invoices = $connection->fetchAll('SELECT inv_id, inv_title FROM co_invoices');
```

### Connection - Decorated

### ConnectionLocator

Applications with high traffic may utilize multiple database servers. For instance, one could employ a high-powered database server for writes, while smaller ones with memory based tables for reads.

The [Phalcon\DataMapper\Pdo\ConnectionLocator][datamapper-pdo-connectionlocator] allows you to define multiple [Phalcon\DataMapper\Pdo\Connection][datamapper-pdo-connection] objects for reading and writing. All these objects are lazy-loaded, instantiated only when necessary.

#### Instantiation

The easiest way to create a [Phalcon\DataMapper\Pdo\ConnectionLocator][datamapper-pdo-connectionlocator] to instantiate it and pass a [Phalcon\DataMapper\Pdo\Connection][datamapper-pdo-connection] object to it. Additionally, the constructor can optionally receive two arrays, one for the write connections and one for the read connections. The first connection is always the `master` one.

```php

$host     = '127.0.0.1';
$database = 'phalon_test';
$charset  = 'utf8mb4';
$port     = 3306;
$username = 'phalcon';
$password = 'secret';

$dsn = sprintf(
    "mysql:host=%s;dbname=%s;charset=%s;port=%s",
    $host,
    $database,
    $charset,
    $port
);

$connection = new Connection($dsn, $username, $password);

$locator = new ConnectionLocator($connection);

```

#### Methods

```php
public function __construct(
    ConnectionInterface $master,
    array $read = [],
    array $write = []
)
```

Constructor.

```php
public function getMaster():  ConnectionInterface
```

Returns the default connection object.

```php
public function getRead(string $name = ""):  ConnectionInterface
```

Returns a read connection by name; if no name is given, picks a random connection; if no read connections are present, returns the default connection.

```php
public function getWrite(string $name = ""):  ConnectionInterface
```

Returns a write connection by name; if no name is given, picks a random connection; if no write connections are present, returns the default connection.

```php
public function setMaster(ConnectionInterface $callableObject):  ConnectionLocatorInterface
```

Sets the default connection factory.

```php
public function setRead(
    string $name,
    callable $callableObject
):  ConnectionLocatorInterface
```

Sets a read connection factory by name.

```php
public function setWrite(
    string $name,
    callable $callableObject
): ConnectionLocatorInterface
```

Sets a write connection factory by name.

```php
protected function getConnection(
    string $type,
    string $name = ""
):  ConnectionInterface
```

Returns a connection by name.

#### Configuration

Once the [Phalcon\DataMapper\Pdo\ConnectionLocator][datamapper-pdo-connectionlocator] is created, you can add as many additional read or write connections as required. You can do so either during the construction of the locator or at runtime.

##### Runtime

First, you create the [Phalcon\DataMapper\Pdo\ConnectionLocator][datamapper-pdo-connectionlocator] object with the master connection. The master connection is the connection that will be used when read or write connections are not defined.

```php
<?php

$locator = new ConnectionLocator(
    function () use ($options) {
        return new Connection(
            'mysql:host=10.4.6.1;dbname=phalcon_db;charset=utf8mb4;port=3306',
            'username',
            'password'
        );
    }
);
```

Now you can add as many read and write servers as required

```php
<?php

// Write: master
$locator->addRead(
    'master',
    function () {
        return new Connection(
            'mysql:host=10.4.4.1;dbname=phalcon_db;charset=utf8mb4;port=3306',
            'username',
            'password'
        );
    }
);

// Read: slave01
$locator->addRead(
    'slave01',
    function () {
        return new Connection(
            'mysql:host=10.4.8.1;dbname=phalcon_db;charset=utf8mb4;port=3306',
            'username',
            'password'
        );
    }
);

// Read: slave02
$locator->addRead(
    'slave02',
    function () {
        return new Connection(
            'mysql:host=10.4.8.2;dbname=phalcon_db;charset=utf8mb4;port=3306',
            'username',
            'password'
        );
    }
);

// Read: slave03
$locator->addRead(
    'slave03',
    function () {
        return new Connection(
            'mysql:host=10.4.8.3;dbname=phalcon_db;charset=utf8mb4;port=3306',
            'username',
            'password'
        );
    }
);
```

##### On construction

You can also set everything up when the locator is being constructed. This is particularly useful when setting up the locator as a service in a DI container.

```php
<?php

// Set up write connections
$write = [
    'master' => function () {
        return new Connection(
            'mysql:host=10.4.4.1;dbname=phalcon_db;charset=utf8mb4;port=3306',
            'username',
            'password'
        );
    }
];

// Set up read connections
$read = [
    'slave01' => function () {
        return new Connection(
            'mysql:host=10.4.8.1;dbname=phalcon_db;charset=utf8mb4;port=3306',
            'username',
            'password'
        );
    },
    'slave02' => function () {
        return new Connection(
            'mysql:host=10.4.8.2;dbname=phalcon_db;charset=utf8mb4;port=3306',
            'username',
            'password'
        );
    },
    'slave03' => function () {
        return new Connection(
            'mysql:host=10.4.8.3;dbname=phalcon_db;charset=utf8mb4;port=3306',
            'username',
            'password'
        );
    }
];

$locator = new ConnectionLocator(
    function () use ($options) {
        return new Connection(
            'mysql:host=10.4.6.1;dbname=phalcon_db;charset=utf8mb4;port=3306',
            'username',
            'password'
        );
    },
    $read,
    $write
);
```

#### Getting Connections

Getting a connection from the locator will instantiate the object if it is not instantiated yet and then return it.

- `getMaster()` will return the master/default [Phalcon\DataMapper\Pdo\Connection][datamapper-pdo-connection].
- `getRead()` will return a random read [Phalcon\DataMapper\Pdo\Connection][datamapper-pdo-connection]; after the first call, `getRead()` will always return the same [Phalcon\DataMapper\Pdo\Connection][datamapper-pdo-connection]. (If no read Connections are defined, it will return the default connection.)
- `getWrite()` will return a random write [Phalcon\DataMapper\Pdo\Connection][datamapper-pdo-connection]; after the first call, `getWrite()` will always return the same [Phalcon\DataMapper\Pdo\Connection][datamapper-pdo-connection]. ( If no write Connections are defined, it will return the default connection.)

You can retrieve a specific read or write connection by passing its name (as it was registered), to the `getRead()` or `getWrite()` methods.

### Profiler

The [Phalcon\DataMapper\Pdo\Profiler\Profiler][datamapper-pdo-profiler-profiler] is a component that allows you to profile database connections. That entails logging which queries have been executed and where they came from in the codebase, as well as what their execution time is. The [Phalcon\DataMapper\Pdo\Profiler\Profiler][datamapper-pdo-profiler-profiler] accepts a [Phalcon\Logger\Logger][logger] object to log all the information collected to a file. By default, the [Phalcon\DataMapper\Pdo\Profiler\MemoryLogger][datamapper-pdo-profiler-memorylogger] is used.

The [Phalcon\DataMapper\Pdo\Profiler\Profiler][datamapper-pdo-profiler-profiler] can be activated by calling the `setActive()` method. The method accepts a boolean flag, which serves also as the deactivation method. Data is only logged when the profiler is active.

:::warning[Bound values are logged]
When the profiler is active, every statement is logged together with its bound values in the `values` context entry (JSON encoded). Passwords, tokens and personal data that your queries bind end up in whatever the configured logger persists. The default `MemoryLogger` keeps them in memory for the request only and its default format does not print `{values}`; before enabling the profiler with a file or remote logger, use a log format that omits `{values}` or do not enable it in production at all.
:::

```php
<?php

use Phalcon\DataMapper\Pdo\Connection;
use Phalcon\DataMapper\Pdo\Profiler\MemoryLogger;
use Phalcon\DataMapper\Pdo\Profiler\Profiler;

$host     = '127.0.0.1';
$database = 'phalon_test';
$charset  = 'utf8mb4';
$port     = 3306;
$username = 'phalcon';
$password = 'secret';

$dsn = sprintf(
    "mysql:host=%s;dbname=%s;charset=%s;port=%s",
    $host,
    $database,
    $charset,
    $port
);

$profiler   = new Profiler(new MemoryLogger());
$connection = new Connection(
    $dsn,
    $username,
    $password,
    [
        PDO::ATTR_EMULATE_PREPARES => true, // PDO options
    ],
    [
        'SET NAMES utf8mb4', // startup queries
    ],
    $profiler
);

// Same profiler as the one we created above
$profiler = $connection->getProfiler();
$profiler->setActive(true);
```

and to retrieve the data stored:

```php
<?php

$data = $connection->getProfiler()->getLogger()->getMessages();

var_dump($data);
```

The messages are logged by default according to this pattern:

```text
"{method} ({duration}s): {statement} {backtrace}"
```

You can customize the message format using the `setLogFormat()` on the profiler

```php
<?php

$connection
    ->getProfiler()
    ->setLogFormat("{duration}: {method} {statement}{values}");
```

The parameters available are:

|   Parameter   | Description                                   |
|:-------------:|-----------------------------------------------|
| `{backtrace}` | The backtrace of where the query was executed |
| `{duration}`  | The execution duration for the query          |
|  `{finish}`   | The microtime when the profile finished       |
|  `{method}`   | The method that was called the connection     |
|   `{start}`   | The microtime when the profile began          |
| `{statement}` | The query executed                            |
|  `{values}`   | Any values passed to the query                |

:::info[NOTE]
The parameters must be enclosed in curly brackets `{}`
:::

### Events

(5.19+)

The connections fire lifecycle events through the [Phalcon\Events\Manager][events-manager]. The events report every connection and statement operation, and the `before*` events can cancel the operation before it runs.

Events are only fired when an events manager is set on the connection. Call `setEventsManager()` with the manager, and `getEventsManager()` to read it back. The event names are constants on [Phalcon\DataMapper\Pdo\Events][datamapper-pdo-events], so you do not have to repeat the strings.

| Event                       | Cancellable | Data                                |
|-----------------------------|-------------|-------------------------------------|
| `dm:beforeConnect`          | Yes         | `null`                              |
| `dm:afterConnect`           | No          | `null`                              |
| `dm:beforeDisconnect`       | Yes         | `null`                              |
| `dm:afterDisconnect`        | No          | `null`                              |
| `dm:beforePerform`          | Yes         | `statement`, `values`               |
| `dm:afterPerform`           | No          | `statement`, `values`               |
| `dm:beforeExec`             | Yes         | `statement`                         |
| `dm:afterExec`              | No          | `statement`, `affectedRows`         |
| `dm:beforeQuery`            | Yes         | `statement`, `arguments`            |
| `dm:afterQuery`             | No          | `statement`, `arguments`            |
| `dm:beforeBeginTransaction` | Yes         | `null`                              |
| `dm:afterBeginTransaction`  | No          | `null`                              |
| `dm:beforeCommit`           | Yes         | `null`                              |
| `dm:afterCommit`            | No          | `null`                              |
| `dm:beforeRollBack`         | Yes         | `null`                              |
| `dm:afterRollBack`          | No          | `null`                              |
| `dm:connectionLost`         | No          | `null`                              |

The handler receives the event, the connection that fired it, and the data listed above.

```php
<?php

use Phalcon\DataMapper\Pdo\Connection;
use Phalcon\DataMapper\Pdo\Events;
use Phalcon\Events\Manager;

$manager = new Manager();

$manager->attach(
    Events::AFTER_PERFORM,
    function ($event, $connection, $data) {
        error_log($data['statement']);
    }
);

$connection = new Connection(
    'mysql:host=127.0.0.1;dbname=phalcon_test',
    'phalcon',
    'secret'
);

$connection->setEventsManager($manager);

$connection->fetchAll('SELECT * FROM co_invoices WHERE inv_status = ?', [0 => 1]);
```

Attaching to `dm` instead of the full event name gives a handler every DataMapper event. Read `$event->getType()` to tell them apart.

```php
<?php

use Phalcon\Events\Manager;

$manager = new Manager();

$manager->attach(
    'dm',
    function ($event, $connection, $data) {
        error_log($event->getType());
    }
);
```

#### Canceling an Operation

A listener on a `before*` event cancels the operation by stopping the event and returning `false`. Both parts are required:

- `stop()` abandons the rest of the queue, so no later listener can replace the result. On its own it returns whatever the listener returned, which the connection cannot tell apart from having no listeners at all.
- `return false` is the value the connection checks. On its own it is replaced by any later listener that returns a value, unless the manager runs with `setStopOnFalse(true)`.

Together they cancel the operation whichever mode the manager is in.

A canceled operation throws [Phalcon\DataMapper\Pdo\Exception\OperationCancelled][datamapper-pdo-exception-operationcancelled]. The operation does not run. The exception is a deliberate cancellation and not a database failure, so catching it separately tells the two apart.

```php
<?php

use Phalcon\DataMapper\Pdo\Connection;
use Phalcon\DataMapper\Pdo\Events;
use Phalcon\DataMapper\Pdo\Exception\OperationCancelled;
use Phalcon\Events\Manager;

$manager = new Manager();

$manager->attach(
    Events::BEFORE_EXEC,
    function ($event, $connection, $data) {
        if (str_starts_with(strtoupper(trim($data['statement'])), 'DELETE')) {
            $event->stop();

            return false;
        }
    }
);

$connection = new Connection(
    'mysql:host=127.0.0.1;dbname=phalcon_test',
    'phalcon',
    'secret'
);

$connection->setEventsManager($manager);

try {
    $connection->exec('DELETE FROM co_invoices');
} catch (OperationCancelled $ex) {
    echo $ex->getMessage();
    // Operation canceled by a listener of 'dm:beforeExec'
}
```

The `after*` events are not cancellable. The operation is complete when they fire.

#### Connection Locator

The [Phalcon\DataMapper\Pdo\ConnectionLocator][datamapper-pdo-connectionlocator] also accepts an events manager, and passes it to every connection it returns. Connections that the locator builds on demand therefore fire the events without being wired up one at a time.

```php
<?php

use Phalcon\DataMapper\Pdo\Connection;
use Phalcon\DataMapper\Pdo\ConnectionLocator;
use Phalcon\DataMapper\Pdo\Events;
use Phalcon\Events\Manager;

$master = new Connection(
    'mysql:host=127.0.0.1;dbname=phalcon_test',
    'phalcon',
    'secret'
);

$locator = new ConnectionLocator(
    $master,
    [
        'reports' => function () {
            return new Connection(
                'mysql:host=127.0.0.2;dbname=phalcon_test',
                'phalcon',
                'secret'
            );
        },
    ]
);

$manager = new Manager();

$manager->attach(
    Events::AFTER_QUERY,
    function ($event, $connection, $data) {
        error_log($data['statement']);
    }
);

$locator->setEventsManager($manager);

// the read connection is built here and already fires the events
$locator->getRead('reports')->query('SELECT * FROM co_invoices');
```

#### Scope of the Events

There are two groups. The operation events - perform, exec, query and the three transaction pairs - belong to one operation each. The connection events - `dm:beforeConnect`, `dm:afterConnect`, `dm:beforeDisconnect`, `dm:afterDisconnect` and `dm:connectionLost` - report a change of the connection state and fire whichever method causes the change. An automatic reconnect therefore reports the lost connection, the disconnect and the new connection.

:::info[NOTE]
`prepare()` has no events of its own. `perform()` calls it, so events on `prepare()` would report one operation twice.
:::

:::info[NOTE]
[Phalcon\DataMapper\Pdo\Connection\Decorated][datamapper-pdo-connection-decorated] does not fire the connect and disconnect events. It receives a PDO instance that is already connected, and it cannot disconnect. All the other events work as described above.
:::

[Phalcon\DataMapper\Pdo\Connection\ConnectionInterface][datamapper-pdo-connection-connectioninterface] does not declare `getEventsManager()` and `setEventsManager()`. Classes that implement the interface directly are unchanged. The methods come from [Phalcon\DataMapper\Pdo\Connection\AbstractConnection][datamapper-pdo-connection-abstractconnection], which every connection shipped with Phalcon extends.

## Query

### Factory

The `Phalcon\DataMapper\Query` namespace offers a handy factory, which allows for a quick creation of query objects, whether this is `select`, `insert`, `update` or `delete`. The methods exposed by the [Phalcon\DataMapper\Query\QueryFactory][datamapper-query-queryfactory] accept a [Phalcon\DataMapper\Pdo\Connection][datamapper-pdo-connection], binding the resulting object with the connection.

#### Methods

```php
public function __construct(string selectClass = "")
```

QueryFactory constructor. Optionally accepts the name of a class that can be used for `Select` statements. By default, it is [Phalcon\DataMapper\Query\Select][datamapper-query-select].

```php
public function newBind(): Bind
```

Create a new Bind object

```php
public function newDelete(Connection $connection): Delete
```

Create a new Delete object

```php
public function newInsert(Connection $connection): Insert
```

Create a new Insert object

```php
public function newSelect(Connection $connection): Select
```

Create a new Select object

```php
public function newUpdate(Connection $connection): Update
```

Create a new Update object

#### Example

```php
<?php

use Phalcon\DataMapper\Pdo\Connection;
use Phalcon\DataMapper\Query\QueryFactory;

$host     = '127.0.0.1';
$database = 'phalon_test';
$charset  = 'utf8mb4';
$port     = 3306;
$username = 'phalcon';
$password = 'secret';

$dsn = sprintf(
    "mysql:host=%s;dbname=%s;charset=%s;port=%s",
    $host,
    $database,
    $charset,
    $port
);

$connection = new Connection($dsn, $username, $password);
$factory    = new QueryFactory();
$select     = $factory->newSelect($connection);
```

### Values and SQL Text

The query objects bind the `$value` of a condition and of `column()`. These parameters go into the statement as SQL text:

| Method                                                                                                                                                   | SQL text                                                |
|----------------------------------------------------------------------------------------------------------------------------------------------------------|---------------------------------------------------------|
| `where()`, `andWhere()`, `orWhere()`, `appendWhere()`, `having()`, `andHaving()`, `orHaving()`, `appendHaving()`, `appendJoin()` | `$condition`                                            |
| `whereEquals()`                                                                                                                                          | The keys of the array, and a value with a numeric key   |
| `join()`                                                                                                                                                 | `$join`, `$table` and `$condition`                      |
| `set()`                                                                                                                                                  | `$value`                                                |
| `columns()` of `Select`                                                                                                                                  | The names of the columns                                |
| `from()`, `into()`, `groupBy()`, `orderBy()`, `returning()`, `setFlag()`, `asAlias()`                                                                                 | All the parameters                                      |

:::danger[WARNING]
Do not use text of a request for these parameters. `whereEquals($_GET)` is not safe, because the client writes the keys of the array. `columns($_POST)` of `Insert` and `Update` quotes the names, but the client then selects the columns to write. Use only the names in a list that you make.
:::

### Delete

#### Methods

```php
public function __construct(Connection $connection, Bind $bind)
```

Delete constructor.

```php
public function andWhere(
    string $condition,
    mixed $value = null,
    int $type = -1
): Delete
```

Sets a `AND` for a `WHERE` condition

```php
public function appendWhere(
    string $condition,
    mixed $value = null,
    int $type = -1
): Delete
```

Concatenates to the most recent `WHERE` clause

```php
public function bindInline(mixed $value, int $type = -1): string
```

Binds a value inline

```php
public function bindValue(string key, mixed $value, int $type = -1): Delete
```

Binds a value - auto-detects the type if necessary

```php
public function bindValues(array values): Delete
```

Binds an array of values

```php
public function from(string table): Delete
```

Adds table(s) in the query

```php
public function getBindValues(): array
```

Returns all the bound values

```php
public function getStatement(): string
```

@return string

```php
public function limit(int $limit): Delete
```

Sets the `LIMIT` clause

```php
public function offset(int $offset): Delete
```

Sets the `OFFSET` clause

```php
public function orderBy(var $orderBy): Delete
```

Sets the `ORDER BY`

```php
public function orWhere(
    string $condition,
    mixed $value = null,
    int $type = -1
): Delete
```

Sets a `OR` for a `WHERE` condition

```php
public function perform()
```

Performs a statement in the connection

```php
public function quoteIdentifier(
    string $name,
    int $type = \PDO::PARAM_STR
): string
```

Quotes the identifier

```php
public function reset(): void
```

Resets the internal array

```php
public function resetColumns(): void
```

(5.6+) Resets the columns

```php
public function resetFlags(): void
```

(5.6+) Resets the flags

```php
public function resetFrom(): void
```

(5.6+) Resets the from

```php
public function resetGroupBy(): void
```

(5.6+) Resets the group by

```php
public function resetHaving(): void
```

(5.6+) Resets the having

```php
public function resetLimit(): void
```

(5.6+) Resets the limit and offset

```php
public function resetOrderBy(): void
```

(5.6+) Resets the order by

```php
public function resetWhere(): void
```

(5.6+) Resets the where

```php
public function returning(array $columns): Delete
```

Adds the `RETURNING` clause

```php
public function setFlag(string $flag, bool $enable = true): void
```

Sets a flag for the query such as "DISTINCT"

```php
public function where(
    string $condition,
    mixed $value = null,
    int $type = -1
): Delete
```

Sets a `WHERE` condition

```php
public function whereEquals(array $columnsValues): Delete
```

sw

```php
protected function addCondition(
    string $store,
    string $andor,
    string $condition,
    mixed $value = null,
    int $type = -1
): void
```

Appends a conditional

```php
protected function appendCondition(
    string $store,
    string $condition,
    mixed $value = null,
    int $type = -1
): void
```

Concatenates a conditional

```php
protected function buildBy(string $type): string
```

Builds a `BY` list

```php
protected function buildCondition(string $type): string
```

Builds the conditional string

```php
protected function buildFlags()
```

Builds the flags statement(s)

```php
protected function buildLimitEarly(): string
```

Builds the early `LIMIT` clause - MS SQLServer

```php
protected function buildLimit(): string
```

Builds the `LIMIT` clause

```php
protected function buildLimitCommon(): string
```

Builds the `LIMIT` clause for all drivers

```php
protected function buildLimitSqlsrv(): string
```

Builds the `LIMIT` clause for MSSQLServer

```php
protected function buildReturning(): string
```

Builds the `RETURNING` clause

```php
protected function indent(array $collection, string $glue = ""): string
```

Indents a collection

```php
protected function processValue(string $store, mixed $data): void
```

Processes a value (array or string) and merges it with the store

#### Activation

To instantiate a [Phalcon\DataMapper\Query\Delete][datamapper-query-delete] builder, you can use the [Phalcon\DataMapper\Query\QueryFactory][datamapper-query-queryfactory] with a [Phalcon\DataMapper\Pdo\Connection][datamapper-pdo-connection].

```php
<?php

use Phalcon\DataMapper\Pdo\Connection;
use Phalcon\DataMapper\Query\QueryFactory;

$host     = '127.0.0.1';
$database = 'phalon_test';
$charset  = 'utf8mb4';
$port     = 3306;
$username = 'phalcon';
$password = 'secret';

$dsn = sprintf(
    "mysql:host=%s;dbname=%s;charset=%s;port=%s",
    $host,
    $database,
    $charset,
    $port
);

$connection = new Connection($dsn, $username, $password);
$factory    = new QueryFactory();
$delete     = $factory->newDelete($connection);
```

#### Build

The `from()` method is used to specify the table to delete data from.

```php
$delete
    ->from('co_invoices')
;

$delete->perform();
// DELETE
// FROM co_invoices
```

##### WHERE

The `where()` method(s) are used to specify conditions for the `DELETE` statement.

```php
$delete
    ->from('co_invoices')
    ->where('inv_cst_id = ', 1)
;

$delete->perform();

// DELETE
// FROM co_invoices
// WHERE inv_cst_id = 1

```

##### ORDER BY

Certain databases (in particular MySQL) accept `ORDER BY` on a delete. You can use the `orderBy()` to specify it.

```php
$delete
    ->from('co_invoices')
    ->where('inv_cst_id = ', 1)
    ->orderBy('inv_id')
;

$delete->perform();

// DELETE
// FROM co_invoices
// WHERE inv_cst_id = 1
// ORDER BY inv_id
```

##### LIMIT/OFFSET

Certain databases (MySQL, SQLite) accept a `LIMIT` and/or `OFFSET` clause. You can use the `limit()` and `offset()` methods to specify them.

```php
$delete
    ->from('co_invoices')
    ->where('inv_cst_id = ', 1)
    ->orderBy('inv_id')
    ->limit(10)
    ->offset(40)
;

$delete->perform();

// DELETE
// FROM co_invoices
// WHERE inv_cst_id = 1
// ORDER BY inv_id
// LIMIT 10 OFFSET 40
```

##### RETURNING

Some databases (notably PostgreSQL) accept a `RETURNING` clause. You can use the `returning()` method to specify it.

```php
$delete
    ->from('co_invoices')
    ->where('inv_cst_id = ', 1)
    ->orderBy('inv_id')
    ->limit(10)
    ->offset(40)
    ->returning(['inv_id', 'inv_cst_id'])
;

$delete->perform();

// DELETE
// FROM co_invoices
// WHERE inv_cst_id = 1
// ORDER BY inv_id
// LIMIT 10 OFFSET 40
// RETURNING inv_id, inv_cst_id
```

##### Flags

You can set flags recognized by your database server using the `setFlag()` method. For example, you can set a MySQL `LOW_PRIORITY` flag as follows:

```php
$delete
    ->from('co_invoices')
    ->where('inv_cst_id = ', 1)
    ->orderBy('inv_id')
    ->limit(10)
    ->offset(40)
    ->returning(['inv_id', 'inv_cst_id'])
    ->setFlag('LOW_PRIORITY')
;

$delete->perform();

// DELETE LOW_PRIORITY
// FROM co_invoices
// WHERE inv_cst_id = 1
// ORDER BY inv_id
// LIMIT 10 OFFSET 40
// RETURNING inv_id, inv_cst_id
```

### Insert

#### Methods

```php
public function __construct(Connection $connection, Bind $bind)
```

Insert constructor.

```php
public function bindInline(mixed $value, int $type = -1): string
```

Binds a value inline

```php
public function bindValue(string $key, mixed $value, int $type = -1): Insert
```

Binds a value - auto-detects the type if necessary

```php
public function bindValues(array $values): Insert
```

Binds an array of values

```php
public function column(string $column, mixed $value = null, int $type = -1): Insert
```

Sets a column for the `INSERT` query

```php
public function columns(array $columns): Insert
```

Mass sets columns and values for the `INSERT`

```php
public function getBindValues(): array
```

Returns all the bound values

```php
public function getLastInsertId(string $name = null): string
```

Returns the id of the last inserted record

```php
public function getStatement(): string
```

Returns the statement produced

```php
public function into(string $table): Insert
```

Adds table(s) in the query

```php
public function perform()
```

Performs a statement in the connection

```php
public function quoteIdentifier(string $name, int $type = \PDO::PARAM_STR): string {
```

Quotes the identifier

```php
public function reset(): void
```

Resets the internal array

```php
public function resetColumns(): void
```

(5.6+) Resets the `columns`

```php
public function resetFlags(): void
```

(5.6+) Resets the `flags`

```php
public function resetFrom(): void
```

(5.6+) Resets the `from`

```php
public function resetGroupBy(): void
```

(5.6+) Resets the `group by`

```php
public function resetHaving(): void
```

(5.6+) Resets the `having`

```php
public function resetLimit(): void
```

(5.6+) Resets the `limit` and `offset`

```php
public function resetOrderBy(): void
```

(5.6+) Resets the `order by`

```php
public function resetWhere(): void
```

(5.6+) Resets the `where`

```php
public function returning(array $columns): Insert
```

Adds the `RETURNING` clause

```php
public function set(string $column, mixed $value = null): Insert
```

Sets a `column = value` condition

```php
public function setFlag(string $flag, bool $enable = true): void
```

Sets a flag for the query such as `DISTINCT`

```php
protected function buildFlags()
```

Builds the flags statement(s)

```php
protected function buildReturning(): string
```

Builds the `RETURNING` clause

```php
protected function indent(array $collection, string $glue = ""): string
```

Indents a collection

#### Activation

To instantiate a [Phalcon\DataMapper\Query\Insert][datamapper-query-insert] builder, you can use the [Phalcon\DataMapper\Query\QueryFactory][datamapper-query-queryfactory] with a [Phalcon\DataMapper\Pdo\Connection][datamapper-pdo-connection].

```php
<?php

use Phalcon\DataMapper\Pdo\Connection;
use Phalcon\DataMapper\Query\QueryFactory;

$host     = '127.0.0.1';
$database = 'phalon_test';
$charset  = 'utf8mb4';
$port     = 3306;
$username = 'phalcon';
$password = 'secret';

$dsn = sprintf(
    "mysql:host=%s;dbname=%s;charset=%s;port=%s",
    $host,
    $database,
    $charset,
    $port
);

$connection = new Connection($dsn, $username, $password);
$factory    = new QueryFactory();
$insert     = $factory->newInsert($connection);
```

#### Build

The `into()` method is used to specify the table to insert data to.

```php
$insert
->into('co_invoices')
;

$insert->perform();
// INSERT INTO co_invoices
```

##### Columns

You can use the `column()` method to specify a column and its bound value. The last optional parameter is the bind type used by `PDO`. This is set automatically for `string`, `integer`, `float` and `null` values.

```php
$insert
    ->into('co_invoices')
    ->column('inv_total', 100.12)
;

$insert->perform();
// INSERT INTO co_invoices (inv_total) VALUES (:inv_total)
```

The `columns()` method returns the object back, thus offering a fluent interface:

```php
$insert
    ->into('co_invoices')
    ->column('inv_cst_id', 2)
    ->column('inv_total', 100.12);
    ->column('inv_status_flag', 0, PDO::PARAM_BOOL)
;

$insert->perform();
// INSERT INTO co_invoices (
//      inv_cst_id,
//      inv_total,
//      inv_status_flag
// ) VALUES (
//      :inv_cst_id,
//      :inv_total,
//      :inv_status_flag
// )
```

You can also use the `columns()` method which accepts an array of elements. If the key is a `string` it is considered the field name, and its value will be the value of the field. Alternatively, for an array element with a numeric key, the value of that element will be the field name.

```php
$insert
    ->into('co_invoices')
    ->columns(
        [
            'inv_cst_id' => 2,
            'inv_total'  => 100.12
        ]
    )
;

$insert->perform();
// INSERT INTO co_invoices (
//      inv_cst_id,
//      inv_total
// ) VALUES (
//      :inv_cst_id,
//      :inv_total
// )
```

(Changed in 5.26) `columns(['inv_title' => null])` binds `null`. This is also true for `Update`. Before 5.26, the object did not bind it, so the second row of one `Insert` or `Update` object could get the value of the first row.

:::info[NOTE]
When using the `columns()` method, you cannot define the `PDO` type of each field/value pair.
:::

##### Values

Bound values are automatically quoted and escaped. There are however cases, where we need to set a specific value to a field without it being escaped. A common example is to utilize the `NOW()` keyword assigned to a date field. For that purpose, we can use the `set()` method.

```php
$insert
    ->into('co_invoices')
    ->column('inv_total', 100.12)
    ->set('inv_created_date', 'NOW()')
;

$insert->perform();
// INSERT INTO co_invoices (
//      inv_total,
//      inv_created_date
// ) VALUES (
//      :inv_total,
//      NOW()
// )
```

##### Statement

The object can return the constructed statement by calling the `getStatement()` method.

```php
$insert
    ->into('co_invoices')
    ->column('inv_total', 100.12)
    ->set('inv_created_date', 'NOW()')
;

echo $insert->getStatement();
// INSERT INTO co_invoices (
//      inv_total,
//      inv_created_date
// ) VALUES (
//      :inv_total,
//      NOW()
// )
```

##### Returning

Some databases (notably PostgreSQL) recognize a `RETURNING` clause. You can use the `returning()` method to do so, passing an array of fields to be returned.

```php
$insert
    ->into('co_invoices')
    ->columns(
        [
            'inv_cst_id',
            'inv_total' => 100.12
        ]
    )
    ->set('inv_id', null)
    ->set('inv_status_flag', 1)
    ->set('inv_created_date', 'NOW()')
    ->columns(
        [
            'inv_cst_id' => 1
        ]
    )
    ->returning(
        [
            'inv_id',
            'inv_cst_id'
        ]
    )
    ->returning(
        [
            'inv_total'
        ]
    )
    ->set('inv_created_date', 'NOW()')
;

$insert->perform();
// INSERT INTO co_invoices (
//      inv_cst_id,
//      inv_total,
//      inv_id,
//      inv_status_flag,
//      inv_created_date
// ) VALUES (
//      :inv_cst_id,
//      :inv_total,
//      NULL,
//      1,
//      NOW()
// )
// RETURNING inv_id, inv_cst_id, inv_total
```

##### Flags

You can set flags recognized by your database server using the `setFlag()` method. For example, you can set a MySQL `LOW_PRIORITY` flag as follows:

```php
$insert
    ->into('co_invoices')
    ->column('inv_total', 100.12)
    ->set('inv_created_date', 'NOW()')
    ->setFlag('LOW_PRIORITY')
;

$insert->perform();
// INSERT LOW_PRIORITY INTO co_invoices (
//      inv_total,
//      inv_created_date
// ) VALUES (
//      :inv_total,
//      NOW()
// )
```

### Select

#### Activation

To instantiate a [Phalcon\DataMapper\Query\Select][datamapper-query-select] builder, you can use the [Phalcon\DataMapper\Query\QueryFactory][datamapper-query-queryfactory] with a [Phalcon\DataMapper\Pdo\Connection][datamapper-pdo-connection].

```php
<?php

use Phalcon\DataMapper\Pdo\Connection;
use Phalcon\DataMapper\Query\QueryFactory;

$host     = '127.0.0.1';
$database = 'phalon_test';
$charset  = 'utf8mb4';
$port     = 3306;
$username = 'phalcon';
$password = 'secret';

$dsn = sprintf(
    "mysql:host=%s;dbname=%s;charset=%s;port=%s",
    $host,
    $database,
    $charset,
    $port
);

$connection = new Connection($dsn, $username, $password);
$factory    = new QueryFactory();
$select     = $factory->newSelect($connection);
```

#### Execution

The [Phalcon\DataMapper\Query\Select][datamapper-query-select] builder acts as a proxy to the [Phalcon\DataMapper\Pdo\Connection][datamapper-pdo-connection] object. As such, the following methods are available, once the query is built:

- `fetchAffected()`
- `fetchAll()`
- `fetchAssoc()`
- `fetchCol()`
- `fetchGroup()`
- `fetchObject()`
- `fetchObjects()`
- `fetchOne()`
- `fetchPairs()`
- `fetchValue()`

(Changed in 5.4) The examples of this page give an array to the `columns()` method of the Select. Before 5.4, give each column as one argument, for example `columns('inv_id', 'inv_title')`. For more information, see [Columns](#columns_1).

```php
$records = $select
    ->from('co_invoices')
    ->columns(['inv_id', 'inv_title'])
    ->where('inv_cst_id = 1')
    ->fetchAssoc()
;

var_dump($records);
// [
//      1 => ['inv_id' => 1, 'inv_title' => 'Invoice 1'],
//      2 => ['inv_id' => 2, 'inv_title' => 'Invoice 2'],
// ]
```

#### Build

##### Columns

(Changed in 5.4) To add columns to the Select, use the `columns()` method and pass the columns as an array. If a key is defined as a string, it will be used as an alias for the column. Before 5.4, each column was one argument, and the alias was a part of the text: `columns('inv_id AS id', 'inv_title')`.

**Column Names**

```php
<?php

$columns = [
    'inv_id',
    'inv_cst_id',
    'inv_status_flag',
    'inv_title',
    'inv_total',
    'inv_created_at',
];

$select->columns($columns);

// SELECT
//      inv_id,
//      inv_cst_id,
//      inv_status_flag,
//      inv_title,
//      inv_total,
//      inv_created_at
```

**Aliases**

```php
<?php

$columns = [
    'id'         => 'inv_id',
    'customerId' => 'inv_cst_id',
    'status'     => 'inv_status_flag',
    'title'      => 'inv_title',
    'total'      => 'inv_total',
    'createdAt'  => 'inv_created_at',
];

$select->columns($columns);

// SELECT
//      inv_id AS id,
//      inv_cst_id AS customerId,
//      inv_status_flag AS status,
//      inv_title AS title,
//      inv_total AS total,
//      inv_created_at AS createdAt
```

**Count**

```php
<?php

$columns = [
    'customerId' => 'inv_cst_id',
    'totalCount' => 'COUNT(inv_total)'
];

$select->columns($columns);

// SELECT
//      inv_cst_id AS customerId,
//      COUNT(inv_total) AS totalCount
```

##### `FROM`

To add a FROM clause, use the `from()` method:

**Direct**

```php
<?php

$select
    ->from('co_invoices')
;

// SELECT * FROM co_invoices
```

**Alias**

```php
<?php

$select
    ->from('co_invoices AS i')
;

// SELECT * FROM co_invoices i
```

##### `JOIN`

To add a JOIN clause, use the join() method:

**LEFT**

```php
<?php

$select
    ->from('co_invoices')
    ->join($select::JOIN_LEFT, 'co_customers', 'inv_cst_id = cst_id')
;

// SELECT * FROM co_invoices
//  LEFT JOIN co_customers ON inv_cst_id = cst_id
```

**RIGHT**

```php
<?php

$select
    ->from('co_invoices')
    ->join($select::JOIN_RIGHT, 'co_customers', 'inv_cst_id = cst_id')
;

// SELECT * FROM co_invoices
//  RIGHT JOIN co_customers ON inv_cst_id = cst_id
```

**INNER**

```php
<?php

$select
    ->from('co_invoices')
    ->join($select::JOIN_INNER, 'co_customers', 'inv_cst_id = cst_id')
;

// SELECT * FROM co_invoices
//  INNER JOIN co_customers ON inv_cst_id = cst_id
```

**NATURAL**

```php
<?php

$select
    ->from('co_invoices AS i')
    ->join($select::JOIN_NATURAL, 'co_customers', 'inv_cst_id = cst_id')
;

// SELECT * FROM co_invoices
//  NATURAL JOIN co_customers ON inv_cst_id = cst_id
```

**With Bind**

```php
<?php

$status = 1;
$select
    ->from('co_invoices')
    ->join(
        $select::JOIN_LEFT,
        'co_customers',
        'inv_cst_id = cst_id AND cst_status_flag = ',
        $status
    )
    ->appendJoin(' AND cst_name LIKE ', '%john%')
;

// SELECT * FROM co_invoices
//  LEFT JOIN co_customers ON inv_cst_id = cst_id
//      AND cst_status_flag = :__1__
//      AND cst_name LIKE :__2__
```

##### WHERE

To add WHERE conditions, use the where() method. Additional calls to `where()` will implicitly `AND` the subsequent condition.

**Single**

```php
<?php

$invoiceId = 1;
$select
    ->from('co_invoices')
    ->where('inv_id > ', $invoiceId)
;

// SELECT * FROM co_invoices
//  WHERE inv_id > :__1__
```

**`andWhere`**

```php
<?php

$customerIds = [1, 2, 3];
$status      = 1;
$totalValue  = 100;
$select
    ->from('co_invoices')
    ->where('inv_id > 1')
    ->andWhere('inv_total > :total')
    ->andWhere('inv_cst_id IN ', $customerIds)
    ->appendWhere(' AND inv_status_flag = ' . $select->bindInline($status))
    ->bindValue('total', $totalValue)
;

// SELECT * FROM co_invoices
//  WHERE inv_id > 1
//      AND inv_total > :total
//      AND inv_cst_id IN (:__1__, :__2__, :__3__)
//      AND inv_status_flag = :__4__
```

**`orWhere`**

```php
<?php

$status      = 1;
$totalValue  = 100;
$select
    ->from('co_invoices')
    ->appendWhere('inv_total > ', $totalValue)
    ->orWhere("inv_status_flag = :status")
    ->bindValue('status', $status)
;

// SELECT * FROM co_invoices
//  WHERE inv_total > :__1__ "
//      OR inv_status_flag = :status
```

**`whereEquals`**

There is an additional `whereEquals()` convenience method that adds a series of `AND` equality conditions for you based on an array of key-value pairs:

- Given an array value, the condition will be `IN ()`.
- Given an empty array, the condition will be `FALSE` (which means the query will return no results).
- Given a `null` value, the condition will be `IS NULL`.
- For all other values, the condition will be `=`.
- If you pass a key without a value, that key will be used as a raw unescaped condition.

```php
<?php

$invoiceIds = [1, 2, 3];
$select
    ->from('co_invoices')
    ->whereEquals(
        [
            'inv_id'     => $invoiceIds,
            'inv_cst_id' => null,
            'inv_title'  => 'ACME',
            'inv_created_at = NOW()',
        ]
    )
;

// SELECT * FROM co_invoices
//  WHERE inv_id IN (:__1__, :__2__, :__3__)
//      AND inv_cst_id IS NULL
//      AND inv_title = :__4__
//      AND inv_created_at = NOW()
```

##### `GROUP BY`

To add `GROUP BY` expressions, use the `groupBy()` method and pass each expression as a variadic argument.

```php
<?php

$select
    ->from('co_invoices')
    ->groupBy('inv_cst_id')
    ->groupBy('inv_status_flag')
;

// SELECT * FROM co_invoices
//  GROUP BY inv_cst_id, inv_status_flag
```

##### `HAVING`

The `HAVING` methods work like their equivalent `WHERE` methods:

- `having()` and `andHaving()` `AND` a `HAVING` condition
- `orHaving()` `OR`s a `HAVING` condition
- `appendHaving()` concatenates onto the end of the most recent `HAVING` condition

##### `ORDER BY`

To add `ORDER BY` expressions, use the `orderBy()` method and pass each expression an element of an array.

```php
<?php

$select
    ->from('co_invoices')
    ->orderBy(
        [
            'inv_cst_id',
            'UPPER(inv_title) DESC',
        ]
    )
;

// SELECT * FROM co_invoices
//  ORDER BY inv_cst_id, UPPER(inv_title) DESC
```

##### `LIMIT`, `OFFSET`, Pagination

To set a `LIMIT` and `OFFSET`, use the `limit()` and `offset()` methods.

```php
<?php

$select
    ->from('co_invoices')
    ->limit(10)
;

// SELECT * FROM co_invoices
//  LIMIT 10

$select
    ->from('co_invoices')
    ->limit(10)
    ->offset(50)
;

// SELECT * FROM co_invoices
//  LIMIT 10 OFFSET 50
```

**Pagination**

To limit by "pages", calculate the offset from the number of the page:

```php
<?php

$page    = 5;
$perPage = 10;

$select
    ->from('co_invoices')
    ->limit($perPage)
    ->offset(($page - 1) * $perPage)
;

// SELECT * FROM co_invoices
//  LIMIT 10 OFFSET 40
```

##### `DISTINCT`

You can set the `DISTINCT` clause as follows:

```php
<?php

$select
    ->distinct()
    ->from('co_invoices')
    ->columns(
        [
            'inv_id',
            'inc_cst_id'
        ]
    )
;

// SELECT DISTINCT inv_id, inc_cst_id
// FROM co_invoices
```

:::info[NOTE]
The method accepts an optional boolean parameter to enable (`true`) or disable (`false`) the flag.
:::

##### `FOR UPDATE`

You can set the `FOR UPDATE` clause as follows:

```php
<?php

$select
    ->from('co_invoices')
    ->forUpdate()
;

// SELECT * FROM co_invoices FOR UPDATE

$select
    ->from('co_invoices')
    ->forUpdate()
    ->forUpdate(false)
;

// SELECT * FROM co_invoices
```

:::info[NOTE]
The method accepts an optional boolean parameter to enable (`true`) or disable (`false`) the flag.
:::

##### Flags

You can set flags recognized by your database server using the `setFlag()` method. For example, you can set a MySQL `HIGH_PRIORITY` flag like so:

```php
<?php

$select
    ->from('co_invoices')
    ->setFlag('HIGH_PRIORITY')
;

// SELECT HIGH_PRIORITY * FROM co_invoices
```

##### `UNION`

To `UNION` or `UNION ALL` the current `Select` with a followup statement, call one the `union*()` methods:

```php
<?php

$select
    ->from('co_invoices')
    ->where('inv_id = 1')
    ->union()
    ->from('co_invoices')
    ->where('inv_id = 2')
    ->union()
    ->from('co_invoices')
    ->where('inv_id = 3')
;

// SELECT * FROM co_invoices WHERE inv_id = 1
// UNION
// SELECT * FROM co_invoices WHERE inv_id = 2
// UNION
// SELECT * FROM co_invoices WHERE inv_id = 3

$select
    ->from('co_invoices')
    ->where('inv_id = 1')
    ->unionAll()
    ->from('co_invoices')
    ->where('inv_id = 2')
;

// SELECT * FROM co_invoices WHERE inv_id = 1
// UNION ALL
// SELECT * FROM co_invoices WHERE inv_id = 2
```

#### Reset

The `Select` class exposes the `reset()` method, that allows you to reset the object to its original state and reuse it (e.g., to re-issue a statement to get a `COUNT(*)` without a `LIMIT`, to find the total number of rows to be paginated over). (Changed in 5.6) The method returns no value. Before 5.6, it returned the `Select` object.

(5.6+) Additionally, the following methods allow you to reset specific areas of the query. They return no value:

- `resetColumns()` - Resets the `columns`
- `resetFrom()` - Resets the `from`
- `resetWhere()` - Resets the `where`
- `resetGroupBy()` - Resets the `group by`
- `resetHaving()` - Resets the `having`
- `resetOrderBy()` - Resets the `order by`
- `resetLimit()` - Resets the `limit` and `offset`
- `resetFlags()` - Resets the `flags`

#### Subselect Objects

If you want to create a subselect, call the `subSelect()` method. When you are done building the subselect, give it an alias using the `asAlias()` method; the object itself can be used in the desired condition or expression. When used in the `FROM` condition, you will need to call the `getStatement()` method, to return the correct SQL statement back to the `Select` object.

(5.26+) `Insert`, `Update` and `Delete` also have the method `subSelect()`.

(Changed in 5.26) Always use `subSelect()` if the inner query has values. A `Select` that you make separately throws `Phalcon\DataMapper\Pdo\Exception\InnerSelectHasValues` if it has values, also in `join()` and `appendJoin()`. Before 5.26, the inner query used the values of the outer query.

```php
<?php

$select
    ->from(
        $select
            ->subSelect()
            ->columns(['inv_id'])
            ->from('co_invoices')
            ->asAlias('inv')
            ->getStatement()
    )
;

// SELECT *
// FROM (SELECT inv_id FROM co_invoices) AS inv
```

When we need to pass parameters, we can add them to the subselect.

```php
<?php

$invoiceId  = 1;
$maxInvoice = 100;
$select
    ->from(
        $select
            ->subSelect()
            ->columns(['inv_id'])
            ->from('co_invoices')
            ->where('inv_id > ', $invoiceId)
            ->asAlias('inv')
            ->getStatement()
    )
    ->where('inv_id <', $maxInvoice)
;

// SELECT *
// FROM (SELECT inv_id FROM co_invoices WHERE inv_id > __1__) AS inv
// WHERE inv_id < __2__
```

Subselects can be used also in `JOIN` and `WHERE` conditions as follows:

```php
<?php

$select
    ->from('co_invoices')
    ->join(
        'LEFT',
        $select
            ->subSelect()
            ->from('co_customers')
            ->asAlias('subAlias')
            ->getStatement(),
        'subAlias.cst_id = co_invoices.inv_cst_id'
    )
;

// SELECT * FROM co_invoices
//  LEFT JOIN (SELECT * FROM co_customers) AS subAlias
//  ON subAlias.cst_id = co_invoices.inv_cst_id
```

For `WHERE` in particular, you do not need to convert it to a string using `getStatement()`

```php
<?php

$customerId = 1;
$total      = 100.0;
$select
    ->columns(
        [
            'inv_id',
            'inv_total'
        ]
    )
    ->from('co_invoices')
    ->where(
        'inv_id IN ',
        $select
            ->subSelect()
            ->columns(
                [
                    'cst_inv_id',
                ]
            )
            ->from('co_customers')
            ->where('inv_total > ', $total)
    )
;

// SELECT inv_id, inv_total
// FROM co_invoices
// WHERE inv_id IN (SELECT cst_inv_id FROM co_customers WHERE inv_total > __1__)
```

### Update

#### Methods

```php
public function andWhere(
    string condition,
    mixed $value = null,
    int $type = -1
): Update
```

Sets a `AND` for a `WHERE` condition

```php
public function appendWhere(
    string $condition,
    mixed $value = null,
    int $type = -1
): Update
```

Concatenates to the most recent `WHERE` clause

```php
public function bindInline(mixed $value, int $type = -1): string
```

Binds a value inline

```php
public function bindValue(
    string $key,
    mixed $value,
    int $type = -1
): Update
```

Binds a value - auto-detects the type if necessary

```php
public function bindValues(array $values): Update
```

Binds an array of values

```php
public function column(
    string $column,
    mixed $value = null,
    int $type = -1
): Update
```

Sets a column for the `UPDATE` query

```php
public function columns(array $columns): Update
```

Mass sets columns and values for the `UPDATE`

```php
public function from(string $table): Update
```

Adds a table in the query

```php
public function getBindValues(): array
```

Returns all the bound values

```php
public function getStatement(): string
```

Returns the SQL statement

```php
public function hasColumns(): bool
```

Whether the query has columns or not

```php
public function limit(int $limit): Update
```

Sets the `LIMIT` clause

```php
public function offset(int $offset): Update
```

Sets the `OFFSET` clause

```php
public function orderBy(mixed $orderBy): Update
```

Sets the `ORDER BY`

```php
public function orWhere(
    string $condition,
    mixed $value = null,
    int $type = -1
): Update
```

Sets a `OR` for a `WHERE` condition

```php
public function perform()
```

Performs a statement in the connection

```php
public function quoteIdentifier(
    string $name,
    int $type = \PDO::PARAM_STR
): string
```

Quotes the identifier

```php
public function returning(array $columns): Update
```

Adds the `RETURNING` clause

```php
public function reset(): void
```

Resets the internal store

```php
public function resetColumns(): void
```

(5.6+) Resets the columns

```php
public function resetFlags(): void
```

(5.6+) Resets the flags

```php
public function resetFrom(): void
```

(5.6+) Resets the from

```php
public function resetGroupBy(): void
```

(5.6+) Resets the group by

```php
public function resetHaving(): void
```

(5.6+) Resets the having

```php
public function resetLimit(): void
```

(5.6+) Resets the limit and offset

```php
public function resetOrderBy(): void
```

(5.6+) Resets the order by

```php
public function resetWhere(): void
```

(5.6+) Resets the where

```php
public function set(string $column, mixed $value = null): Update
```

Sets a column = value condition

```php
public function setFlag(string $flag, bool $enable = true): void
```

Sets a flag for the query such as "DISTINCT"

```php
public function where(
    string $condition,
    mixed $value = null,
    int $type = -1
): Update
```

Sets a `WHERE` condition

```php
public function whereEquals(array $columnsValues): Update
```

Sets a `WHERE` condition with equality

```php
protected function addCondition(
    string $store,
    string $andor,
    string $condition,
    mixed $value = null,
    int $type = -1
): void
```

Appends a conditional

```php
protected function appendCondition(
    string $store,
    string $condition,
    mixed $value = null,
    int $type = -1
): void
```

Concatenates a conditional

```php
protected function buildBy(string $type): string
```

Builds a `BY` list

```php
protected function buildCondition(string $type): string
```

Builds the conditional string

```php
protected function buildFlags()
```

Builds the flags statement(s)

```php
protected function buildLimitEarly(): string
```

Builds the early `LIMIT` clause - MS SQLServer

```php
protected function buildLimit(): string
```

Builds the `LIMIT` clause

```php
protected function buildLimitCommon(): string
```

Builds the `LIMIT` clause for all drivers

```php
protected function buildLimitSqlsrv(): string
```

Builds the `LIMIT` clause for MSSQLServer

```php
protected function buildReturning(): string
```

Builds the `RETURNING` clause

```php
protected function indent(array collection, string glue = ""): string
```

Indents a collection

```php
protected function processValue(string $store, mixed $data): void
```

Processes a value (array or string) and merges it with the store

#### Activation

To instantiate a [Phalcon\DataMapper\Query\Update][datamapper-query-update] builder, you can use the [Phalcon\DataMapper\Query\QueryFactory][datamapper-query-queryfactory] with a [Phalcon\DataMapper\Pdo\Connection][datamapper-pdo-connection].

```php
<?php

use Phalcon\DataMapper\Pdo\Connection;
use Phalcon\DataMapper\Query\QueryFactory;

$host     = '127.0.0.1';
$database = 'phalon_test';
$charset  = 'utf8mb4';
$port     = 3306;
$username = 'phalcon';
$password = 'secret';

$dsn = sprintf(
    "mysql:host=%s;dbname=%s;charset=%s;port=%s",
    $host,
    $database,
    $charset,
    $port
);

$connection = new Connection($dsn, $username, $password);
$factory    = new QueryFactory();
$insert     = $factory->newUpdate($connection);
```

#### Build

The `table()` method is used to specify the table to insert data to.

```php
$update
    ->table('co_invoices');

$update->perform();
// UPDATE co_invoices
```

##### Columns

You can use the `column()` method to set a new value to a particular column.

```php
$update
    ->table('co_invoices');
    ->column('inv_cst_id', 2)
    ->column('inv_total', 100.12);
    ->column('inv_status_flag', 0, PDO::PARAM_BOOL)
;

$update->perform();
// UPDATE co_invoices
// SET  inv_cst_id = :inv_cst_id,
//      inv_total = :inv_total,
//      inv_status_flag = :inv_status_flag
```

:::info[NOTE]
The PDO parameter type will be automatically set for `strings`, `integers`, `floats` and `nulls`. You can utilize the third parameter of `column()` to set the desired type.
:::

Instead of calling the `column()` method multiple times, you can always call `columns()` with an array, where the array keys are the field names and the array values are the desired values to update.

```php
$update
    ->table('co_invoices');
    ->columns(
        [
            'inv_cst_id'      => 2,
            'inv_total'       => 100.12,
            'inv_status_flag' => 0,
        ]
    )
;

$update->perform();
// UPDATE co_invoices
// SET  inv_cst_id = :inv_cst_id,
//      inv_total = :inv_total,
//      inv_status_flag = :inv_status_flag
```

:::warning[WARNING]
Using the `columns()` method you are not able to set the type of each parameter.
:::

#### WHERE

The `WHERE` methods for the `UPDATE` work exactly the same as the ones for `Select`

##### ORDER BY

Certain databases (in particular MySQL) accept `ORDER BY` on a delete. You can use the `orderBy()` to specify it.

```php
$update
    ->table('co_invoices');
    ->columns(
        [
            'inv_cst_id'      => 2,
            'inv_total'       => 100.12,
            'inv_status_flag' => 0,
        ]
    )
    ->where('inv_cst_id = ', 1)
    ->orderBy('inv_id')
;

$update->perform();

// UPDATE co_invoices
// SET  inv_cst_id = :inv_cst_id,
//      inv_total = :inv_total,
//      inv_status_flag = :inv_status_flag
// WHERE inv_cst_id = 1
// ORDER BY inv_id
```

##### LIMIT/OFFSET

Certain databases (MySQL, SQLite) accept a `LIMIT` and/or `OFFSET` clause. You can use the `limit()` and `offset()` methods to specify them.

```php
$update
    ->table('co_invoices');
    ->columns(
        [
            'inv_cst_id'      => 2,
            'inv_total'       => 100.12,
            'inv_status_flag' => 0,
        ]
    )
    ->where('inv_cst_id = ', 1)
    ->orderBy('inv_id')
    ->limit(10)
    ->offset(40)
;

$update->perform();

// UPDATE co_invoices
// SET  inv_cst_id = :inv_cst_id,
//      inv_total = :inv_total,
//      inv_status_flag = :inv_status_flag
// WHERE inv_cst_id = 1
// ORDER BY inv_id
// LIMIT 10 OFFSET 40
```

##### RETURNING

Some databases (notably PostgreSQL) recognize a `RETURNING` clause. You can use the `returning()` method to do so, passing an array of fields to be returned.

```php
$update
    ->table('co_invoices');
    ->columns(
        [
            'inv_cst_id'      => 2,
            'inv_total'       => 100.12,
            'inv_status_flag' => 0,
        ]
    )
    ->where('inv_cst_id = ', 1)
    ->orderBy('inv_id')
    ->limit(10)
    ->offset(40)
    ->returning(['inv_id', 'inv_cst_id'])
;

$update->perform();

// UPDATE co_invoices
// SET  inv_cst_id = :inv_cst_id,
//      inv_total = :inv_total,
//      inv_status_flag = :inv_status_flag
// WHERE inv_cst_id = 1
// ORDER BY inv_id
// RETURNING inv_id, inv_cst_id
```

##### Flags

You can set flags recognized by your database server using the `setFlag()` method. For example, you can set a MySQL `LOW_PRIORITY` flag as follows:

```php
$update
    ->table('co_invoices');
    ->columns(
        [
            'inv_cst_id'      => 2,
            'inv_total'       => 100.12,
            'inv_status_flag' => 0,
        ]
    )
    ->where('inv_cst_id = ', 1)
    ->orderBy('inv_id')
    ->limit(10)
    ->offset(40)
    ->returning(['inv_id', 'inv_cst_id'])
    ->setFlag('LOW_PRIORITY')
;

$update->perform();

// UPDATE LOW_PRIORITY co_invoices
// SET  inv_cst_id = :inv_cst_id,
//      inv_total = :inv_total,
//      inv_status_flag = :inv_status_flag
// WHERE inv_cst_id = 1
// ORDER BY inv_id
// RETURNING inv_id, inv_cst_id
```

## Exceptions

To catch only exceptions of the [Phalcon\DataMapper\Pdo][datamapper-pdo-connection] component, use the class `Phalcon\DataMapper\Pdo\Exception\Exception`. This `catch` block does not catch the exception for a driver that is not supported, which has the native type `\InvalidArgumentException`, or for a method that does not exist, which has the native type `\BadMethodCallException`.

### Granular Exceptions

The component raises granular exceptions so callers can catch a specific failure mode. Existing `catch (Phalcon\DataMapper\Pdo\Exception\Exception $e)` blocks continue to catch the subclasses of `Phalcon\DataMapper\Pdo\Exception\Exception`. They do not catch `DriverNotSupported`, `UnknownDriverMethod` and `UnknownQueryMethod`, which extend native PHP exceptions.

| Class | Parent | Thrown when |
| - | - | - |
| `Phalcon\DataMapper\Pdo\Exception\CannotDisconnect` | `Phalcon\DataMapper\Pdo\Exception\Exception` | A connection cannot disconnect because its PDO instance was created outside and then injected. |
| `Phalcon\DataMapper\Pdo\Exception\ConnectionNotFound` | `Phalcon\DataMapper\Pdo\Exception\Exception` | The connection locator is asked for a connection under a name that is not registered. |
| `Phalcon\DataMapper\Pdo\Exception\DriverNotSupported` (5.14+) | `\InvalidArgumentException` | A DSN names a driver other than `mysql`, `pgsql`, `sqlite` and `mssql`. |
| `Phalcon\DataMapper\Pdo\Exception\InnerSelectHasValues` (5.26+) | `Phalcon\DataMapper\Pdo\Exception\Exception` | A condition gets a `Select` that has its own values and does not come from `subSelect()`. |
| `Phalcon\DataMapper\Pdo\Exception\OperationCancelled` (5.19+) | `Phalcon\DataMapper\Pdo\Exception\Exception` | A listener canceled one of the cancellable `before*` events, so the operation did not run. |
| `Phalcon\DataMapper\Pdo\Exception\UnknownDriverMethod` (5.14+) | `\BadMethodCallException` | A magic method call targets a driver method that does not exist on the PDO connection. |
| `Phalcon\DataMapper\Pdo\Exception\UnknownQueryMethod` (5.14+) | `\BadMethodCallException` | A `Query\Select` magic call routes to a method that the underlying query builder does not expose. |

[atlasphp]: https://github.com/atlasphp
[auraphp]: https://github.com/auraphp
[datamapper]: https://martinfowler.com/eaaCatalog/dataMapper.html
[datamapper-pdo-connection]: https://docs.phalcon.io/5/api/phalcon_datamapper/#datamapperpdoconnection
[datamapper-pdo-connection-abstractconnection]: https://docs.phalcon.io/5/api/phalcon_datamapper/#datamapperpdoconnectionabstractconnection
[datamapper-pdo-connection-connectioninterface]: https://docs.phalcon.io/5/api/phalcon_datamapper/#datamapperpdoconnectionconnectioninterface
[datamapper-pdo-connection-decorated]: https://docs.phalcon.io/5/api/phalcon_datamapper/#datamapperpdoconnectiondecorated
[datamapper-pdo-connection-pdointerface]: https://docs.phalcon.io/5/api/phalcon_datamapper/#datamapperpdoconnectionpdointerface
[datamapper-pdo-connectionlocator]: https://docs.phalcon.io/5/api/phalcon_datamapper/#datamapperpdoconnectionlocator
[datamapper-pdo-connectionlocatorinterface]: https://docs.phalcon.io/5/api/phalcon_datamapper/#datamapperpdoconnectionlocatorinterface
[datamapper-pdo-events]: https://docs.phalcon.io/5/api/phalcon_datamapper/#datamapperpdoevents
[datamapper-pdo-exception-cannotdisconnect]: https://docs.phalcon.io/5/api/phalcon_datamapper/#datamapperpdoexceptioncannotdisconnect
[datamapper-pdo-exception-connectionnotfound]: https://docs.phalcon.io/5/api/phalcon_datamapper/#datamapperpdoexceptionconnectionnotfound
[datamapper-pdo-exception-exception]: https://docs.phalcon.io/5/api/phalcon_datamapper/#datamapperpdoexceptionexception
[datamapper-pdo-exception-operationcancelled]: https://docs.phalcon.io/5/api/phalcon_datamapper/#datamapperpdoexceptionoperationcancelled
[datamapper-pdo-profiler-memorylogger]: https://docs.phalcon.io/5/api/phalcon_datamapper/#datamapperpdoprofilermemorylogger
[datamapper-pdo-profiler-profiler]: https://docs.phalcon.io/5/api/phalcon_datamapper/#datamapperpdoprofilerprofiler
[datamapper-pdo-profiler-profilerinterface]: https://docs.phalcon.io/5/api/phalcon_datamapper/#datamapperpdoprofilerprofilerinterface
[datamapper-query-abstractconditions]: https://docs.phalcon.io/5/api/phalcon_datamapper/#datamapperqueryabstractconditions
[datamapper-query-abstractquery]: https://docs.phalcon.io/5/api/phalcon_datamapper/#datamapperqueryabstractquery
[datamapper-query-bind]: https://docs.phalcon.io/5/api/phalcon_datamapper/#datamapperquerybind
[datamapper-query-delete]: https://docs.phalcon.io/5/api/phalcon_datamapper/#datamapperquerydelete
[datamapper-query-insert]: https://docs.phalcon.io/5/api/phalcon_datamapper/#datamapperqueryinsert
[datamapper-query-queryfactory]: https://docs.phalcon.io/5/api/phalcon_datamapper/#datamapperqueryqueryfactory
[datamapper-query-select]: https://docs.phalcon.io/5/api/phalcon_datamapper/#datamapperqueryselect
[datamapper-query-update]: https://docs.phalcon.io/5/api/phalcon_datamapper/#datamapperqueryupdate
[eaa]: https://martinfowler.com/books/eaa.html
[events-manager]: https://docs.phalcon.io/5/api/phalcon_events/#eventsmanager
[logger]: https://docs.phalcon.io/5/logger/

Source: https://docs.phalcon.io/5/datamapper/index.mdx
