---
title: "Translation Component"
version: "5"
---

> Documentation Index
> Fetch the complete documentation index at: https://docs.phalcon.io/llms.txt
> Use this file to discover all available pages before exploring further.

# Translation Component

## Overview

The component [Phalcon\Translate][translate] offers multilingual capabilities to applications. This component allows you to display content in different languages, based on the user's choice of language, available by the application.

## Usage

Introducing translations in your application is a relatively simple task. However, no two implementations are the same and of course, the implementation will depend on the needs of your application. Some options available can be automatic detection of the visitor's language using the server headers (parsing the `HTTP_ACCEPT_LANGUAGE` contents or using the `getBestLanguage()` method of the [Phalcon\Http\Request][request] object).

```php
<?php

use Phalcon\Mvc\Controller;
use Phalcon\Translate\Adapter\NativeArray;
use Phalcon\Translate\InterpolatorFactory;
use Phalcon\Translate\TranslateFactory;

/**
 * @property Phalcon\Http\Request $request
 * @property Phalcon\Mvc\View     $view
 */
class UserController extends Controller
{

    public function indexAction()
    {
        $this->view->name = 'Mike';
        $this->view->t    = $this->getTranslator();
    }
    
    /**
     * @return NativeArray
     */
    private function getTranslator(): NativeArray
    {
        $language = $this->request->getBestLanguage();
        $messages = [];
        
        $translationFile = 'app/messages/' . basename((string) $language) . '.php';

        if (true !== file_exists($translationFile)) {
            $translationFile = 'app/messages/en.php';
        }
        
        require $translationFile;

        $interpolator = new InterpolatorFactory();
        $factory      = new TranslateFactory($interpolator);
        
        return $factory->newInstance(
            'array',
            [
                'content' => $messages,
            ]
        );
    }
}
```

The client selects the value of `getBestLanguage()`, thus the example uses `basename()`: a value such as `../../config/config` must not select a file in a different directory.

The `getTranslator()` method is available in the controller for all actions that require it. You could of course introduce a caching mechanism to store the translation adapter in your cache (based on the language selected i.e. `en.cache`, `de.cache` etc.)

The `t` variable is passed then in the view and with it, we can perform translations in the view layer.

```php
<!-- welcome -->
<!-- String: hi => 'Hello' -->
<p><?php echo $t->_('hi'), ' ', $name; ?></p>
```

and for Volt:

```twig
<p>{{ t._('hi') }} {{ name }}</p>
```

### Placeholders

The `_()` method will return the translated string of the key passed. In the above example, it will return the value stored for the key `hi`. The component can also parse placeholders using [interpolation][interpolation]. Therefore, for a translation of:

```text
Hello %name%!
```

you will need to pass the `$name` variable in the `_()` call and the component will perform the replacement for you.

```php
<!-- welcome -->
<!-- String: hi-name => 'Hello %name%' -->
<p><?php echo $t->_('hi-name', ['name' => $name]); ?></p>
```

and for Volt:

```twig
<p>{{ t._('hi-name', ['name' => name]) }}</p>
```

### Plugin

The implementation above can be extended to offer translation capabilities throughout the application. We can of course move the `getTranslator()` method in a base controller and change its visibility to `protected`. However, we might want to use translations in other components that are outside the scope of a controller.

To achieve this, we can implement a new component as a Plugin and register it in our [Di][di] container.

```php
<?php

namespace MyApp;

use Phalcon\Di\Injectable;
use Phalcon\Translate\Adapter\NativeArray;
use Phalcon\Translate\InterpolatorFactory;
use Phalcon\Translate\TranslateFactory;

class Locale extends Injectable
{
    /**
     * @return NativeArray
     */
    public function getTranslator(): NativeArray
    {
        // Ask the browser what is the best language
        $language = $this->request->getBestLanguage();
        $messages = [];
        
        $translationFile = 'app/messages/' . basename((string) $language) . '.php';

        if (true !== file_exists($translationFile)) {
            $translationFile = 'app/messages/en.php';
        }
        
        require $translationFile;

        $interpolator = new InterpolatorFactory();
        $factory      = new TranslateFactory($interpolator);
        
        return $factory->newInstance(
            'array',
            [
                'content' => $messages,
            ]
        );
    }
}
``` 

Then we can register it in the Di container when setting up services during bootstrap:

```php
<?php

use MyApp\Locale;

$container->set('locale', (new Locale())->getTranslator());
```

And now you can access the `Locale` plugin from your controllers, and anywhere you need to.

```php
<?php

use Phalcon\Mvc\Controller;

/**
 * @property MyApp\Locale $locale
 */
class MyController extends Controller
{
    public function indexAction()
    {
        $name = 'Mike';

        $text = $this->locale->_(
            'hi-name',
            [
                'name' => $name,
            ]
        );
        
        $this->view->text = $text;
    }
}
```

or in a view directly

```php
<?php echo $locale->_('hi-name', ['name' => 'Mike']);
```

and for Volt:

```twig
<p>{{ locale._('hi-name', ['name' => 'Mike']) }}</p>
```

### Routing

Some applications use the URL of the request to distinguish content based on different languages, in order to help with SEO. A sample URL is:

 ```bash
https://mozilla.org/es-ES/firefox/
```

Phalcon can implement this functionality by using a [Router][routing].

## Translate Factory

Loads Translate Adapter class using `adapter` option, the remaining options will be passed to the adapter constructor.

```php
<?php

use Phalcon\Translate\InterpolatorFactory;
use Phalcon\Translate\TranslateFactory;

$interpolator = new InterpolatorFactory();
$factory      = new TranslateFactory($interpolator);

$options = [
    'content' => [
        'hi'  => 'Hello',
        'bye' => 'Good Bye',
    ],
];

$translator = $factory->newInstance('array', $options);
```

## Adapters

This component makes use of adapters to read translation messages from different sources in a unified way.

| Adapter                                              | Description                                              |
|------------------------------------------------------|----------------------------------------------------------|
| [Phalcon\Translate\Adapter\NativeArray][nativearray] | Uses PHP arrays to store the messages.                   |
| [Phalcon\Translate\Adapter\Csv][csv]                 | Uses a `.csv` file to store the messages for a language. |
| [Phalcon\Translate\Adapter\Gettext][gettext]         | Uses gettext to retrieve the messages from a `.po` file. |

### Native Array

This adapter stores the translated strings in a PHP array. This adapter is clearly the fastest of all since strings are stored in memory. Additionally, the fact that it uses PHP arrays makes maintenance easier. The strings can also be stored in JSON files which in turn can be translated back to the native PHP array format when retrieved.

```php
<?php

use Phalcon\Translate\InterpolatorFactory;
use Phalcon\Translate\TranslateFactory;

$interpolator = new InterpolatorFactory();
$factory      = new TranslateFactory($interpolator);

$options = [
    'content' => [
        'hi'  => 'Hello',
        'bye' => 'Good Bye',
    ],
];

$translator = $factory->newInstance('array', $options);
```

The recommended usage would be to create one file per language and store it in the file system. After that, you can load the relevant file, based on the language selected. A sample structure can be:

```bash
app/messages/en.php
app/messages/es.php
app/messages/fr.php
app/messages/zh.php
```

or in JSON format

```bash
app/messages/en.json
app/messages/es.json
app/messages/fr.json
app/messages/zh.json
```

Each file contains PHP arrays, where the key is the key of the translated string and the value of the translated message. Each file contains the same keys but the values are of course the message translated in the respective language.

```php
<?php

// app/messages/en.php
$messages = [
    'hi'      => 'Hello',
    'bye'     => 'Good Bye',
    'hi-name' => 'Hello %name%',
    'song'    => 'This song is %song%',
];
```

```php
<?php

// app/messages/fr.php
$messages = [
    'hi'      => 'Bonjour',
    'bye'     => 'Au revoir',
    'hi-name' => 'Bonjour %name%',
    'song'    => 'La chanson est %song%',
];
```

Creating this adapter can be achieved by using the [Translate Factory][translate-factory], but you can instantiate it directly:

```php
<?php

use Phalcon\Translate\InterpolatorFactory;
use Phalcon\Translate\Adapter\NativeArray;

$interpolator = new InterpolatorFactory();
$options      = [
    'content' => [
        'hi'  => 'Hello',
        'bye' => 'Good Bye',
    ],
];

$translator = new NativeArray($interpolator, $options);
```

**Not Found**

If the `triggerError` option is set to `true`, the adapter operates in strict mode. A missing key then throws an exception instead of returning the key. See [Missing Keys](#missing-keys) for the fallback behavior of each adapter. (5.15+) The same option is honored by the `Csv` and `Gettext` adapters.

```php
<?php

use Phalcon\Translate\InterpolatorFactory;
use Phalcon\Translate\TranslateFactory;

$interpolator = new InterpolatorFactory();
$factory      = new TranslateFactory($interpolator);

$options = [
    'content'      => [
        'hi'  => 'Hello',
        'bye' => 'Good Bye',
    ],
    'triggerError' => true,
];

$translator = $factory->newInstance('array', $options);

echo $translator->query('unknown');
```

(Changed in 5.14) The code above throws `Phalcon\Translate\Exceptions\KeyNotFound` when the `unknown` entry is requested. Before 5.14, it threw the parent class `Phalcon\Translate\Exception`.

### Csv

If your translation strings are stored in a `.csv` file. The [Phalcon\Translate\Adapter\Csv][csv] adapter accepts the interpolator factory and an array with options necessary for loading the translations. The options array accepts:

| Option | Description |
| - | - |
| `content` | The location of the CSV file on the file system |
| `delimiter` | The delimiter the CSV file uses (optional - defaults to `;`) |
| `enclosure` | The character that surrounds the text (optional - defaults to `"`) |
| `escape` (5.9+) | The escape character (optional - defaults to a backslash) |

```php
<?php

use Phalcon\Translate\InterpolatorFactory;
use Phalcon\Translate\TranslateFactory;

$interpolator = new InterpolatorFactory();
$factory      = new TranslateFactory($interpolator);

// `sample-key`|`sample-translated-text`
$options = [
    'content'   => '/path/to/translation-file.csv',
    'delimiter' => '|',
    'enclosure' => '`',
];

$translator = $factory->newInstance('csv', $options);
```

In the above example, you can see the usage of `delimiter` and `enclosure`. In most cases, you will not need to supply these options but in case your CSV files are somewhat different, you have the option to instruct the adapter as to how it will parse the contents of the translation file.

Lines whose first column begins with a `#` are treated as comments and are skipped while the file is parsed.

Creating this adapter can be achieved by using the [Translate Factory][translate-factory], but you can instantiate it directly:

```php
<?php

use Phalcon\Translate\InterpolatorFactory;
use Phalcon\Translate\Adapter\Csv;

$interpolator = new InterpolatorFactory();
$options      = [
    'content'   => '/path/to/translation-file.csv',
    'delimiter' => '|',
    'enclosure' => '`',
];

$translator = new Csv($interpolator, $options);
```

### Gettext

:::warning[WARNING]
This adapter **requires** the [gettext][php-gettext] PHP extension. Please make sure that your system has it installed so that you can take advantage of this adapter's functionality
:::

The [gettext][wiki-gettext] format has been around for years and many applications are using it because it has become a standard, and it is straightforward to use. The translations are stored in `.po` and `.mo` files, and content can be added or changed using online editors or tools such as [POEdit][poedit]. This adapter requires files to be in specific folders, so it can locate the translation files. The options array accepts:

| Option          | Description                                                                                                                          |
|-----------------|--------------------------------------------------------------------------------------------------------------------------------------|
| `locale`        | The locale that you need: a string, or a list of strings                                                                             |
| `defaultDomain` | The domain for the files. This is the actual name of the files. Both `po` and `mo` files must have the same name.                    |
| `directory`     | The directory where the translation files are located                                                                                |
| `category`      | A `LC*` PHP variable defining what category should be used. This maps to a folder (as seen below in the sample directory structure). |

```php
<?php

use Phalcon\Translate\InterpolatorFactory;
use Phalcon\Translate\TranslateFactory;

$interpolator = new InterpolatorFactory();
$factory      = new TranslateFactory($interpolator);

$options = [
    'locale'        => 'de_DE.UTF-8',
    'defaultDomain' => 'translations',
    'directory'     => '/path/to/application/locales',
    'category'      => LC_MESSAGES,
];

$translator = $factory->newInstance('gettext', $options);
```

The name of a locale can be different on each system. To support more than one system, give a list of names. The adapter uses the first locale that the system has:

```php
<?php

$options = [
    'locale'        => ['de_DE.UTF-8', 'de_DE.utf8', 'de_DE'],
    'defaultDomain' => 'translations',
    'directory'     => '/path/to/application/locales',
    'category'      => LC_MESSAGES,
];
```

(Changed in 5.26) The `locale` option accepts a string. Before 5.26, it accepted only an array, and a string threw a `TypeError`.

:::note[NOTE]
Creating the `Gettext` adapter changes the locale for the whole process. The adapter calls `setlocale()` and exports the `LC_ALL`, `LANG` and `LANGUAGE` environment variables. `LC_ALL` affects every locale-sensitive operation in the process - `(string)` casts of floats, `strtoupper()` and `strtolower()` tables, date formatting and more - not only translations.
:::

A sample directory structure for the translation files is:

```bash
translations/
    en_US.UTF-8/
        LC_MESSAGES/
            translations.mo
            translations.po
    de_DE.UTF-8
        LC_MESSAGES/
            translations.mo
            translations.po
```

Creating this adapter can be achieved by using the [Translate Factory][translate-factory], but you can instantiate it directly:

```php
<?php

use Phalcon\Translate\InterpolatorFactory;
use Phalcon\Translate\Adapter\Gettext;

$interpolator = new InterpolatorFactory();
$options      = [
    'locale'        => 'de_DE.UTF-8',
    'defaultDomain' => 'translations',
    'directory'     => '/path/to/application/locales',
    'category'      => LC_MESSAGES,
];

$translator = new Gettext($interpolator, $options);
```

### Missing Keys

Each adapter handles a missing translation key differently. By default the key is returned so the application keeps rendering. The difference is whether the returned key is interpolated.

| Adapter       | Missing key returns                | Strict mode |
|---------------|------------------------------------|-------------|
| `NativeArray` | The key, without interpolation     | Yes         |
| `Csv`         | The key, with placeholders applied | Yes         |
| `Gettext`     | The `gettext` fallback (the msgid) | Yes         |

(Changed in 5.15) All three adapters have the strict mode. Before 5.15, only the `NativeArray` adapter had it, and the other two ignored the option.

Set the `triggerError` option to `true` to opt into strict mode. A missing key then throws an exception instead of falling back. The option defaults to `false`.

(Changed in 5.14) The exception is `Phalcon\Translate\Exceptions\KeyNotFound`. Before 5.14, it was the parent class `Phalcon\Translate\Exception`. To support all minors, catch the parent class.

```php
<?php

use Phalcon\Translate\Adapter\Csv;
use Phalcon\Translate\Exceptions\KeyNotFound;
use Phalcon\Translate\InterpolatorFactory;

$interpolator = new InterpolatorFactory();
$options      = [
    'content'      => '/path/to/translation-file.csv',
    'triggerError' => true,
];

$translator = new Csv($interpolator, $options);

try {
    echo $translator->query('unknown');
} catch (KeyNotFound $ex) {
    echo $ex->getMessage();
}
```

(Changed in 5.26) The `Gettext` adapter finds a translation that is the same as its key, for example `msgid "OK"` with `msgstr "OK"`. An empty key is a missing key. Before 5.26, `has()` returned `false` for such a translation, and `query()` threw an exception for it in strict mode. An empty key returned the header of the translation file.

Override the `notFound()` method on an adapter to change the value returned for a missing key when strict mode is off. (Changed in 5.15) All three adapters have this method. Before 5.15, only the `NativeArray` adapter had it.

## Custom

The [Phalcon\Translate\Adapter\AdapterInterface][adapterinterface] interface must be implemented in order to create your own translation adapters or extend the existing ones:

```php
<?php

use Phalcon\Translate\Adapter\AdapterInterface;

class MyTranslateAdapter implements AdapterInterface
{
    /**
     * @param array $options
     */
    public function __construct(array $options)
    {
        // ...
    }

    /**
     * @param  string $translateKey
     * @param  array  $placeholders
     * 
     * @return string
     */
    public function t(string $translateKey, array $placeholders = []): string
    {
        // ...
    }

    /**
     * @param   string $translateKey
     * @param   array  $placeholders
     * 
     * @return  string
     */
    public function _(
        string $translateKey, 
        array $placeholders = []
    ): string {
        // ...
    }

    /**
     * @param   string $index
     * @param   array  $placeholders
     * 
     * @return  string
     */
    public function query(string $index, array $placeholders = []): string
    {
        // ...
    }

    /**
     * @param   string $index
     * @return  bool
     */
    public function has(string $index): bool
    {
        // ...
    }
}
```

There are more adapters available for these components in the [Phalcon Incubator][incubator]

## Interpolation

In many cases, the translated strings need to be with data. With interpolation, you can inject a variable from your code to the translated message at a specific place. The placeholder in the message is enclosed with `%` characters.

```text
Hello %name%, good %time%!
Salut %name%, bien %time%!
```

Assuming that the context will not change based on each language's strings, you can add these placeholders to your translated strings. The Translation component with its adapters will then correctly perform the interpolation for you.

### Changing the Interpolator

To change the interpolator that your adapter uses, all you have to do is pass the name of the interpolator in the options using the `defaultInterpolator` key.

```php
<?php

use Phalcon\Translate\InterpolatorFactory;
use Phalcon\Translate\TranslateFactory;

$interpolator = new InterpolatorFactory();
$factory      = new TranslateFactory($interpolator);

$options = [
    'defaultInterpolator' => 'indexedArray',
    'content'             => [
        'hi-name' => 'Hello %1$s, it\'s %2$d o\'clock',
    ],
];

$translator = $factory->newInstance('array', $options);
```

### AssociatedArray

[Phalcon\Translate\Interpolator\AssociativeArray][associativearray] is the default interpolator. It allows you to do a key/value replacement of the placeholders.

```php
<?php

use Phalcon\Translate\InterpolatorFactory;
use Phalcon\Translate\TranslateFactory;

$interpolator = new InterpolatorFactory();
$factory      = new TranslateFactory($interpolator);

$options = [
    'content' => [
        'hi-name' => 'Hello %name%, good %time% !',
    ],
];

$translator = $factory->newInstance('array', $options);

$name = 'Henry';

$translator->_(
    'hi-name',
    [
        'name' => $name,
        'time' => 'day',
    ]
); // Hello Henry, good day!

$translator->_(
    'hi-name',
    [
        'name' => $name,
        'time' => 'night',
    ]
); // Hello Henry, good night!
```

### IndexedArray

[Phalcon\Translate\Interpolator\IndexedArray][indexedarray] is another option that you can use as the interpolator. This interpolator follows the [sprintf][sprintf] convention.

```php
<?php

use Phalcon\Translate\InterpolatorFactory;
use Phalcon\Translate\TranslateFactory;

$interpolator = new InterpolatorFactory();
$factory      = new TranslateFactory($interpolator);

$options = [
    'defaultInterpolator' => 'indexedArray',
    'content'             => [
        'hi-name' => 'Hello %1$s, it\'s %2$d o\'clock',
    ],
];

$translator = $factory->newInstance('array', $options);

$name = 'Henry';

$translator->_(
    'hi-name',
    [
        $name,
        8,
    ]
); // Hello Henry, it's 8 o'clock
```

If the format specifiers do not match the values, the interpolator returns the text unchanged.

(Changed in 5.26) It does the same for a specifier with a width of more than three digits, such as `%1000s`, and for a width that comes from a value, such as `%*d`. Before 5.26, it filled the text with spaces to this width.

### Custom Interpolators

The [Phalcon\Translate\Interpolator\InterpolatorInterface][interpolatorinterface] interface must be implemented in order to create your own interpolators or extend the existing ones:

```php
<?php

use Phalcon\Translate\Interpolator\InterpolatorInterface;

class MyInterpolator implements InterpolatorInterface
{
    /**
     * @param  string $translation
     * @param  array  $placeholders
     *
     * @return string
     */
    public function replacePlaceholders(
        string $translation,
        array $placeholders = []
    ): string {
        // ...
    }
}
```

### Interpolator Factory

The [Phalcon\Translate\InterpolatorFactory][interpolatorfactory] factory offers a way to create interpolators. It is an object required to be passed to the translation adapters and translate factory so that in turn can create the relevant interpolation class that the adapter will use.

```php
<?php

use Phalcon\Translate\InterpolatorFactory;
use Phalcon\Translate\TranslateFactory;

$interpolator = new InterpolatorFactory();
$factory      = new TranslateFactory($interpolator);

$translator = $factory->newInstance(
    'array',
    [
        'content' => [
            'hi'  => 'Hello',
            'bye' => 'Good Bye',
        ],
    ]
);
```

## Exceptions

Any exception thrown in the Translate component will be of type [Phalcon\Translate\Exception][exception]. You can use this exception to selectively catch exceptions thrown only from this component.

### Granular Exceptions

(5.14+)

The component raises granular subclasses of `Phalcon\Translate\Exception` so callers can catch a specific failure mode. Existing `catch (Phalcon\Translate\Exception $e)` blocks continue to work unchanged.

| Class                                                    | Parent                        | Thrown when                                                                      |
|----------------------------------------------------------|-------------------------------|----------------------------------------------------------------------------------|
| `Phalcon\Translate\Exceptions\FileOpenError`             | `Phalcon\Translate\Exception` | The `Csv` adapter cannot open the translation file.                              |
| `Phalcon\Translate\Exceptions\ImmutableObject`           | `Phalcon\Translate\Exception` | A write is attempted on a translate adapter that is read-only by design.         |
| `Phalcon\Translate\Exceptions\InterpolatorNotRegistered` | `Phalcon\Translate\Exception` | An adapter is asked for an interpolator that has not been registered.            |
| `Phalcon\Translate\Exceptions\InvalidDataType`           | `Phalcon\Translate\Exception` | The adapter is constructed with `content` that is not an array.                  |
| `Phalcon\Translate\Exceptions\KeyNotFound`               | `Phalcon\Translate\Exception` | A translation key is requested in `strict` mode but is not defined.              |
| `Phalcon\Translate\Exceptions\MissingContent`            | `Phalcon\Translate\Exception` | The adapter constructor is called without a `content` option.                    |
| `Phalcon\Translate\Exceptions\MissingGettextExtension`   | `Phalcon\Translate\Exception` | The `Gettext` adapter is used but the `gettext` PHP extension is not loaded.     |
| `Phalcon\Translate\Exceptions\MissingRequiredParameter`  | `Phalcon\Translate\Exception` | An adapter requires an option (such as `locale` or `directory`) that is missing. |
| `Phalcon\Translate\Exceptions\TranslatorNotRegistered`   | `Phalcon\Translate\Exception` | The factory is asked for an adapter that has not been registered.                |

[abstractadapter]: https://docs.phalcon.io/5/api/phalcon_translate/#translateadapterabstractadapter
[adapterinterface]: https://docs.phalcon.io/5/api/phalcon_translate/#translateadapteradapterinterface
[associativearray]: https://docs.phalcon.io/5/api/phalcon_translate/#translateinterpolatorassociativearray
[csv]: https://docs.phalcon.io/5/api/phalcon_translate/#translateadaptercsv
[di]: https://docs.phalcon.io/5/di/
[exception]: https://docs.phalcon.io/5/api/phalcon_translate/#translateexception
[gettext]: https://docs.phalcon.io/5/api/phalcon_translate/#translateadaptergettext
[incubator]: https://github.com/phalcon/incubator/tree/master/Library/Phalcon/Translate/Adapter
[indexedarray]: https://docs.phalcon.io/5/api/phalcon_translate/#translateinterpolatorindexedarray
[interpolation]: https://docs.phalcon.io/5/api/phalcon_support/#supporthelperstrinterpolate
[interpolatorfactory]: https://docs.phalcon.io/5/api/phalcon_translate/#translateinterpolatorfactory
[interpolatorinterface]: https://docs.phalcon.io/5/api/phalcon_translate/#translateinterpolatorinterpolatorinterface
[nativearray]: https://docs.phalcon.io/5/api/phalcon_translate/#translateadapternativearray
[php-gettext]: https://www.php.net/manual/book.gettext.php
[poedit]: https://poedit.net/
[request]: https://docs.phalcon.io/5/api/phalcon_http/#httprequest
[routing]: https://docs.phalcon.io/5/routing/
[sprintf]: https://www.php.net/manual/en/function.sprintf.php
[translate]: https://docs.phalcon.io/5/api/phalcon_translate/
[translate-factory]: https://docs.phalcon.io/5/api/phalcon_translate/#translatetranslatefactory
[wiki-gettext]: https://en.wikipedia.org/wiki/Gettext

Source: https://docs.phalcon.io/5/translate/index.mdx
