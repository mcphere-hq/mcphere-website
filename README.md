# MCPHere website

This project owns the public product site for MCPHere. Its first page will help visitors understand how to select an MCP connection profile with the permissions their task requires.

## Scope

| Destination | Responsibility |
|---|---|
| `mcphere.ru` | Product homepage, sample comparison and links to the source and guides |
| `www.mcphere.ru` | Planned permanent redirect to the same path and query on the primary domain |
| `docs.mcphere.ru` | Separate documentation portal maintained with [MCPHere OSS](https://github.com/mcphere-hq/mcphere) |

## First milestone

The static preview lives in `public/` and needs no build step. From the project root, run `python3 -m http.server 56810 --bind 127.0.0.1 --directory public`. Open [Russian](http://127.0.0.1:56810/) or [English](http://127.0.0.1:56810/en/). No deployment is configured. See the [delivery plan](PLAN.md) and [contributor instructions](AGENTS.md).

The preview uses a local interactive example. Live search and catalog results depend on a public API and a separate review of which records can appear.

Cobalt is the default palette. Use `#255be6` for accents, `#1d53d9` for primary actions and `#102148` for headings. Green and orange distinguish read and write permissions. The optional `?theme=blue` preview enables the palette comparison controls.

Edit homepage.html and run `python3 scripts/build.py` to refresh both static pages. Run `python3 scripts/build.py --check` and `python3 scripts/test_social.py` before submitting changes. Share /en/ for English previews. Legacy ?lang=en links redirect in the browser only.

## Release checks

Use Node.js 26 and Python 3. Run `npm ci --ignore-scripts`, then `npx --no-install playwright install chromium --only-shell`. Run `npm test` locally or `CHECK_EXTERNAL=1 npm test` to include the documentation and GitHub links. The checks use a temporary loopback server and write screenshots to dist/. Only the ten allowlisted files under public/ are eligible for hosting. The digest covers sorted relative paths, a NUL separator after each path, and the corresponding binary SHA-256 file hashes. The preview workflow has no deployment step.

## Hosting decision

Keep development and website issues in this private repository. Use a separate public repository at `mcphere-hq/mcphere-hq.github.io` with independent Git history. The primary host is `mcphere.ru`. Redirect `www.mcphere.ru` to the same path and query on the primary host. The documentation site retains its own Pages configuration.

Run `CHECK_EXTERNAL=1 npm run package:site` to test and export the exact reviewed bytes into a fresh directory under `dist/`. Compare the printed digest with the reviewed candidate. Copy only that directory's contents into the public checkout. Keep any hosting configuration such as CNAME separate. Never mirror the source repository or upload the entire dist directory. See PLAN.md for rollback.
