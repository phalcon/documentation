---
title: "Dependency Injection Container (PSR-11)"
version: "4.2"
---

> Documentation Index
> Fetch the complete documentation index at: https://docs.phalcon.io/llms.txt
> Use this file to discover all available pages before exploring further.

# Dependency Injection Container (PSR-11)

## Overview
[Phalcon\Container][container] is an implementation of the [PSR-11][psr-11] Container interface as defined by [PHP-FIG][php-fig].

![](https://docs.phalcon.io/assets/images/implements-psr--11-blue.svg)

This component aids with receiving and setting services in the DI container

:::warning[NOTE]
[Phalcon\Container][container] is not a _real_ implementation of [PSR-11][psr-11]. For now it acts as a proxy to the [Phalcon\Di](https://docs.phalcon.io/4.2/di/) container. In future versions, we will implement this component fully and it will replace the current Dependency Injection container.
:::

## Activation
To set the container up, you first need to have a [Phalcon\Di](https://docs.phalcon.io/4.2/di/) object already set up.

```php
<?php

use Phalcon\Di\FactoryDefault;
use Phalcon\Container;

$default   = new FactoryDefault();
$container = new Container($default);

$request = $container->get('request');
```

[php-fig]: https://www.php-fig.org/
[psr-11]: https://www.php-fig.org/psr/psr-11/
[container]: https://docs.phalcon.io/4.2/api/phalcon_container/#container

Source: https://docs.phalcon.io/4.2/container/index.mdx
