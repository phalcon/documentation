---
title: "Flash Messages"
version: "5"
---

> Documentation Index
> Fetch the complete documentation index at: https://docs.phalcon.io/llms.txt
> Use this file to discover all available pages before exploring further.

# Flash Messages

## Overview

Flash messages are used to notify the user about the state of actions he/she made or show information to the users. These kinds of messages can be generated using this component.

## Adapters

This component uses adapters that dictate how messages are displayed or sent to the view. There are two adapters available, but you can create your own adapter using the [Phalcon\Flash\FlashInterface][flash-flashinterface] interface.

| Adapter                                | Description                                                                                  |
|----------------------------------------|----------------------------------------------------------------------------------------------|
| [Phalcon\Flash\Direct][flash-direct]   | Directly outputs the messages passed to the flasher                                          |
| [Phalcon\Flash\Session][flash-session] | Temporarily stores the messages in session, then messages can be printed in the next request |

### Direct

[Phalcon\Flash\Direct][flash-direct] can be used to directly output messages set in the component. This is useful in instances where you need to show data back to the user in the current request that does not employ any redirects.

```php
<?php

use Phalcon\Html\Escaper;
use Phalcon\Flash\Direct;

$escaper = new Escaper();
$flash   = new Direct($escaper);

$flash->error('Something went wrong');
```

### Session

[Phalcon\Flash\Session][flash-session] can be used to output messages set in the component. The component transparently stores the messages in the session to be used after a redirect.

```php
<?php

use Phalcon\Html\Escaper;
use Phalcon\Flash\Session as FlashSession;
use Phalcon\Session\Adapter\Stream;
use Phalcon\Session\Manager;

$session = new Manager();
$files = new Stream(
    [
        'savePath' => '/tmp',
    ]
);
$session->setAdapter($files);

$escaper = new Escaper();
$flash   = new FlashSession($escaper, $session);

$flash->error('Something went wrong');
```

and in your view

```php
<?php echo $flash->output(); ?>
```

or when using Volt

```twig
{{ flash.output() }}
```

Imagine a login form that you need to validate the username and password and inform the user if their credentials are correct. The [Phalcon\Flash\Session][flash-session] can be used to perform this task as follows:

- User enters credentials and clicks `Login`
- The application posts the data to the `loginAction` of our controller
- The application checks the data and the combination is not correct
- The application stores the `Incorrect Credentials` message in the flash messenger
- The application redirects the user back to the login page (`/login`)
- The Flash messenger still holds the message `Incorrect Credentials` and will display it on the screen.

The example below displays this behavior in the controller. If an error occurs, whether this is an actual application error or a result of incorrect credentials, the code sets the messages using `$this->flash->error()`.

```php
<?php

namespace MyApp;

use Phalcon\Flash\Session;
use Phalcon\Http\Request;
use Phalcon\Http\Response;
use Phalcon\Mvc\Controller;
use Phalcon\Mvc\View;
use Vokuro\Auth\Auth; 
use Vokuro\Models\Users;
use Vokuro\Models\ResetPasswords;

/**
 * Controller used to handle non-authenticated session actions like 
 * login/logout, user signup, and forgotten passwords
 *
 * @property Auth     $auth
 * @property Request  $request
 * @property Response $response
 * @property Session  $flashSession
 * @property View     $view
 */
class SessionController extends Controller
{
    /**
     * Starts a session in the admin backend
     */
    public function loginAction()
    {
        $form = new LoginForm();

        try {
            if (true !== $this->request->isPost()) {
                // ....
            } else {
                $postData = $this->request->getPost();
                if (true !== $form->isValid($postData)) {
                    // Flash
                    foreach ($form->getMessages() as $message) {
                        $this->flashSession->error($message);
                    }
                } else {
                    $email    = $this->request->getPost('email');
                    $password = $this->request->getPost('password');
                    $remember = $this->request->getPost('remember');

                    $this->auth->check(
                        [
                            'email'    => $email,
                            'password' => $password,
                            'remember' => $remember,
                        ]
                    );
                    
                    return $this->response->redirect('users');
                }
            }
        } catch (AuthException $e) {
            // Flash
            $this->flashSession->error($e->getMessage());
        }

        $this->view->form = $form;
    }
}
```

and in your view

```php
<?php echo $flashSession->output(); ?>
```

or when using Volt

```twig
{{ flashSession.output() }}
```

:::info[NOTE]
In the above example, the `flashSession` service has been already registered in the DI container. For more information about this please check the relevant section below.
:::

### Session Key

The [Phalcon\Flash\Session][flash-session] adapter stores its messages in the session under a single key, `_flashMessages` by default (exposed as the `Phalcon\Flash\Session::SESSION_KEY` constant). Applications that run more than one `Session` flasher in the same request - a multi-module application, for instance - would otherwise share that one slot and overwrite each other's messages.

(5.15+) The adapter accepts an optional third constructor argument that sets the session key, so each instance can use its own slot, as in the example below. The argument defaults to `_flashMessages`, leaving existing code unaffected.

```php
<?php

use Phalcon\Html\Escaper;
use Phalcon\Flash\Session as FlashSession;
use Phalcon\Session\Adapter\Stream;
use Phalcon\Session\Manager;

$session = new Manager();
$session->setAdapter(
    new Stream(
        [
            'savePath' => '/tmp',
        ]
    )
);

$escaper = new Escaper();

$adminFlash = new FlashSession($escaper, $session, '_flashAdmin');
$shopFlash  = new FlashSession($escaper, $session, '_flashShop');

$adminFlash->error('Admin error');
$shopFlash->success('Order placed');
```

(5.15+) Each flasher reads and writes only its own key, so the two message sets stay independent across the redirect.

## Styling

The component (irrespective of the adapter) offers automatic styling of messages on the screen. This means that messages will be wrapped in `<div>` tags. There is also a mapping of message type to CSS class that you can take advantage of based on the stylesheet you use in your application. By default, the component uses the following mapping:

| Type      | Name of CSS class |
|-----------|-------------------|
| `error`   | `errorMessage`    |
| `notice`  | `noticeMessage`   |
| `success` | `successMessage`  |
| `warning` | `warningMessage`  |

By using the default classes, you can style `errorMessage` accordingly in the stylesheet of your application to make it appear the way you want it to. It is common for error messages to have a red background for instance so that they stand out.

An error message:

```php
$flash->error('Error message');
```

will produce:

```html
<div class="errorMessage">Error message</div>
```

If you do not wish to use the default classes, you can use the `setCssClasses()` method to replace the mapping of the type of message to the class name.

```php
<?php

use Phalcon\Html\Escaper;
use Phalcon\Flash\Direct;

$escaper = new Escaper();
$flash   = new Direct($escaper);

var_dump(
    $flash->getCssClasses()
);

// [
//     "error"   => "errorMessage",
//     "notice"  => "noticeMessage",
//     "success" => "successMessage",
//     "warning" => "warningMessage",
// ];


$cssClasses = [
    'error'   => 'alert alert-danger',
    'success' => 'alert alert-success',
    'notice'  => 'alert alert-info',
    'warning' => 'alert alert-warning',
];

$flash->setCssClasses($cssClasses);
```

and then calling

```php
$flash->error('Error message');
```

will produce:

```html
<div class="alert alert-danger">Error message</div>
```

:::info[NOTE]
The `setCssClasses()` returns back the object, so you can use in a more fluent interface by chaining calls.
:::

The component also allows you to specify a different template, so that you can control the HTML produced by the component. The `setCustomTemplate()` and `getCustomTemplate()` expose this functionality. The template needs to have two placeholders:

| Placeholder  | Description                          |
|:------------:|--------------------------------------|
| `%cssClass%` | where the CSS class will be injected |
| `%message%`  | where the message will be injected   |

```php
<?php

use Phalcon\Html\Escaper;
use Phalcon\Flash\Direct;

$escaper = new Escaper();
$flash   = new Direct($escaper);

$template = '<span class="%cssClass%">%message%</span>';

$flash->setCustomTemplate($template);
```

and then calling

```php
$flash->error('Error message');
```

will produce:

```html
<span class="myErrorClass">Error message</span>
```

:::info[NOTE]
The `setCustomTemplate()` returns back the object, so you can use it in a more fluent interface by chaining calls.
:::

You can also set the icon class for each CSS class by using `setCssIconClasses()`. This is particularly useful when working with CSS libraries such as [Bootstrap][bootstrap].

```php
<?php

use Phalcon\Html\Escaper;
use Phalcon\Flash\Direct;

$escaper = new Escaper();
$flash   = new Direct($escaper);

$iconClasses = [
    'error'   => 'alert alert-error',
    'success' => 'alert alert-success',
    'notice'  => 'alert alert-notice',
    'warning' => 'alert alert-warning',
];

$flash->setCssIconClasses($iconClasses);
```

and then calling

```php
$flash->error('Error message');
```

will produce:

```html
<div class="errorMessage"><i class="alert alert-error"></i>Error message
```

:::info[NOTE]
The `setCssIconClasses()` returns back the object, so you can use it in a more fluent interface by chaining calls.
:::

An example of how the `setCssClasses`, `setCssIconClasses`, and `setCustomTemplate` can be used to output flash messages that can be _closed_ is below:

```php
<?php

use Phalcon\Di\FactoryDefault;
use Phalcon\Flash\Session;

$container = new FactoryDefault();

$container->set(
    'flashSession',
    function () {
        $flash = new Session();

        $flash->setCssClasses(
            [
                'error'   => 'error_message callout alert radius flashSession',
                'success' => 'success_message callout success radius flashSession',
                'warning' => 'warning_message callout warning radius flashSession',
                'notice'  => 'notice_message callout secondary radius flashSession'
            ]
        );

        $flash->setCssIconClasses(
            [
                'error'   => 'fi-alert',
                'success' => 'fi-check',
                'notice'  => 'fi-star',
                'warning' => 'fi-flag',
            ]
        );

        $template = '<div class="%cssClass%">
    <i class="%cssIconClass%"></i> %message%
    <button class="close-button" aria-label="Close" type="button" data-close>
        <span aria-hidden="true">&times;</span>
    </button>
</div>';
        $flash->setCustomTemplate($template);

        $flash->setAutoescape(false);

        return $flash;
    }
);
```

If you then call:

```php
$this->flashSession->error('An error has occurred. Please contact support.');
```

will produce the following HTML snippet in your view (when calling `$flashSession->output()`):

```html
<div class="error_message callout alert radius flashSession">
    <i class="fi-alert"></i> An error has occurred. Please contact support.
    <button class="close-button" aria-label="Close" type="button" data-close>
        <span aria-hidden="true">&times;</span>
    </button>
</div>
```

## Messages

As mentioned above, the component has different types of messages. To add a message to the component you can call `message()` with the type as well as the message itself. The types of messages are:

- `error`
- `notice`
- `success`
- `warning`

```php
<?php

use Phalcon\Html\Escaper;
use Phalcon\Flash\Direct;

$escaper = new Escaper();
$flash   = new Direct($escaper);

$flash->message('error', 'Error message');
```

While you can pass the type as the first parameter when calling `message()` you can also use the relevant helper methods that do that for you:

```php
<?php

use Phalcon\Html\Escaper;
use Phalcon\Flash\Direct;

$escaper = new Escaper();
$flash   = new Direct($escaper);

$flash->error('Error message');
$flash->notice('Notice message');
$flash->success('Success message');
$flash->warning('Warning message');
```

If your application requires it, you might want to clear the messages at some point when building the response. To do so you can use the `clear()` method.

```php
<?php

use Phalcon\Html\Escaper;
use Phalcon\Flash\Direct;

$escaper = new Escaper();
$flash   = new Direct($escaper);

$flash->setImplicitFlush(false);
$flash->error('Error message');

$flash->clear();
```

:::info[NOTE]
For the [Phalcon\Flash\Direct][flash-direct] adapter, `clear()` works only when the implicit flush is disabled (`setImplicitFlush(false)`). If it is enabled, the message is on the page already. For the [Phalcon\Flash\Session][flash-session] adapter, `clear()` always removes the messages from the session.
:::

## Implicit Flush

By default, implicit flush is enabled. You can disable it with `setImplicitFlush(false)`. For the [Phalcon\Flash\Direct][flash-direct] adapter, this setting tells if a message is shown immediately on the page or returned as a string:

```php
<?php

use Phalcon\Html\Escaper;
use Phalcon\Flash\Direct;

$escaper = new Escaper();
$flash   = new Direct($escaper);

$flash->error('Error'); // Shows the message

$html = $flash
    ->setImplicitFlush(false) 
    ->error('Error Message') // Shows nothing, returns the message
;

echo $html; // <div class="errorMessage">Error Message</div>
```

:::info[NOTE]
The `setImplicitFlush()` returns back the object, so you can use it in a more fluent interface by chaining calls.
:::

:::warning[WARNING]
With the [Phalcon\Flash\Direct][flash-direct] component, implicit flush **must** be enabled (the default) to show the messages directly on the page.
:::

:::info[NOTE]
With implicit flush disabled, the two adapters work differently:

- [Phalcon\Flash\Direct][flash-direct]: `message()` (or `error()`, `notice()`, `success()`, `warning()`) returns the rendered output. The adapter also keeps this output, and `output()` shows it.
- [Phalcon\Flash\Session][flash-session]: `message()` stores the message in the session and returns `null`. `output()` shows nothing, but it still removes the messages from the session. Do not call it in this mode: read the messages with `getMessages()`. It returns the original messages for each type, with no `<div>` and not escaped. Escape each message before you print it, for example with `$escaper->html($message)`.
:::

## Escaping

By default, the component will escape the contents of the message. There might be times however that you do not wish to escape the contents of your messages. You can use the `setAutoescape(false)`;

```php
<?php

use Phalcon\Html\Escaper;
use Phalcon\Flash\Direct;

$escaper = new Escaper();
$flash   = new Direct($escaper);

echo $flash->getAutoescape(); // true

$flash
    ->setAutoescape(false)
    ->error('<h1>Error</h1>')
;
```

will produce

```html
<div class="errorMessage"><h1>Error</h1></div>
```

:::info[NOTE]
The `setAutoescape()` returns back the object, so you can use it in a more fluent interface by chaining calls.
:::

## Dependency Injection

If you use the [Phalcon\Di\FactoryDefault][factorydefault] container, the [Phalcon\Flash\Direct][flash-direct] is already registered for you with the name `flash`. Additionally, the [Phalcon\Flash\Session][flash-session] is already registered for you with the name `flashSession`.

An example of the registration of the service as well as accessing it is below:

**Direct**

```php
<?php

use Phalcon\Di\Di;
use Phalcon\Html\Escaper;
use Phalcon\Flash\Direct;

$container = new Di();
$escaper   = new Escaper();

$container->set(
    'flash',
    function () use ($escaper) {
        return new Direct($escaper);
    }
);
```

**Session**

```php
<?php

use Phalcon\Di\Di;
use Phalcon\Html\Escaper;
use Phalcon\Flash\Session as FlashSession;
use Phalcon\Session\Adapter\Stream;
use Phalcon\Session\Manager;

$container = new Di();
$escaper   = new Escaper();
$session   = new Manager();
$files     = new Stream(
    [
        'savePath' => '/tmp',
    ]
);
$session->setAdapter($files);

$container->set(
    'flashSession',
    function () use ($escaper, $session) {
        return new FlashSession($escaper, $session);
    }
);
```

:::info[NOTE]
You do not need to pass the escaper or the session in the constructor. If you use the Di container and those services are already registered in it, they will be used internally. This is another way of instantiating the components.
:::

You can now use the component in a controller (or a component that implements [Phalcon\Di\Injectable][di-injectable])

```php
<?php

namespace MyApp;

use Phalcon\Flash\Direct;
use Phalcon\Mvc\Controller;

/**
 * Invoices controller
 *
 * @property Direct $flash
 */
class InvoicesController extends Controller
{
    public function indexAction()
    {

    }

    public function saveAction()
    {
        $this->flash->success('The post was correctly saved!');
    }
}
```

## Contracts

(5.15+)

The canonical interface for this component lives in the `Phalcon\Contracts\Flash` namespace, with the `Interface` suffix dropped. `Phalcon\Flash\FlashInterface` remains available: it now extends its contract and is deprecated. Existing implementations and type hints keep working unchanged; new code should target the contract.

| Deprecated interface           | Canonical contract              |
|--------------------------------|---------------------------------|
| `Phalcon\Flash\FlashInterface` | `Phalcon\Contracts\Flash\Flash` |

## Exceptions

Any exception thrown in the Flash component will be of type [Phalcon\Flash\Exception][flash-exception]. You can use this exception to selectively catch exceptions thrown only from this component.

### Granular Exceptions

(5.14+)

The component raises granular subclasses of `Phalcon\Flash\Exception` so callers can catch a specific failure mode. Existing `catch (Phalcon\Flash\Exception $e)` blocks continue to work unchanged.

| Class                                                   | Parent                    | Thrown when                                                                            |
|---------------------------------------------------------|---------------------------|----------------------------------------------------------------------------------------|
| `Phalcon\Flash\Exceptions\EscaperServiceUnavailable`    | `Phalcon\Flash\Exception` | The component requires the `escaper` service but the DI container has none registered. |
| `Phalcon\Flash\Exceptions\FlashMessageNotStringOrArray` | `Phalcon\Flash\Exception` | A flash message value is not a string or an array of strings.                          |
| `Phalcon\Flash\Exceptions\SessionServiceUnavailable`    | `Phalcon\Flash\Exception` | The `Session` flash adapter is used but the DI container has no `session` service.     |

[bootstrap]: https://getbootstrap.com/
[di-injectable]: https://docs.phalcon.io/5/api/phalcon_di/#diinjectable
[factorydefault]: https://docs.phalcon.io/5/api/phalcon_di/#difactorydefault
[flash-abstractflash]: https://docs.phalcon.io/5/api/phalcon_flash/#flashabstractflash
[flash-direct]: https://docs.phalcon.io/5/api/phalcon_flash/#flashdirect
[flash-exception]: https://docs.phalcon.io/5/api/phalcon_flash/#flashexception
[flash-flashinterface]: https://docs.phalcon.io/5/api/phalcon_flash/#flashflashinterface
[flash-session]: https://docs.phalcon.io/5/api/phalcon_flash/#flashsession

Source: https://docs.phalcon.io/5/flash/index.mdx
