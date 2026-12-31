# Product website delivery plan

## 1. Static homepage

- Explain why two profiles for the same MCP server can require different permissions.
- Show a labeled document search example. Profile A reads documents. Profile B also writes them. Unknown permissions do not qualify for read-only access.
- Offer local setup instructions and a link to the public source. Use verified guide links until the documentation domain is available.
- Prepare English and Russian previews. Reserve live search for a working catalog integration.

Acceptance requires a visitor to identify the read-only profile, switch languages and find the local setup instructions without signing in. Check mobile and desktop layouts and keyboard navigation.

## 2. Publication review

Confirm hosting, the canonical domain and the proposed www redirect. Check HTTPS on both hosts and verify that paths and query strings survive a single redirect. Preview the exact build and record the recovery procedure before requesting approval to publish.

## 3. Catalog integration

Agree on the public API contract before adding search, categories and comparison. Verify that local and demo entries cannot appear in public results or direct lookups. Cover loading, empty results and service failures.

## Website task register

Track each WEB key on the [private website board](https://github.com/orgs/mcphere-hq/projects/4/views/2). Keep issue state and project status aligned with verification evidence. Local testing covers the preview only. Publication requires a separate decision.

| Key | Milestone | Priority | Status | Task and acceptance criteria |
|---|---|---|---|---|
| [WEB-01](https://github.com/mcphere-hq/mcphere-website/issues/1) | Static homepage | P1 | Tested locally | Provide Russian and English entry points, preserve the selected language on reload and link to local setup instructions. |
| [WEB-02](https://github.com/mcphere-hq/mcphere-website/issues/2) | Static homepage | P1 | Tested locally | Show sample profiles A and B. The keyboard-accessible read-only switch must exclude B and explain why unknown permissions are excluded. |
| [WEB-03](https://github.com/mcphere-hq/mcphere-website/issues/3) | Static homepage | P1 | Tested locally | Apply the cobalt palette and shared mark. Verify the header, SVG, ICO and touch icon. Check the avatar crop and export sizes in the [asset inventory](brand/README.md). |
| [WEB-04](https://github.com/mcphere-hq/mcphere-website/issues/4) | Publication review | P1 | Todo | Automate checks for mobile and desktop widths, keyboard navigation, language switching, favicon requests and broken links. |
| [WEB-05](https://github.com/mcphere-hq/mcphere-website/issues/5) | Publication review | P0 | Todo | Review the public file list and preview the exact revision with its recovery procedure. Record the hosting and canonical URL decision before publication. |
| [WEB-06](https://github.com/mcphere-hq/mcphere-website/issues/6) | Publication review | P0 | Todo | After approval, publish the reviewed site. Verify HTTPS, canonical host and any approved www redirect including path and query preservation. |
| [WEB-07](https://github.com/mcphere-hq/mcphere-website/issues/7) | Catalog integration | P1 | Todo | Agree on the public data contract. Test search, comparison, direct lookups, empty results and failures before enabling live results. |

### Local evidence on 2026-12-31

- WEB-01 and WEB-02. Chromium checks covered both languages, the installation link, keyboard toggling and horizontal overflow at 320, 390, 768, 1024 and 1440 pixels.
- WEB-03. Local checks verified the three icon responses and the brand archive. Uploading assets to external profiles is outside the preview.
