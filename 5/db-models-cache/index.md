---
title: "Model Caching"
version: "5"
---

> Documentation Index
> Fetch the complete documentation index at: https://docs.phalcon.io/llms.txt
> Use this file to discover all available pages before exploring further.

# Model Caching

## Overview

In most applications, there is data that changes infrequently. One of the most common bottlenecks in terms of performance is accessing data from a database. We first have a layer of complexity that allows PHP to communicate with the database, and then we have the layer of complexity and potential bottleneck within the database itself when trying to analyze the query sent and return the data back (especially when the query contains multiple joins and group statements).

Implementing some layers of caching reduces the number of connections and lookups to your database. This will ensure that data is queried from the database only when absolutely necessary. This article showcases some areas in which caching could increase performance.

## Resultsets

A well-established technique to avoid querying the database in every request, is to cache resultsets that do not change frequently, using a system with faster access (usually memory).

When [Phalcon\Mvc\Model][mvc-model] requires a service to cache resultsets, it will request it from the Dependency Injection Container. The service name is called `modelsCache`. Phalcon offers a [cache][cache] component that can store any kind of data. Integrating this service with your code requires a [Cache][cache] object.

```php
<?php

use Phalcon\Cache\Cache;
use Phalcon\Cache\AdapterFactory;
use Phalcon\Di\FactoryDefault;
use Phalcon\Storage\SerializerFactory;

$container = new FactoryDefault();

$container->set(
    'modelsCache',
    function () {
        $serializerFactory = new SerializerFactory();
        $adapterFactory    = new AdapterFactory($serializerFactory);

        $options = [
            'defaultSerializer' => 'Php',
            'lifetime'          => 7200
        ];

        $adapter = $adapterFactory->newInstance('apcu', $options);

        return new Cache($adapter);
    }
);
```

:::warning[WARNING]
It is imperative to use a serializer that can properly serialize and unserialize objects without changing their state. `Php` and `Igbinary` are such serializers. `Json` will convert objects to `stdClass` and `Simple`/`Complex` resultsets will become arrays. Choosing a serializer that cannot store objects properly will produce errors when the cache is restored for your models.
:::

You have complete control over how you create and customize the cache component before registering it. You can check the [cache][cache] document for various options and customizations available when creating the cache component.

Once the cache component is properly set up, resultsets can be cached by using the `cache` element in the query commands for models such as `find`, `findFirst` etc.

```php
$invoices = Invoices::find();
```

Do not use cache

```php
$invoices = Invoices::find(
    [
        'cache' => [
            'key' => 'my-cache',
        ],
    ]
);
```

Cache this resultset using `my-cache` as the key. (Changed in 5.9) The results will expire in 7200 seconds, as set when setting the cache service. Before 5.9, they expired in 3600 seconds, and the lifetime of the service had no effect.

```php
$invoices = Invoices::find(
    [
        'cache' => [
            'key'      => 'my-cache',
            'lifetime' => 300,
        ],
    ]
);
```

Cache the resultset using `my-cache` as the key for 5 minutes.

```php
$invoices = Invoices::find(
    [
        'cache' => [
            'key'     => 'my-cache',
            'service' => 'cache',
        ],
    ]
);
```

Cache the resultset using `my-cache` as the key but now use the service `cache` from the DI container instead of the `modelsCache`

## Relationships

You can also cache resultsets that are returned by relationships.

```php
<?php

use MyApp\Models\Customers;
use MyApp\Models\Invoices;

$customer = Customers::findFirst(
    [
        'conditions' => 'cst_id = :cst_id:',
        'bind'       => [
            'cst_id' => 1,
        ],
    ]
);

$invoices = $customer->getRelated(
    'invoices',
    [
        'cache' => [
            'key'      => 'my-key',
            'lifetime' => 300,
        ]
    ]
);

$invoices = $customer->getInvoices(
    [
        'cache' => [
            'key'      => 'my-key',
            'lifetime' => 300,
        ]
    ]
);
```

In the above example, we call the `getRelated` method on a `Customer` model to retrieve the invoices from the `invoices` relationship. We also pass the array with the necessary options to cache the resultset for 5 minutes, using `my-key` as the key.

We can also use the magic method `getInvoices` which is `get` with the name of the relationship, in this case, `invoices`.

When a cached resultset needs to be invalidated, you can delete it from the cache using the key specified as seen above.

What results to cache and for how long will depend on the needs of your application. Resultsets that change frequently should not be cached, since the cache results will be invalidated quickly with subsequent changes to the underlying records that represent these resultsets.

:::info[NOTE]
Caching data comes with the cost of compiling and storing that data in the cache. You should always leverage that processing cost when formulating your caching strategy. What data is cached and for how long depends on the needs of your application.
:::

## Forcing Cache

Earlier we saw how [Phalcon\Mvc\Model][mvc-model] integrates with the caching component provided by the framework. To make a record/resultset cacheable we pass the key `cache` in the array of parameters:

```php
<?php

$invoices = Invoices::find(
    [
        'cache' => [
            'key'      => 'my-cache',
            'lifetime' => 300,
        ],
    ]
);
```

This gives us the freedom to cache specific queries, however, if we want to cache globally every query performed over the model, we can override the `find()`/`findFirst()` methods to force every query to be cached.

(Changed in 5.13) An override of `find()` must declare the return type `ResultsetInterface`. Before 5.13 (5.7 to 5.12), `find()` had no return type, and an override without the return type was also correct.

```php
<?php

use Phalcon\Mvc\Model;
use Phalcon\Mvc\Model\ResultsetInterface;

class Invoices extends Model
{
    public static function find($parameters = null): ResultsetInterface
    {
        $parameters = self::checkCacheParameters('find', $parameters);

        return parent::find($parameters);
    }

    public static function findFirst($parameters = null)
    {
        $parameters = self::checkCacheParameters('findFirst', $parameters);

        return parent::findFirst($parameters);
    }

    protected static function checkCacheParameters(
        string $method,
        $parameters = null
    ) {
        if (null !== $parameters) {
            if (true !== is_array($parameters)) {
                $parameters = [$parameters];
            }
    
            if (
                true !== isset($parameters['cache']) &&
                true !== isset($parameters['transaction'])
            ) {
                $parameters['cache'] = [
                    'key'      => self::generateCacheKey(
                        $method,
                        $parameters
                    ),
                    'lifetime' => 300,
                ];
            }
        }
        
        return $parameters;
    }

    protected static function generateCacheKey(
        string $method,
        array $parameters
    ): string {
        unset($parameters['di']);

        return sha1(
            serialize([static::class, $method, $parameters])
        );
    }
}
```

The key of this example is a hash, because the parameters have characters that are not permitted in a key, for example `:`. The hash also contains the name of the class and of the method. Without them, two models, or `find()` and `findFirst()`, get the same key for the same parameters.

A relation adds the container to the parameters, in the element `di`. The key does not contain this element, because `serialize()` cannot store the container. The other parameters must be values that `serialize()` accepts, thus no closures. The example does not use the cache for a query with the parameter `transaction`.

Accessing the database is several times slower than calculating a cache key. You're free to implement any key generation strategy you find to better for your needs. Note that a good key avoids collisions as much as possible - meaning that different keys should return unrelated records.

This gives you full control over how the cache should be implemented for each model. If this strategy is common to several models you can create a base class that can be extended by your models or not:

```php
<?php

namespace MyApp\Models;

use Phalcon\Mvc\Model;
use Phalcon\Mvc\Model\ResultsetInterface;

abstract class AbstractCacheable extends Model
{
    public static function find($parameters = null): ResultsetInterface
    {
        $parameters = self::checkCacheParameters('find', $parameters);

        return parent::find($parameters);
    }

    public static function findFirst($parameters = null)
    {
        $parameters = self::checkCacheParameters('findFirst', $parameters);

        return parent::findFirst($parameters);
    }

    protected static function checkCacheParameters(
        string $method,
        $parameters = null
    ) {
        if (null !== $parameters) {
            if (true !== is_array($parameters)) {
                $parameters = [$parameters];
            }
    
            if (
                true !== isset($parameters['cache']) &&
                true !== isset($parameters['transaction'])
            ) {
                $parameters['cache'] = [
                    'key'      => self::generateCacheKey(
                        $method,
                        $parameters
                    ),
                    'lifetime' => 300,
                ];
            }
        }
        
        return $parameters;
    }

    protected static function generateCacheKey(
        string $method,
        array $parameters
    ): string {
        unset($parameters['di']);

        return sha1(
            serialize([static::class, $method, $parameters])
        );
    }
}
```

Then you can use this abstract class to models that you need to be cachable and the Phalcon model to the ones you do not.

```php
<?php

namespace MyApp\Models;

use MyApp\Models\AbstractCacheable;

class Invoices extends AbstractCacheable
{

}
```

## PHQL Queries

Regardless of the syntax we used to create them, all queries in the ORM are handled internally using [PHQL][db-phql]. This language gives you much more freedom to create all kinds of queries. Of course, these queries can be cached:

```php
<?php

$phql  = 'SELECT * FROM Customers WHERE cst_id = :cst_id:';
$query = $this
    ->modelsManager
    ->createQuery($phql)
;

$query->cache(
    [
        'key'      => 'customers-1',
        'lifetime' => 300,
    ]
);

$invoice = $query->execute(
    [
        'cst_id' => 1,
    ]
);
```

Some queries give a `Phalcon\Mvc\Model\Resultset\Complex`: a query that selects two or more complete models (`i.*, c.*`), a complete model and a column (`i.*, c.cst_name`), or an expression with no alias (`COUNT(*)`).

(Changed in 5.21) A loop on a `Complex` resultset gives all the rows, also when the resultset comes from the cache. Before 5.21 (5.18 to 5.20), a loop on a `Complex` resultset from the cache gave no rows.

## Reusable Relationships

Some models may have relationships with other models. This allows us to check the records that relate to instances in memory:

```php
<?php

use MyApp\Models\Invoices;

$invoice = Invoices::findFirst(
    [
        'conditions' => 'inv_id = :inv_id:',
        'bind'       => [
            'inv_id' => 1,
        ],
    ]
);

$customer = $invoice->customer;

echo $customer->cst_name, PHP_EOL;
```

The above example is very simple. It finds the invoice with `inv_id = 1` and then uses the relationship `customer` to retrieve the related record in the `Customers` model. After that, we print the name of the customer.

This also applies if we retrieve a customer and want to show the invoices that they have:

```php
<?php

use MyApp\Models\Invoices;

$invoices = Invoices::find();

foreach ($invoices as $invoice) {
    // SELECT * FROM co_customers WHERE cst_id = ?;
    $customer = $invoice->customer;

    echo $customer->cst_name, PHP_EOL;
}
```

A customer can have more than one invoice. Therefore, in this example, the same customer record could be unnecessarily queried several times. To avoid this, we can set the relationship as `reusable`. This will instruct Phalcon to cache the related record in memory the first time it is accessed, and subsequent calls to the same record will return the data from the memory-cached entity.

```php
<?php

use MyApp\Models\Customers;
use Phalcon\Mvc\Model;

class Invoices extends Model
{
    public function initialize()
    {
        $this->belongsTo(
            'inv_cst_id',
            Customers::class,
            'cst_id',
            [
                'reusable' => true,
            ]
        );
    }
}
```

Note that this type of cache works in memory only, this means that cached data are released when the request is terminated. (Changed in 5.12) A successful `save()` or `delete()` of any model also clears this cache. Before 5.12, `save()` did not clear it. Before 5.3, `delete()` also did not clear it.

:::danger[DANGER]
The above example is **for demonstration only** and should not be used in your code because it introduces the [N+1][n-1] problem
:::

### Stable Reusable Cache Keys

(5.13+)

By default, the reusable cache makes its key from the related model, the values of the fields of the relation, and the parameters of the call. Two PHP instances of the same database row get the same key.

A model can supply its own key by implementing `Phalcon\Contracts\Mvc\Model\Relation\CacheKeyProvider`:

```php
<?php

use Phalcon\Contracts\Mvc\Model\Relation\CacheKeyProvider;
use Phalcon\Mvc\Model;

class Invoices extends Model implements CacheKeyProvider
{
    public function initialize()
    {
        $this->belongsTo(
            'inv_cst_id',
            Customers::class,
            'cst_id',
            [
                'alias'    => 'customer',
                'reusable' => true,
            ]
        );
    }

    public function getUniqueKey(): string
    {
        return 'invoices.customer:' . $this->inv_cst_id;
    }
}
```

When the related-record lookup runs through the reusable cache and the source model implements this contract, the return value of `getUniqueKey()` is used as the full cache key. All the PHP instances that return the same key share the same reusable record cache entry.

:::warning[WARNING]
The key replaces the full default key. With a key that is not sufficient, the cache returns the wrong records, and there is no error. Obey these rules:

- The keys of all the models are in the same cache. Thus the key must contain the name of the model and of the relation.
- The key must contain the values of all the fields of the relation (`inv_cst_id` in the example). The primary key of the model is not sufficient: it has no value before you save the model, and the fields of the relation can change.
- Implement this contract only in a model with one reusable relation, and only if the `params` option of this relation is not a closure. Call this relation without parameters, and do not call its `count` method (for example, `countCustomer()`).
:::

## Related Records

When a related record is queried, the ORM internally builds the appropriate condition and gets the required records using `find()`/`findFirst()` in the target model according to the following table:

| Type       | Method        | Description                                                     |
|------------|---------------|-----------------------------------------------------------------|
| Belongs-To | `findFirst()` | Returns a model instance of the related record directly         |
| Has-One    | `findFirst()` | Returns a model instance of the related record directly         |
| Has-Many   | `find()`      | Returns a collection of model instances of the referenced model |

This means that when you get a related record you could intercept how the data is obtained by implementing the corresponding method:

```php
<?php

use MyApp\Models\Invoices;

$invoice = Invoices::findFirst(
    [
        'conditions' => 'inv_id = :inv_id:',
        'bind'       => [
            'inv_id' => 1,
        ],
    ]
);

// Customers::findFirst('...');
$customer = $invoice->customer;               

// The same object, without a new query
$customer = $invoice->getCustomer();

// The same object, without a new query
$customer = $invoice->getRelated('customer');
```

(Changed in 5.12) The model instance keeps the related record until a successful `save()` or `delete()` of this instance, thus only the first of these calls uses the `findFirst()` method of the `Customers` model. Before 5.12, each of them used it.

Additionally, we could replace the `findFirst()` method in the `Customers` model and implement the cache that is most appropriate for our application needs:

```php
<?php

use Phalcon\Mvc\Model;

class Customers extends Model
{
    public static function findFirst($parameters = null)
    {
        // ...
    }
}
```

## Related Records Recursively

In this scenario, we assume that every time we query a resultset, we also retrieve their associated records. Imagine this as a form of eager loading. If we store the records found, together with their related entities, in some instances, we could reduce the overhead required to get all entities:

```php
<?php

use Phalcon\Di\Di;
use Phalcon\Mvc\Model;

class Invoices extends Model
{
    public function initialize()
    {
        $this->belongsTo(
            'inv_cst_id',
            Customers::class,
            'cst_id',
            [
                'alias'    => 'customer',
                'reusable' => true,
            ]
        );
    }

    public static function findWithCustomers(array $parameters = []): array
    {
        $cacheKey = self::generateCacheKey($parameters);
        $results  = self::cacheGet($cacheKey);

        if (true === is_array($results)) {
            return $results;
        }

        $results = [];

        $invoices = self::find($parameters);

        foreach ($invoices as $invoice) {
            $results[] = [
                'invoice'  => $invoice,
                'customer' => $invoice->getRelated('customer'),
            ];
        }

        self::cacheSet($cacheKey, $results);

        return $results;
    }

    protected static function cacheGet($cacheKey)
    {
        $cache = Di::getDefault()->get('modelsCache');
        
        return $cache->get($cacheKey);
    }

    protected static function cacheSet($cacheKey, $results)
    {
        $cache = Di::getDefault()->get('modelsCache');
        
        return $cache->set($cacheKey, $results);
    }

    protected static function generateCacheKey(array $parameters): string
    {
        return sha1(
            serialize([static::class, $parameters])
        );
    }
}
```

The example has a new method, because `find()` must return a resultset. The method loops through the resultset and gets the related `Customers` record of each invoice. The array keeps the two records together, because the cache does not store the related records of a model. Once the operation is completed, the whole array is stored in the cache. Any subsequent call to `findWithCustomers()` with the same parameters will use the cached array without hitting the database.

:::warning[WARNING]
You need to ensure that you have a strategy to invalidate the cache when the underlying records in the database change so that you always get the correct data with your queries.
:::

The above can also be performed using PHQL:

```php
<?php

use Phalcon\Di\Di;
use Phalcon\Mvc\Model;

class Invoices extends Model
{
    public function initialize()
    {
        $this->belongsTo(
            'inv_cst_id',
            Customers::class,
            'cst_id',
            [
                'reusable' => true,
            ]
        );
    }

    public function getInvoicesCustomers(string $conditions, array $params = [])
    {
        $phql = 'SELECT Invoices.*, Customers.* '
              . 'FROM Invoices '
              . 'JOIN Customers '
              . 'WHERE ' . $conditions;

        $query = $this
            ->getModelsManager()
            ->createQuery($phql)
        ;

        $query->cache(
            [
                'key'      => self::generateCacheKey(
                    $conditions, 
                    $params
                ),
                'lifetime' => 300,
            ]
        );

        return $query->execute($params);
    }

    protected static function generateCacheKey(
        string $conditions,
        array $params
    ): string {
        return sha1(
            serialize([static::class, $conditions, $params])
        );
    }
}
```

## Conditions

One of the strategies that we can employ is conditional caching. Since each cache back end has its strengths and weaknesses, we could decide that the cache backend would be determined by the value of the primary key of the model we are accessing:

| Type          | Cache Backend |
|---------------|---------------|
| 1 - 10000     | redis1        |
| 10000 - 20000 | redis2        |
| > 20000       | redis3        |

The easiest way to achieve this is by adding a static method to the model that selects the right cache to be used:

```php
<?php

use Phalcon\Mvc\Model;

class Invoices extends Model
{
    public static function queryCache(int $initial, int $final)
    {
        if ($initial >= 1 && $final < 10000) {
            $service = 'redis1';
        } elseif ($initial >= 10000 && $final <= 20000) {
            $service = 'redis2';
        } else {
            $service = 'redis3';
        }

        return self::find(
            [
                'id >= ' . $initial . ' AND id <= ' . $final,
                'cache' => [
                    'key'     => 'invoices-' . $initial . '-' . $final,
                    'service' => $service,
                ],
            ]
        );
    }
}
```

This approach solves the problem, however, if we want to add other parameters such as orders or conditions we would have to create a more complicated method. Additionally, this method does not work if the data is obtained using related records or a `find()`/`findFirst()`:

```php
<?php

$invoices = Invoices::find('id < 1000');
$invoices = Invoices::find("id > 100 AND type = 'A'");
$invoices = Invoices::find("(id > 100 AND type = 'A') AND id < 2000");
$invoices = Invoices::find(
    [
        "(id > ?0 AND type = 'A') AND id < ?1",
        'bind'  => [100, 2000],
        'order' => 'type',
    ]
);
```

To achieve this we need to intercept the intermediate representation (IR) generated by the PHQL parser and customize the cache accordingly:

The first task is to create a custom builder, so we can generate a totally customized query:

```php
<?php

namespace MyApp\Components;

use Phalcon\Mvc\Model\Query\Builder as QueryBuilder;
use Phalcon\Mvc\Model\QueryInterface;

class CustomQueryBuilder extends QueryBuilder
{
    public function getQuery(): QueryInterface
    {
        $query = new CustomQuery(
            $this->getPhql()
        );

        $query->setDI(
            $this->getDI()
        );
        
        if (true === is_array($this->bindParams)) {
            $query->setBindParams(
                $this->bindParams
            );
        }

        if (true === is_array($this->bindTypes)) {
            $query->setBindTypes(
                $this->bindTypes
            );
        }

        if (true === is_bool($this->sharedLock)) {
            $query->setSharedLock(
                $this->sharedLock
            );
        }

        return $query;
    }
}
```

Instead of directly returning a [Phalcon\Mvc\Model\Query][mvc-model-query], our custom builder returns a `CustomQuery` instance:

```php
<?php

namespace MyApp\Components;

use MyApp\Components\CustomNodeVisitor;
use Phalcon\Mvc\Model\Query as ModelQuery;

class CustomQuery extends ModelQuery
{
    public function execute(array $bindParams = [], array $bindTypes = [])
    {
        $ir     = $this->parse();
        $params = $this->getBindParams() + $bindParams;

        if (
            true === isset($ir['where']) &&
            true !== isset($ir['forUpdate']) &&
            true !== $this->sharedLock
        ) {
            $visitor = new CustomNodeVisitor($params);
            $visitor->visit(
                $ir['where']
            );

            $this->cache(
                [
                    'key'      => sha1(
                        serialize([$this->phql, $params])
                    ),
                    'lifetime' => 300,
                    'service'  => $this->getCacheService(
                        $visitor->getInitial(),
                        $visitor->getFinal()
                    ),
                ]
            );
        }

        return parent::execute($bindParams, $bindTypes);
    }

    protected function getCacheService(int $initial, int $final): string
    {
        if ($final < 10000) {
            return 'redis1';
        }

        if ($initial >= 10000 && $final <= 20000) {
            return 'redis2';
        }

        return 'redis3';
    }
}
```

In the above code snippet, we call the `parse()` method from the [Phalcon\Mvc\Model\Query][mvc-model-query] in order to get the intermediate representation of the PHQL query itself. We then ensure that we process all the parameters (if passed). Then we check if there are any conditions supplied in the `where` element of the intermediate representation. A query with a lock (`for_update` or `shared_lock`) does not use the cache, because it must read and lock the records in the database. The fields in the conditions can have an `order` also. We will need to recursively check the conditions tree to find the information that we are looking for.

We are using the `CustomNodeVisitor` helper that recursively checks the conditions looking for fields that will return the range to be used in the cache. The helper reads the conditions from left to right, and keeps the last field and the last operator. For each value that follows, it changes the range if the field is `id`.

Lastly, `cache()` receives the key and the service of the selected cache. The method `execute()` of the parent class checks if this cache has data and returns it. Alternatively, it executes the query and then stores the results in the cache prior to returning it back.

```php
<?php

namespace MyApp\Components;

class CustomNodeVisitor
{
    protected $field = '';

    protected $final = 25000;

    protected $initial = 1;

    protected $operator = '';

    protected $params = [];

    public function __construct(array $params)
    {
        $this->params = $params;
    }

    public function getInitial(): int
    {
        return $this->initial;
    }

    public function getFinal(): int
    {
        return $this->final;
    }

    public function visit(array $node): void
    {
        switch ($node['type']) {
            case 'binary-op':
                $this->visit($node['left']);

                $this->operator = $node['op'];

                $this->visit($node['right']);

                break;

            case 'parentheses':
                $this->visit($node['left']);

                break;

            case 'qualified':
                $this->field = $node['name'];

                break;

            case 'literal':
                $this->setRange($node['value']);

                break;

            case 'placeholder':
                $this->setRange(
                    $this->params[substr($node['value'], 1)] ?? null
                );

                break;
        }
    }

    protected function setRange($value): void
    {
        if ($this->field !== 'id' || true !== is_numeric($value)) {
            return;
        }

        if (true === in_array($this->operator, ['>', '>=', '='], true)) {
            $this->initial = (int) $value;
        }

        if (true === in_array($this->operator, ['<', '<=', '='], true)) {
            $this->final = (int) $value;
        }
    }
}
```

The last task is to replace the `find` method in the `Invoices` model to use the classes we created:

```php
<?php

use MyApp\Components\CustomQueryBuilder;
use Phalcon\Mvc\Model;
use Phalcon\Mvc\Model\ResultsetInterface;

class Invoices extends Model
{
    public static function find($parameters = null): ResultsetInterface
    {
        if (true !== is_array($parameters)) {
            $parameters = [$parameters];
        }

        $builder = new CustomQueryBuilder($parameters);

        $builder->from(
            get_called_class()
        );

        $query = $builder->getQuery();

        if (isset($parameters['bind'])) {
            return $query->execute(
                $parameters['bind']
            );
        } else {
            return $query->execute();
        }
    }
}
```

## PHQL Execution Plan

As well as most modern database systems PHQL caches internally the execution plan, so that if the same statement is executed several times, PHQL reuses the previously generated plan improving performance. In order to take advantage of this feature, it is highly recommended to build all your SQL statements passing variable parameters as bound parameters:

```php
<?php

for ($i = 1; $i <= 10; $i++) {
    $phql = 'SELECT * FROM Invoices WHERE inv_id = ' . $i;

    $robots = $this
        ->modelsManager
        ->executeQuery($phql)
    ;

    // ...
}
```

In the above example, ten plans were generated increasing the memory usage and processing for the application. Rewriting the code above, to take advantage of bound parameters, reduces the processing required on the ORM and the database system:

```php
<?php

$phql = 'SELECT * FROM Invoices WHERE inv_id = ?0';

for ($i = 1; $i <= 10; $i++) {
    $robots = $this
        ->modelsManager
        ->executeQuery(
            $phql,
            [
                $i,
            ]
        )
    ;

    // ...
}
```

Performance can be also improved by reusing the PHQL query:

```php
<?php

$phql  = 'SELECT * FROM Invoices WHERE inv_id = ?0';
$query = $this
    ->modelsManager
    ->createQuery($phql)
;

for ($i = 1; $i <= 10; $i++) {
    $robots = $query->execute(
        [
            $i,
        ]
    );

    // ...
}
```

Execution plans for queries involving [prepared statements][prepared_statements] are also cached by most database systems reducing the overall execution time, also protecting your application against [SQL Injections][sql_injections].

[cache]: https://docs.phalcon.io/5/cache/
[db-phql]: https://docs.phalcon.io/5/db-phql/
[mvc-model]: https://docs.phalcon.io/5/api/phalcon_mvc/#mvcmodel
[mvc-model-query]: https://docs.phalcon.io/5/api/phalcon_mvc/#mvcmodelquery
[n-1]: https://leanpub.com/sn1php
[prepared_statements]: https://en.wikipedia.org/wiki/Prepared_statement
[sql_injections]: https://en.wikipedia.org/wiki/SQL_injection

Source: https://docs.phalcon.io/5/db-models-cache/index.mdx
