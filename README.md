# MCPHere website

This project owns the public product site for MCPHere. Its first page will help visitors understand how to select an MCP connection profile with the permissions their task requires.

## Scope

| Destination | Responsibility |
|---|---|
| `mcphere.ru` | Product homepage, sample comparison and links to the source and guides |
| `www.mcphere.ru` | Proposed permanent redirect to the same path and query on the primary domain |
| `docs.mcphere.ru` | Separate documentation portal maintained with [MCPHere OSS](https://github.com/mcphere-hq/mcphere) |

## First milestone

The static preview lives in `public/` and needs no build step. From the project root, run `python3 -m http.server 56810 --bind 127.0.0.1 --directory public`. Open [Russian](http://127.0.0.1:56810/) or [English](http://127.0.0.1:56810/?lang=en). No deployment is configured. See the [delivery plan](PLAN.md) and [contributor instructions](AGENTS.md).

The preview uses a local interactive example. Live search and catalog results depend on a public API and a separate review of which records can appear.

Cobalt is the default palette. Use `#255be6` for accents, `#1d53d9` for primary actions and `#102148` for headings. Green and orange distinguish read and write permissions. The optional `?theme=blue` preview enables the palette comparison controls.
