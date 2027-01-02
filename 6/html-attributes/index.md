---
title: "HTML Components"
version: "6"
---

> Documentation Index
> Fetch the complete documentation index at: https://docs.phalcon.io/llms.txt
> Use this file to discover all available pages before exploring further.

# HTML Components

## Overview

The [Phalcon\Html\Attributes][html-attributes] is a wrapper of [Phalcon\Support\Collection][support-collection]. It also contains two more methods `render()` and `__toString()`. `render()` uses [Phalcon\Html\TagFactory][html-tagfactory] internally to render the attributes that an HTML element has. These HTML attributes are defined in the object itself.

The component can be used on its own if you want to collect HTML attributes in an object and then _render_ them (return them as a string) in a `key=value` format.

This component is used internally by [Phalcon\Forms\Form][forms] to store the attributes of form elements.

[forms]: https://docs.phalcon.io/6/forms/
[html-attributes]: https://docs.phalcon.io/6/api/phalcon_html/#htmlattributes
[html-attributes-attributesinterface]: https://docs.phalcon.io/6/api/phalcon_html/#htmlattributesattributesinterface
[html-attributes-renderinterface]: https://docs.phalcon.io/6/api/phalcon_html/#htmlattributesrenderinterface
[html-tagfactory]: https://docs.phalcon.io/6/api/phalcon_html/#htmltagfactory
[support-collection]: https://docs.phalcon.io/6/support-collection/

Source: https://docs.phalcon.io/6/html-attributes/index.mdx
