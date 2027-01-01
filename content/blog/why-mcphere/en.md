---
slug: why-mcphere
lang: en
status: published
title: "Why I’m building MCPHere"
description: "There’s a test in the MCPHere demo that fails if a search for mail finds mail. I put that server in the catalog myself. Now I have a test to make sure it sometimes disappears."
category: Engineering
tags: [MCP, MCPHere]
author: MCPHere
published_at: "2027-01-01T14:48:00Z"
updated_at: null
cover: /blog/why-mcphere/en.png
cover_alt: "Why I’m building MCPHere"
---

# Why I’m building MCPHere

Try searching for “mail”. You’ll get one result. Check the read-only box («Только чтение» in the demo) and the card disappears.

The [server description](https://github.com/mcphere-hq/mcphere/blob/v0.1.0/src/main/java/ru/mcphere/sources/Samples.java) is two sentences long. Here’s the translation.

> Search messages by sender and subject. Permissions haven’t been specified yet.

If the agent opens a message, will it still be marked as unread? I was counting on those unread messages to remind me who I owe a reply.

When I built the filter for MCPHere, my open-source catalog of MCP servers, I had to decide what to do with entries like this one. Leave mail in the results? Someone would check the read-only box and I’d be handing them a server whose permissions were a mystery to me.

## How I ended up reading configuration instructions

I asked Codex to recommend an MCP server for searching documentation on my Mac. Every so often I’d like to ask “What was it we didn’t like about PostgreSQL last time?” and get a link to my own notes. I’d do the editing myself.

Codex recommended QMD. I went through the list of tools. Search, fetch one document, fetch several. No editing. Great, ready to install.

Then at the end of the answer, Codex suggested creating a separate user account or running the server in a container with my documents mounted read-only.

Why would I need another account if the agent didn’t even have a command for editing files?

## Who gets to read my files?

Say my notes about PostgreSQL are in `2024-03-15.md`. Nice filename. Now all I have to do is remember the date of the discussion.

The QMD tools in the answer included `query` and `get`. I could use the first to search for PostgreSQL and the second to retrieve the whole document. MCP is the protocol my application uses to discover and call those tools. QMD is the MCP server in this example.

Now I open `2024-03-15.md` in an editor on my Mac and fix a typo. It works. Why would macOS stop another program running under my account from doing the same thing? It’s never seen that list of tools Codex sent me.

If I create a separate account for the server, I can give it permission to read my notes and deny it permission to change them. I can still fix my typo under my own account.

## Where should the search results go?

I might also ask the agent to write up everything it found about PostgreSQL in a separate file. So much for my blanket ban on writing. It can write to `Drafts/postgres.md`. It can’t write to `Archive/2024-03-15.md`.

I came across a similar [request for the Filesystem server](https://github.com/modelcontextprotocol/servers/issues/5348). Someone wanted to specify which of the directories available to the server should be read-only.

The [GitHub MCP server](https://github.com/github/github-mcp-server/blob/main/docs/server-configuration.md) has a `--read-only` flag. If all I wanted was to read discussions, I’d start there. The [author of another request](https://github.com/github/github-mcp-server/issues/3229) wanted the agent to read freely and ask for approval before closing an issue or merging a pull request.

So other people are figuring out permissions too. Would MCPHere help them? What would I offer the author of that second request? Find them a GitHub server on GitHub?

I’d like to see how they picked a server in the first place. Maybe they opened the first setup guide they found and spotted the flag in a minute. I doubt I could save them that minute.

## Five servers, six cards

Search for “document search” in the [demo](https://github.com/mcphere-hq/mcphere/blob/v0.1.0/README.md) and you get two results that look identical at first glance. Both are called «Документы» (Documents). Both work with VS Code. In the [source code](https://github.com/mcphere-hq/mcphere/blob/v0.1.0/src/main/java/ru/mcphere/sources/Samples.java#L23-L29) they even share the same identifier, `documents`. I could get rid of the duplicate.

Which one should I throw out?

| What I’m comparing | Profile A | Profile B |
|---|---|---|
| Search and read | `search_documents`, `read_document` | Same two tools |
| Edit a document | No | `edit_document` |
| Authorization | None required | OAuth |

I kept both. Today I want to find out what we decided about PostgreSQL. A will do. If tomorrow I ask the agent to correct the version number in that same note, there’s nothing in A it can call. B has both the editing tool and an extra permission, `documents.write`.

That’s how one sample server came to have two connection profiles in MCPHere. Click «Сравнить» (Compare) on both cards and you can see the difference without digging through Java like we just did.

Since we’re here, these are two lines from the [search test](https://github.com/mcphere-hq/mcphere/blob/v0.1.0/demo/CoreChecks.java#L35-L40). I’ve left out a few checks in between.

```java
test(ids(c,Map.of("q","поиск по документам","access","read-only")).equals(List.of("A")), "Russian read-only");
test(ids(c,Map.of("q","почта","access","read-only")).isEmpty(), "unknown is not read-only");
```

The first line searches for documents and expects `List.of("A")`. The second searches for mail and expects `isEmpty()`. Same checkbox. We know B can write. We don’t know whether the mail server can. Both drop out of the results.

## What I’d like to know before connecting

The [MCPHere OSS 0.1.0](https://github.com/mcphere-hq/mcphere/releases/tag/v0.1.0) demo has five sample servers and six profiles. You can run the catalog locally and search it in a browser or through the REST API. MCPHere has an MCP server of its own, so I can ask the very agent that got me started on this to find candidates for me.

If I pick profile A right now, absolutely nothing happens to the folder on my Mac. MCPHere doesn’t install the servers it finds or change file permissions. QMD isn’t even in that table.

Ideally, one look at the comparison will tell me which of five setup guides to open. That’s where I’ll look up how to connect my folder.

But what should I put on the card if I ask a server to create a file, it says “Done” and the folder is empty?

In the next post I’ll show how we set up exactly that scenario before testing four real MCP servers.

The last time you connected an MCP server, how did you figure out what the agent would be able to change?

[Run the demo](https://docs.mcphere.ru/en/oss/0.1/installation/) · [Source code](https://github.com/mcphere-hq/mcphere) · [Roadmap](https://github.com/orgs/mcphere-hq/projects/1)
