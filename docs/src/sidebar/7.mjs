// The sidebar of version 7. Edit it by hand.
export default [
  {
    "label": "Home",
    "collapsed": true,
    "items": [
      {
        "label": "Introduction",
        "link": "/7/introduction/"
      },
      {
        "label": "Changelog",
        "collapsed": true,
        "items": [
          {
            "label": "Releases",
            "link": "/7/releases/"
          },
          {
            "label": "How to upgrade",
            "link": "/7/upgrade/"
          }
        ]
      },
      {
        "label": "Contributing",
        "collapsed": true,
        "items": [
          "contributions",
          "ai-development",
          {
            "label": "Asking a question",
            "link": "https://phalcon.io/discussions"
          },
          {
            "label": "Requesting a change",
            "link": "/7/new-feature-request/"
          },
          {
            "label": "Issuing a Pull Request",
            "link": "/7/new-pull-request/"
          }
        ]
      },
      {
        "label": "Guides",
        "collapsed": true,
        "items": [
          {
            "label": "Backtrace Generation",
            "link": "/7/generating-backtrace/"
          },
          "reproducible-tests",
          {
            "label": "Testing environment",
            "link": "/7/testing-environment/"
          },
          {
            "label": "Talon",
            "link": "https://talon.phalcon.io"
          },
          {
            "label": "Coding Standard",
            "link": "/7/coding-standard/"
          }
        ]
      },
      {
        "label": "Sponsoring",
        "link": "/7/sponsors/"
      }
    ]
  },
  {
    "label": "Getting Started",
    "collapsed": true,
    "items": [
      "installation",
      "webserver-setup",
      {
        "label": "Environments",
        "collapsed": true,
        "items": [
          "environments-docker"
        ]
      },
      {
        "label": "Development Tools",
        "collapsed": true,
        "items": [
          {
            "label": "Devtools",
            "link": "/7/devtools/"
          },
          {
            "label": "Crest",
            "link": "https://crest.phalcon.io"
          },
          "quill",
          "support-debug",
          "debug-bar",
          "unit-testing"
        ]
      },
      {
        "label": "Tutorials",
        "collapsed": true,
        "items": [
          {
            "label": "Basic",
            "link": "/7/tutorial-basic/"
          },
          {
            "label": "Invo",
            "link": "/7/tutorial-invo/"
          },
          {
            "label": "REST",
            "link": "/7/tutorial-rest/"
          },
          {
            "label": "Vokuro",
            "link": "/7/tutorial-vokuro/"
          },
          {
            "label": "Vokuro ADR",
            "link": "/7/tutorial-vokuro-adr/"
          },
          {
            "label": "Use case",
            "link": "/7/use-case/"
          },
          "performance"
        ]
      }
    ]
  },
  {
    "label": "Core",
    "collapsed": true,
    "items": [
      "application",
      {
        "label": "Micro",
        "link": "/7/application-micro/"
      },
      {
        "label": "CLI",
        "link": "/7/application-cli/"
      },
      "container",
      {
        "label": "DI Container",
        "link": "/7/di/"
      },
      {
        "label": "MVC",
        "link": "/7/mvc/"
      },
      {
        "label": "ADR",
        "collapsed": true,
        "items": [
          {
            "label": "Overview",
            "link": "/7/adr/"
          },
          {
            "label": "Actions",
            "link": "/7/adr-actions/"
          },
          {
            "label": "Domain",
            "link": "/7/adr-domain/"
          },
          {
            "label": "Payload",
            "link": "/7/adr-payload/"
          },
          {
            "label": "Responders",
            "link": "/7/adr-responders/"
          },
          {
            "label": "Input",
            "link": "/7/adr-input/"
          },
          {
            "label": "Front Controller",
            "link": "/7/adr-front-controller/"
          },
          {
            "label": "Router",
            "link": "/7/adr-router/"
          },
          {
            "label": "Dispatcher",
            "link": "/7/adr-dispatcher/"
          },
          {
            "label": "Middleware",
            "link": "/7/adr-middleware/"
          },
          {
            "label": "Emitter",
            "link": "/7/adr-emitter/"
          },
          {
            "label": "Error Responder",
            "link": "/7/adr-error-responder/"
          },
          {
            "label": "Container",
            "link": "/7/adr-container/"
          },
          {
            "label": "Migrating from MVC",
            "link": "/7/mvc-to-adr/"
          }
        ]
      },
      "namespaces"
    ]
  },
  {
    "label": "Database",
    "collapsed": true,
    "items": [
      {
        "label": "Layer",
        "link": "/7/db-layer/"
      },
      {
        "label": "PHQL",
        "link": "/7/db-phql/"
      },
      "db-models",
      {
        "label": "Behaviors",
        "link": "/7/db-models-behaviors/"
      },
      {
        "label": "Cache",
        "link": "/7/db-models-cache/"
      },
      {
        "label": "Events",
        "link": "/7/db-models-events/"
      },
      {
        "label": "Metadata",
        "link": "/7/db-models-metadata/"
      },
      {
        "label": "Relationships",
        "link": "/7/db-models-relationships/"
      },
      {
        "label": "Transactions",
        "link": "/7/db-models-transactions/"
      },
      {
        "label": "Validators",
        "link": "/7/db-models-validation/"
      },
      "db-pagination",
      {
        "label": "Migrations",
        "link": "https://migrations.phalcon.io"
      },
      {
        "label": "DataMapper",
        "link": "/7/datamapper/"
      }
    ]
  },
  {
    "label": "Front End",
    "collapsed": true,
    "items": [
      {
        "label": "Assets",
        "link": "/7/assets/"
      },
      {
        "label": "Flash Messenger",
        "link": "/7/flash/"
      },
      "forms",
      "image",
      {
        "label": "HTML",
        "collapsed": true,
        "items": [
          {
            "label": "Attributes",
            "link": "/7/html-attributes/"
          },
          {
            "label": "Breadcrumbs",
            "link": "/7/html-breadcrumbs/"
          },
          "html-escaper",
          {
            "label": "Link",
            "link": "/7/html-link/"
          },
          "html-tagfactory"
        ]
      },
      {
        "label": "Tag (legacy)",
        "link": "/7/tag/"
      },
      {
        "label": "View",
        "link": "/7/views/"
      },
      {
        "label": "Volt",
        "link": "/7/volt/"
      }
    ]
  },
  {
    "label": "Business Logic",
    "collapsed": true,
    "items": [
      {
        "label": "Access Control Lists",
        "link": "/7/acl/"
      },
      "annotations",
      {
        "label": "Authentication",
        "link": "/7/auth/"
      },
      "controllers",
      {
        "label": "Dispatcher",
        "link": "/7/dispatcher/"
      },
      {
        "label": "Event Manager",
        "link": "/7/events/"
      },
      {
        "label": "Filters",
        "link": "/7/filter-filter/"
      },
      {
        "label": "Routing",
        "link": "/7/routing/"
      },
      {
        "label": "Sessions",
        "link": "/7/session/"
      },
      {
        "label": "Url",
        "link": "/7/mvc-url/"
      },
      {
        "label": "Validation",
        "link": "/7/filter-validation/"
      }
    ]
  },
  {
    "label": "Services",
    "collapsed": true,
    "items": [
      "cache",
      {
        "label": "Config",
        "link": "/7/config/"
      },
      "html-escaper",
      "autoload",
      "logger",
      {
        "label": "HTTP",
        "collapsed": true,
        "items": [
          {
            "label": "Response",
            "link": "/7/response/"
          },
          {
            "label": "Cookies",
            "link": "/7/response/"
          },
          {
            "label": "Request",
            "link": "/7/request/"
          }
        ]
      },
      {
        "label": "i18n",
        "collapsed": true,
        "items": [
          "i18n",
          {
            "label": "Translate",
            "link": "/7/translate/"
          }
        ]
      },
      {
        "label": "Queue",
        "link": "/7/queue/"
      },
      {
        "label": "Security",
        "collapsed": true,
        "items": [
          {
            "label": "Cryptography",
            "link": "/7/encryption-crypt/"
          },
          "encryption-security",
          {
            "label": "JWT",
            "link": "/7/encryption-security-jwt/"
          }
        ]
      },
      {
        "label": "Storage",
        "link": "/7/storage/"
      },
      {
        "label": "Utility",
        "collapsed": true,
        "items": [
          {
            "label": "Clock",
            "link": "/7/time-clock/"
          },
          "support-collection",
          "domain",
          "support-helper",
          {
            "label": "Registry",
            "link": "/7/support-registry/"
          },
          "support-settings",
          "traits",
          {
            "label": "Version",
            "link": "/7/support-version/"
          }
        ]
      }
    ]
  },
  {
    "label": "API",
    "link": "/7/api/"
  },
  {
    "label": "Discussions",
    "link": "https://github.com/orgs/phalcon/discussions"
  },
  {
    "label": "Discussions(v6)",
    "link": "https://github.com/phalcon/phalcon/discussions"
  },
  {
    "label": "Blog",
    "link": "https://blog.phalcon.io/"
  }
];
