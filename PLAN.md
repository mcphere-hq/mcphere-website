# Product website delivery plan

## Checklist for every stable OSS release

- Compare both homepages with [GitHub Latest](https://github.com/mcphere-hq/mcphere/releases/latest). Open or update a Website issue for the target tag.
- Show vMAJOR.MINOR in the homepage label. Update the exact release tag in the link, summary, examples and affected metadata in Russian and English. Check that the installation links lead to live guides for the matching major.minor line in the selected language.
- Preview both languages on mobile and desktop. After publication approval, deploy and verify the live pages and destinations. Record the tag, URLs and UTC check date before closing the issue.

## 1. Static homepage

- Explain why two profiles for the same MCP server can require different permissions.
- Show a labeled document search example. Profile A reads documents. Profile B also writes them. Unknown permissions do not qualify for read-only access.
- Offer local setup instructions and a link to the public source. Use verified guide links until the documentation domain is available.
- Prepare English and Russian previews. Reserve live search for a working catalog integration.

Acceptance requires a visitor to identify the read-only profile, switch languages and find the local setup instructions without signing in. Check mobile and desktop layouts and keyboard navigation.

## 2. Publication review

Publish directly from this public repository using GitHub Actions. Keep the Website project board private. Check HTTPS on both hosts and verify that paths and query strings survive a single redirect. Preview the exact build and record the recovery procedure before requesting approval to publish.

## 3. Catalog integration

Agree on the public API contract before adding search, categories and comparison. Verify that local and demo entries cannot appear in public results or direct lookups. Cover loading, empty results and service failures.

## Website task register

Track each WEB key on the [private website board](https://github.com/orgs/mcphere-hq/projects/4/views/2). Keep issue state and project status aligned with verification evidence. Local testing covers the preview only. Publication requires a separate decision.

| Key | Milestone | Priority | Status | Task and acceptance criteria |
|---|---|---|---|---|
| [WEB-01](https://github.com/mcphere-hq/mcphere-website/issues/1) | Static homepage | P1 | Tested locally | Provide Russian and English entry points, preserve the selected language on reload and link to local setup instructions. |
| [WEB-02](https://github.com/mcphere-hq/mcphere-website/issues/2) | Static homepage | P1 | Tested locally | Show sample profiles A and B. The keyboard-accessible read-only switch must exclude B and explain why unknown permissions are excluded. |
| [WEB-03](https://github.com/mcphere-hq/mcphere-website/issues/3) | Static homepage | P1 | Tested locally | Apply the cobalt palette and shared mark. Verify the header, SVG, ICO and touch icon. Check the avatar crop and export sizes in the [asset inventory](brand/README.md). |
| [WEB-04](https://github.com/mcphere-hq/mcphere-website/issues/4) | Publication review | P1 | Done | Automate checks for mobile and desktop widths, keyboard navigation, language switching, favicon requests and broken links. |
| [WEB-05](https://github.com/mcphere-hq/mcphere-website/issues/5) | Publication review | P0 | Done | Review the public file list and preview the exact revision with its recovery procedure. Record the hosting and canonical URL decision before publication. |
| [WEB-06](https://github.com/mcphere-hq/mcphere-website/issues/6) | Publication review | P0 | In Progress | After approval, publish the reviewed site. Verify HTTPS, canonical host and any approved www redirect including path and query preservation. |
| [WEB-07](https://github.com/mcphere-hq/mcphere-website/issues/7) | Catalog integration | P1 | Todo | Agree on the public data contract. Test search, comparison, direct lookups, empty results and failures before enabling live results. |
| [WEB-08](https://github.com/mcphere-hq/mcphere-website/issues/8) | Publication review | P1 | Done | Serve localized social cards in static HTML. Check both images and canonical URLs. |
| [WEB-21](https://github.com/mcphere-hq/mcphere-website/issues/21) | Static homepage | P1 | In Progress | Align the bilingual product site with v0.2.0 and verify release and installation links. |
| [WEB-22](https://github.com/mcphere-hq/mcphere-website/issues/22) | Static homepage | P1 | Tested locally | Compare OSS, Cloud and Enterprise. Both languages passed at five widths. Approved for publication. |
| [WEB-24](https://github.com/mcphere-hq/mcphere-website/issues/24) | Static homepage | P1 | Done | [Deployment](https://github.com/mcphere-hq/mcphere-website/actions/runs/53196267704) verified on 2027-01-01 UTC. Both homepages link to v0.3.0 and localized 0.3 guides. All 27 public files matched. |
| [WEB-26](https://github.com/mcphere-hq/mcphere-website/issues/26) | Static homepage | P1 | Done | Published on 2027-01-02 UTC. Verified v0.4, the exact release and both installation links at 390 and 1440 px. |
| [WEB-29](https://github.com/mcphere-hq/mcphere-website/issues/29) | Static homepage | P1 | Done | [Published cfb7f5d](https://github.com/mcphere-hq/mcphere-website/actions/runs/53259768728) on 2027-01-02 UTC. Verified both locales, v0.5.0 links, 0.5 installation guides and all 31 live files. |
| [WEB-31](https://github.com/mcphere-hq/mcphere-website/issues/31) | Static homepage | P1 | Done | Verified [Russian](https://mcphere.ru/) and [English](https://mcphere.ru/en/) homepages over HTTPS on 2027-01-02 UTC at 390 and 1440 pixels. Both show v0.6, link to v0.6.0 and open the matching 0.6 installation guide. [Deployment](https://github.com/mcphere-hq/mcphere-website/actions/runs/53280061042) published signed commit 76a4320. Both homepages, blog indexes and social cards matched the reviewed files. The www redirect preserved the path and query. |
| [WEB-33](https://github.com/mcphere-hq/mcphere-website/issues/33) | Static homepage | P1 | Done | [Deployment](https://github.com/mcphere-hq/mcphere-website/actions/runs/53300426785) published signed commit 469c72f. Verified [Russian](https://mcphere.ru/) and [English](https://mcphere.ru/en/) over HTTPS on 2027-01-02 UTC at 390 and 1440 pixels. Both show v0.7 and link to v0.7.0 and the matching installation guide. Homepages, blog indexes and social cards matched the preview. The www redirect preserved the path and query. |

### Direct publication on 2027-01-01

WEB-06 supersedes the earlier two-repository plan. Keep the reviewed file digest and migrate mcphere.ru to this repository. Verify the website, www redirect, TLS and independent documentation domain before retiring the old site. If the switch fails, restore the previous Pages binding and verify the original deployment. The GitHub Pages DNS targets stay the same.

### Historical candidate verification on 2027-01-01

[Website CI](https://github.com/mcphere-hq/mcphere-website/actions/runs/53045146632) passed on signed revision `75c2c50`. Its public directory matches the complete [preview tree](https://github.com/mcphere-hq/mcphere-hq.github.io/tree/7abc212) in the separate public repository. GitHub automatically selected its empty main branch for Pages and rejected deactivation (HTTP 422). The default site returned 404. Updating public main will trigger publishing. WEB-06 requires approval before that update or DNS changes.

WEB-04 passed three Chromium runs at 320, 390, 768, 1024 and 1440 pixels in each language. Switching languages immediately after navigating to the example now preserves the fragment. All five external links returned HTTP 200. The workflow passed actionlint. Remote CI passed.

WEB-05 reviewed the static files from `6758783` with the checks in `87713e7`. The ten files in public/ have manifest SHA-256 `80154d256977b7a2223b5591b45029df8d6604aa95b08375786a56d2c518a14d`. Reproduce the digest with npm test and match it to the signed revision before deploying. Screenshots are local in dist/. The private repository has Pages disabled and the organization uses GitHub Free.

The first deployment used a separate static repository. This approach has been superseded. See [Pages availability](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages). Use https://mcphere.ru/ as canonical and check www redirects with /en/?ref=example. Leave docs.mcphere.ru untouched. Record current DNS and TTL before cutover. If the first launch fails, restore the previous apex and www records before removing the domain binding. For later regressions, redeploy the last verified file set and repeat HTTPS, redirect and page checks.

WEB-08 passed static checks and Chromium tests at 320, 390 and 1440 pixels. Both language routes, the legacy query, keyboard filtering, installation links and PNG decoding passed. CI passed. Publication is tracked in WEB-06.

### Local evidence on 2026-12-31

- WEB-01 and WEB-02. Chromium checks covered both languages, the installation link, keyboard toggling and horizontal overflow at 320, 390, 768, 1024 and 1440 pixels.
- WEB-03. Local checks verified the three icon responses and the brand archive. Uploading assets to external profiles is outside the preview.
