// The sidebar of version 6. Edit it by hand.
export default [
  {
    "label": "Home",
    "collapsed": true,
    "items": [
      {
        "label": "Introduction",
        "link": "/6/introduction/"
      },
      {
        "label": "Changelog",
        "collapsed": true,
        "items": [
          {
            "label": "All Versions",
            "link": "/6/changelog/"
          },
          {
            "label": "Releases",
            "link": "/6/releases/"
          },
          {
            "label": "How to upgrade",
            "link": "/6/upgrade/"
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
            "link": "/6/new-feature-request/"
          },
          {
            "label": "Issuing a Pull Request",
            "link": "/6/new-pull-request/"
          }
        ]
      },
      {
        "label": "Guides",
        "collapsed": true,
        "items": [
          {
            "label": "Backtrace Generation",
            "link": "/6/generating-backtrace/"
          },
          "reproducible-tests",
          {
            "label": "Testing environment",
            "link": "/6/testing-environment/"
          },
          {
            "label": "Talon",
            "link": "https://talon.phalcon.io"
          },
          {
            "label": "Coding Standard",
            "link": "/6/coding-standard/"
          }
        ]
      },
      {
        "label": "Sponsoring",
        "link": "/6/sponsors/"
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
          "environments-devilbox",
          "environments-docker"
        ]
      },
      {
        "label": "Development Tools",
        "collapsed": true,
        "items": [
          {
            "label": "Devtools",
            "link": "/6/devtools/"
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
            "link": "/6/tutorial-basic/"
          },
          {
            "label": "Invo",
            "link": "/6/tutorial-invo/"
          },
          {
            "label": "REST",
            "link": "/6/tutorial-rest/"
          },
          {
            "label": "Vokuro",
            "link": "/6/tutorial-vokuro/"
          },
          {
            "label": "Vokuro ADR",
            "link": "/6/tutorial-vokuro-adr/"
          },
          {
            "label": "Use case",
            "link": "/6/use-case/"
          },
          "performance",
          "workers"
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
        "link": "/6/application-micro/"
      },
      {
        "label": "CLI",
        "link": "/6/application-cli/"
      },
      "container",
      {
        "label": "DI Container",
        "link": "/6/di/"
      },
      {
        "label": "MVC",
        "link": "/6/mvc/"
      },
      {
        "label": "ADR",
        "collapsed": true,
        "items": [
          {
            "label": "Overview",
            "link": "/6/adr/"
          },
          {
            "label": "Actions",
            "link": "/6/adr-actions/"
          },
          {
            "label": "Domain",
            "link": "/6/adr-domain/"
          },
          {
            "label": "Payload",
            "link": "/6/adr-payload/"
          },
          {
            "label": "Responders",
            "link": "/6/adr-responders/"
          },
          {
            "label": "Input",
            "link": "/6/adr-input/"
          },
          {
            "label": "Front Controller",
            "link": "/6/adr-front-controller/"
          },
          {
            "label": "Router",
            "link": "/6/adr-router/"
          },
          {
            "label": "Dispatcher",
            "link": "/6/adr-dispatcher/"
          },
          {
            "label": "Middleware",
            "link": "/6/adr-middleware/"
          },
          {
            "label": "Emitter",
            "link": "/6/adr-emitter/"
          },
          {
            "label": "Error Responder",
            "link": "/6/adr-error-responder/"
          },
          {
            "label": "Container",
            "link": "/6/adr-container/"
          },
          {
            "label": "Migrating from MVC",
            "link": "/6/mvc-to-adr/"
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
        "link": "/6/db-layer/"
      },
      {
        "label": "PHQL",
        "link": "/6/db-phql/"
      },
      {
        "label": "ODM",
        "link": "/6/db-odm/"
      },
      "db-models",
      {
        "label": "Behaviors",
        "link": "/6/db-models-behaviors/"
      },
      {
        "label": "Cache",
        "link": "/6/db-models-cache/"
      },
      {
        "label": "Events",
        "link": "/6/db-models-events/"
      },
      {
        "label": "Metadata",
        "link": "/6/db-models-metadata/"
      },
      {
        "label": "Relationships",
        "link": "/6/db-models-relationships/"
      },
      {
        "label": "Transactions",
        "link": "/6/db-models-transactions/"
      },
      {
        "label": "Validators",
        "link": "/6/db-models-validation/"
      },
      "db-pagination",
      {
        "label": "Migrations",
        "link": "https://migrations.phalcon.io"
      },
      {
        "label": "DataMapper",
        "link": "/6/datamapper/"
      }
    ]
  },
  {
    "label": "Front End",
    "collapsed": true,
    "items": [
      {
        "label": "Assets",
        "link": "/6/assets/"
      },
      {
        "label": "Flash Messenger",
        "link": "/6/flash/"
      },
      "forms",
      "image",
      {
        "label": "HTML",
        "collapsed": true,
        "items": [
          {
            "label": "Attributes",
            "link": "/6/html-attributes/"
          },
          {
            "label": "Breadcrumbs",
            "link": "/6/html-breadcrumbs/"
          },
          "html-escaper",
          {
            "label": "Link",
            "link": "/6/html-link/"
          },
          "html-tagfactory"
        ]
      },
      {
        "label": "Tag (legacy)",
        "link": "/6/tag/"
      },
      {
        "label": "View",
        "link": "/6/views/"
      },
      {
        "label": "Volt",
        "link": "/6/volt/"
      }
    ]
  },
  {
    "label": "Business Logic",
    "collapsed": true,
    "items": [
      {
        "label": "Access Control Lists",
        "link": "/6/acl/"
      },
      "annotations",
      {
        "label": "Authentication",
        "link": "/6/auth/"
      },
      "controllers",
      {
        "label": "Dispatcher",
        "link": "/6/dispatcher/"
      },
      {
        "label": "Event Manager",
        "link": "/6/events/"
      },
      {
        "label": "Filters",
        "link": "/6/filter-filter/"
      },
      {
        "label": "Routing",
        "link": "/6/routing/"
      },
      {
        "label": "Sessions",
        "link": "/6/session/"
      },
      {
        "label": "Url",
        "link": "/6/mvc-url/"
      },
      {
        "label": "Validation",
        "link": "/6/filter-validation/"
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
        "link": "/6/config/"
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
            "link": "/6/response/"
          },
          {
            "label": "Cookies",
            "link": "/6/response/"
          },
          {
            "label": "Request",
            "link": "/6/request/"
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
            "link": "/6/translate/"
          }
        ]
      },
      {
        "label": "Queue",
        "link": "/6/queue/"
      },
      {
        "label": "Security",
        "collapsed": true,
        "items": [
          {
            "label": "Cryptography",
            "link": "/6/encryption-crypt/"
          },
          "encryption-security",
          {
            "label": "JWT",
            "link": "/6/encryption-security-jwt/"
          }
        ]
      },
      {
        "label": "Storage",
        "link": "/6/storage/"
      },
      {
        "label": "Utility",
        "collapsed": true,
        "items": [
          {
            "label": "Clock",
            "link": "/6/time-clock/"
          },
          "support-collection",
          "domain",
          "support-helper",
          {
            "label": "Registry",
            "link": "/6/support-registry/"
          },
          "support-settings",
          {
            "label": "Version",
            "link": "/6/support-version/"
          }
        ]
      }
    ]
  },
  {
    "label": "API",
    "link": "/6/api/"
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
