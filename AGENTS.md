# MCPHere website development

- Read README.md and PLAN.md. Check Git status when a repository exists. Preserve local changes.
- Keep the product site independently buildable. Link to the guides and source. Do not copy the documentation generator, application backend or sibling projects into this directory.
- Write project management material in English. Keep English and Russian visitor content aligned, including links, examples and limitations.
- Use only approved public content and clearly labeled sample data. Keep credentials, private planning, customer information and environment files out of the site and build output.
- Never run catalog entries or request their credentials. When live search is introduced, use the public API and enforce visibility on the server.
- Preview on mobile and desktop. Verify keyboard navigation, language switching, links and overflow. Check the generated output for unintended content.
- Show a local preview before publication. Obtain explicit owner approval for repository creation, commit, push, DNS changes and deployment. Keep infrastructure changes separate from site content.

## Release updates

Record the verified tag, deployment and both live URLs in PLAN.md and the matching issue. Before closing the task, check staged, unstaged and untracked files for release work. Verify approved signed commits on the remote branch and their CI. Report pending local evidence and preserve unrelated changes.

For each stable OSS release, including patches, follow the release checklist in PLAN.md. Show vMAJOR.MINOR on both homepages and link it to the exact published GitHub Latest tag. Keep claims, examples and installation links consistent with the release. Preserve dated articles and their historical version references.

## GitHub Projects

Track website tasks on the [private Website board](https://github.com/orgs/mcphere-hq/projects/4/views/2) linked only to `mcphere-hq/mcphere-website`. Check the repository and board visibility before synchronization. Keep WEB keys, milestones, labels, priorities, status and evidence aligned with PLAN.md. Keep the OSS board separate.
