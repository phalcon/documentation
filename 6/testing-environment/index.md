---
title: "Testing Environment"
version: "6"
---

> Documentation Index
> Fetch the complete documentation index at: https://docs.phalcon.io/llms.txt
> Use this file to discover all available pages before exploring further.

# Testing Environment

## Overview

Phalcon v6 is written in PHP. Its source code is in the [phalcon/phalcon][phalcon] repository. The Phalcon v5 C extension, which is written in [Zephir][zephir], is in the [cphalcon][cphalcon] repository. This page shows how to set up the development environment for phalcon/phalcon, run the tests, and debug them.

## The Challenge

Building a feature-rich framework requires a development environment with many services. Validating the ORM across database adapters (`MySQL`, `MariaDB`, `PostgreSQL`, `SQLite`) requires the relevant PHP extensions and databases. Running the full test suite requires more still, such as Redis and Memcached. Add the range of supported PHP versions (8.1 through 8.6), and a local setup becomes involved.

## Solution

The development environment is built on Docker. A few commands bring up every service and PHP version needed to run the tests.

## Installation

Before you begin, install Docker. If you have not installed it yet, follow the instructions [here][docker_installation]. You will also need `docker compose`; installation details are [here][docker_compose].

## Running the Development Environment

**1. Fork the repository.** Fork the [phalcon/phalcon][phalcon] repository to your GitHub account. Navigate to the [phalcon/phalcon][phalcon] page and click the Fork button at the top right.

**2. Clone the fork.** Clone the forked repository to a directory of your choice. The example below assumes the GitHub account is `niden`; replace it with your own.

```bash
git clone git@github.com:niden/phalcon
```

**3. Build the environment.** Navigate to the `phalcon` folder and build the containers:

```bash
docker compose build
```

This may take some time, depending on your machine. It is not run frequently, only when the Dockerfiles change or you choose to rebuild.

## Starting the Environment

Once the containers are built, start the environment:

```bash
docker compose up -d
```

The command uses the `docker-compose.yml` file from the repository and runs the environment in the background, so your terminal stays free. To stop the environment:

```bash
docker compose down
```

## Service Networking

The service containers (databases, cache, queue) are not published to the host. They are reachable over the internal Compose network by their service name, for example `mysql`, `mariadb`, `postgres`, `redis`, `memcached`, and `beanstalkd`. You run the tests from inside a PHP development container, which reaches each service by that name. Because the services publish no host ports, you can run this environment alongside other projects without port collisions. Only the `phalcon-dev-8.1` container publishes a port (`9501`).

## Entering the Environment

The environment provides one container per supported PHP version:

```
phalcon-dev-8.1
phalcon-dev-8.2
phalcon-dev-8.3
phalcon-dev-8.4
phalcon-dev-8.5
phalcon-dev-8.6
```

To enter the PHP 8.1 container:

```bash
docker exec -it phalcon-dev-8.1 /bin/bash
```

You will be prompted with:

```bash
phalcon@phalcon-dev-81:/srv$
```

You are now inside the environment with the extensions and services available. To exit, type `exit`:

```bash
phalcon@phalcon-dev-81:/srv$ exit
```

## Aliases

The development containers define aliases in the `.bashrc` under `resources/docker/develop/`. The most useful ones:

| Alias | Command    |
|-------|------------|
| `g`   | `git`      |
| `h`   | `history`  |
| `l`   | `ls -lF`   |
| `la`  | `ls -laF`  |
| `ll`  | `ls -alF`  |

## Composer

Install the dependencies:

```bash
phalcon@phalcon-dev-81:/srv$ composer install
```

### Composer commands

Composer is configured to check and test the code. Run a command with:

```bash
composer <command>
```

For example:

```bash
# Run the code sniffer
composer cs
```

The test scripts run through [Talon][talon], the Phalcon test runner (see below):

| Command                   | Description                                             |
|---------------------------|---------------------------------------------------------|
| `analyze`                 | Run PHPStan static analysis                             |
| `cs`                      | Run CodeSniffer (`phpcs`)                               |
| `cs-fix`                  | Apply CodeSniffer fixes (`phpcbf`)                      |
| `cs-fixer`                | Run PHP CS Fixer (dry run)                              |
| `cs-fixer-fix`            | Apply PHP CS Fixer                                      |
| `infection`               | Run Infection mutation testing                          |
| `test-unit`               | Run the unit suite (`talon run unit`)                   |
| `test-unit-coverage`      | Run the unit suite with Clover and PHP coverage         |
| `test-unit-coverage-html` | Run the unit suite with an HTML coverage report         |
| `test-db-mariadb`         | Run the MariaDB database suite                          |
| `test-db-mysql`           | Run the MySQL database suite                            |
| `test-db-pgsql`           | Run the PostgreSQL database suite                       |
| `test-db-sqlite`          | Run the SQLite database suite                           |
| `test-db`                 | Run all database suites (mariadb, mysql, pgsql, sqlite) |
| `test-all`                | Run every suite                                         |

Each database suite also has a `-coverage` and a `-coverage-html` script, for example `test-db-mysql-coverage`. The coverage scripts write the reports to `tests/_output/`.

## Setup Databases

Create a `.env` file in the project root from the Docker template:

```bash
phalcon@phalcon-dev-81:/srv$ cp tests/support/_config/.env.docker .env
```

## Environment Variables

The test bootstrap (`tests/bootstrap.php`) loads the `.env` file from the project root. [Talon][talon] reads the connection settings of the databases and services from these variables. The Docker template (`tests/support/_config/.env.docker`) has the correct values for the Docker environment. Each host is the name of a service (see [Service Networking](#service-networking)).

To run the tests without Docker, copy `tests/support/_config/.env.default` instead. It uses `127.0.0.1` for each host. Change the values to match your local services.

| Prefix                | Variables                                            | Service       |
|-----------------------|------------------------------------------------------|---------------|
| `DATA_MYSQL_`         | `HOST`, `PORT`, `USER`, `PASS`, `NAME`, `CHARSET`    | MySQL         |
| `DATA_MARIADB_`       | `HOST`, `PORT`, `USER`, `PASS`, `NAME`, `CHARSET`    | MariaDB       |
| `DATA_POSTGRES_`      | `HOST`, `PORT`, `USER`, `PASS`, `NAME`, `SCHEMA`     | PostgreSQL    |
| `DATA_SQLITE_`        | `NAME` (the path of the database file)               | SQLite        |
| `DATA_REDIS_`         | `HOST`, `PORT`, `NAME` (the database index)          | Redis         |
| `DATA_REDIS_CLUSTER_` | `HOSTS` (a comma-separated `host:port` list), `AUTH` | Redis Cluster |
| `DATA_MEMCACHED_`     | `HOST`, `PORT`, `WEIGHT`                             | Memcached     |
| `DATA_BEANSTALKD_`    | `HOST`, `PORT`                                       | Beanstalkd    |

For example, `DATA_MYSQL_HOST` is the host of the MySQL server.

The `schema_*` variables are the settings of `talon schema`, which generates the schema files in `tests/support/assets/schema`. They are in `.env.default` and in `resources/.env.example`. See [Schema Fixtures][talon-schema].

Each database PHPUnit configuration in `resources/` sets three more variables:

- `driver`: the database of the suite (`mysql`, `mariadb`, `pgsql`, or `sqlite`)
- `dump_file`: the schema folder that Talon loads into the database, for example `tests/support/assets/schema/mysql`
- `initial_queries`: the SQL that runs when the connection opens (MySQL and MariaDB only)

## Testing with Talon

Phalcon runs its suites through [Talon][talon], the Phalcon test runner. Talon is a harness over PHPUnit: it applies the suite configuration and runs the tests. In this repository, the tests run against the PHP source code in `src/`. The same runner is used across the Phalcon projects, on both the v5 C extension and the v6 `phalcon/phalcon` package, and Talon uses whichever is present.

This repository has no `talon.php` file. Talon finds the suites from the PHPUnit configuration files in `resources/` (see [Suite discovery][talon-discovery]):

| Suite     | PHPUnit configuration           |
|-----------|---------------------------------|
| `unit`    | `resources/phpunit.xml.dist`    |
| `mariadb` | `resources/phpunit.mariadb.xml` |
| `mysql`   | `resources/phpunit.mysql.xml`   |
| `pgsql`   | `resources/phpunit.pgsql.xml`   |
| `sqlite`  | `resources/phpunit.sqlite.xml`  |

Run a suite directly with:

```bash
phalcon@phalcon-dev-81:/srv$ ./vendor/bin/talon run unit
```

The Composer scripts wrap these calls, so `composer test-unit` runs `talon run unit`. For the full Talon reference, see the [Talon][talon] site.

## Running Tests

### Unit

Run the unit suite:

```bash
phalcon@phalcon-dev-81:/srv$ composer test-unit
```

Run a subset by passing PHPUnit arguments after `--`:

```bash
# a single test method by name
phalcon@phalcon-dev-81:/srv$ ./vendor/bin/talon run unit -- --filter testSupportVersionGetPart

# a specific directory
phalcon@phalcon-dev-81:/srv$ ./vendor/bin/talon run unit -- tests/unit/<subdirectory>
```

### Database

Run the database suites:

```bash
phalcon@phalcon-dev-81:/srv$ composer test-db-mariadb
phalcon@phalcon-dev-81:/srv$ composer test-db-mysql
phalcon@phalcon-dev-81:/srv$ composer test-db-pgsql
phalcon@phalcon-dev-81:/srv$ composer test-db-sqlite
phalcon@phalcon-dev-81:/srv$ composer test-db
```

### Coverage

Generate Clover and PHP coverage reports for the unit suite:

```bash
phalcon@phalcon-dev-81:/srv$ composer test-unit-coverage
```

Generate an HTML coverage report in `tests/_output/coverage/`:

```bash
phalcon@phalcon-dev-81:/srv$ composer test-unit-coverage-html
```

## Repository Layout

The table shows the main folders and files of the repository.

| Path                 | Contents                                                                                  |
|----------------------|-------------------------------------------------------------------------------------------|
| `src/`               | The PHP source code                                                                       |
| `tests/unit/`        | The unit suite                                                                            |
| `tests/database/`    | The database suites                                                                       |
| `tests/support/`     | Test helpers, `.env` templates (`_config/`), database schemas (`assets/schema/`)          |
| `tests/benchmarks/`  | [PHPBench][phpbench] benchmarks                                                           |
| `resources/`         | PHPUnit, PHPStan, CodeSniffer, PHP CS Fixer, and Infection configuration, Dockerfile (`docker/`) |
| `bin/`               | Maintenance scripts, for example `bump-version.php`                                       |
| `.github/`           | CI workflows, issue templates, and the pull request template                              |
| `docker-compose.yml` | The development environment                                                               |
| `phpbench.json`      | The PHPBench configuration                                                                |
| `quill.php`          | The [Quill][quill] configuration for the API documentation                                |
| `CHANGELOG-6.0.md`   | The changelog                                                                             |

The folders in `src/` follow the namespaces (PSR-4). For example, `src/Acl/Adapter/Memory.php` contains the `Phalcon\Acl\Adapter\Memory` class. Most folders in `tests/unit/` have the same names as the folders in `src/`.

### Parser Packages

The PHQL, Volt, and annotations parsers are not in this repository. They are separate packages: [phalcon/phql][phql], [phalcon/volt][volt], and [phalcon/annotations][annotations]. Composer installs them as development dependencies. To change a parser, send the pull request to the repository of its package.

## Development

Open your editor and change the PHP files in `src/`. You do not have to compile anything. Then run the tests:

```bash
phalcon@phalcon-dev-81:/srv$ composer test-unit
```

The CI workflow runs CodeSniffer and PHPStan. Run them before you submit a pull request:

```bash
phalcon@phalcon-dev-81:/srv$ composer cs
phalcon@phalcon-dev-81:/srv$ composer analyze
```

## Debugging

The development containers have [Xdebug][xdebug]. The default mode is `coverage` (set in `resources/docker/develop/extra.ini`), which the coverage scripts use.

To debug a test step by step:

**1. Start your IDE.** Make the IDE listen for Xdebug connections on port `9003`. Map the `/srv` folder of the container to the folder of your clone.

**2. Run the test with the `debug` mode.** Run the command from your host:

```bash
docker exec phalcon-dev-8.1 php \
    -d xdebug.mode=debug \
    -d xdebug.client_host=host.docker.internal \
    -d xdebug.start_with_request=yes \
    vendor/bin/phpunit -c resources/phpunit.xml.dist --filter testSupportVersionGetPart
```

`host.docker.internal` is the address of your host. The `extra_hosts` setting in `docker-compose.yml` adds it to each development container. For a database test, use the PHPUnit configuration of the database, for example `resources/phpunit.mysql.xml`.

To debug the Phalcon v5 C extension, see the [Debugging][v5-debugging] section of the v5 testing environment page.

## Services

The available services are:

- Beanstalkd
- MariaDB
- Memcached
- MySQL
- PostgreSQL
- Redis (including a Redis Cluster)

Enabled PHP extensions include:

- apcu
- ctype
- curl
- dom
- fileinfo
- gd
- gettext
- gmp
- iconv
- igbinary
- imagick
- intl
- json
- mbstring
- memcached
- msgpack
- opcache
- openssl
- pcntl
- pdo
- pdo_mysql
- pdo_pgsql
- pdo_sqlite
- phar
- posix
- redis
- session
- simplexml
- sodium
- sqlite3
- tokenizer
- xdebug
- xml
- xmlreader
- xmlwriter
- yaml
- zip
- zlib

Database schema dumps are located under `tests/support/assets/schema`, in one folder for each database (`mysql`, `pgsql`, `sqlite`).

For questions, join the [Discord][discord] server or our [Discussions][discussions].

&lt;3 Phalcon Team

[annotations]: https://github.com/phalcon/annotations
[cphalcon]: https://github.com/phalcon/cphalcon
[discord]: https://phalcon.io/discord
[discussions]: https://phalcon.io/discussions
[docker_compose]: https://docs.docker.com/compose/install/
[docker_installation]: https://docs.docker.com/engine/installation/
[phalcon]: https://github.com/phalcon/phalcon
[phpbench]: https://phpbench.readthedocs.io
[phql]: https://github.com/phalcon/phql
[quill]: https://docs.phalcon.io/6/quill/
[talon]: https://talon.phalcon.io
[talon-discovery]: https://talon.phalcon.io/latest/command-line-runner#suite-discovery
[talon-schema]: https://talon.phalcon.io/latest/schema-fixtures
[v5-debugging]: https://docs.phalcon.io/5/testing-environment/#debugging
[volt]: https://github.com/phalcon/volt
[xdebug]: https://xdebug.org/docs/step_debug
[zephir]: https://zephir-lang.com

Source: https://docs.phalcon.io/6/testing-environment/index.mdx
