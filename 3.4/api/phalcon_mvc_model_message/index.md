---
title: "Class Phalcon\\Mvc\\Model\\Message"
version: "3.4"
---

> Documentation Index
> Fetch the complete documentation index at: https://docs.phalcon.io/llms.txt
> Use this file to discover all available pages before exploring further.

# Class Phalcon\Mvc\Model\Message

*implements* [Phalcon\Mvc\Model\MessageInterface](https://docs.phalcon.io/3.4/api/phalcon_mvc_model_message/)

<a href="https://github.com/phalcon/cphalcon/tree/v3.4.0/phalcon/mvc/model/message.zep" class="btn btn-default btn-sm">Source on GitHub</a>

Encapsulates validation info generated before save/delete records fails

```php
<?php

use Phalcon\Mvc\Model\Message as Message;

class Robots extends \Phalcon\Mvc\Model
{
    public function beforeSave()
    {
        if ($this->name === "Peter") {
            $text  = "A robot cannot be named Peter";
            $field = "name";
            $type  = "InvalidValue";

            $message = new Message($text, $field, $type);

            $this->appendMessage($message);
        }
    }
}

```


## Methods
public  **__construct** (*string* $message, [*string* | *array* $field], [*string* $type], [[Phalcon\Mvc\ModelInterface](https://docs.phalcon.io/3.4/api/phalcon_mvc_model/) $model], [*int* | *null* $code])

Phalcon\Mvc\Model\Message constructor



public  **setType** (*mixed* $type)

Sets message type



public  **getType** ()

Returns message type



public  **setMessage** (*mixed* $message)

Sets verbose message



public  **getMessage** ()

Returns verbose message



public  **setField** (*mixed* $field)

Sets field name related to message



public  **getField** ()

Returns field name related to message



public  **setModel** ([Phalcon\Mvc\ModelInterface](https://docs.phalcon.io/3.4/api/phalcon_mvc_model/) $model)

Set the model who generates the message



public  **setCode** (*mixed* $code)

Sets code for the message



public  **getModel** ()

Returns the model that produced the message



public  **getCode** ()

Returns the message code



public  **__toString** ()

Magic __toString method returns verbose message



public static  **__set_state** (*array* $message)

Magic __set_state helps to re-build messages variable exporting




<hr />

# Interface **Phalcon\Mvc\Model\MessageInterface**

<a href="https://github.com/phalcon/cphalcon/tree/v3.4.0/phalcon/mvc/model/messageinterface.zep" class="btn btn-default btn-sm">Source on GitHub</a>

## Methods
abstract public  **setType** (*mixed* $type)

...


abstract public  **getType** ()

...


abstract public  **setMessage** (*mixed* $message)

...


abstract public  **getMessage** ()

...


abstract public  **setField** (*mixed* $field)

...


abstract public  **getField** ()

...


abstract public  **__toString** ()

...


abstract public static  **__set_state** (*array* $message)

...

Source: https://docs.phalcon.io/3.4/api/phalcon_mvc_model_message/index.mdx
