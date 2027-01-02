---
slug: connection-profiles
lang: en
status: published
title: "How to connect one MCP server to VS Code, Claude Code and Codex"
description: "In the MCPHere demo, I pick a document search profile and switch from VS Code to Codex. The server address stays the same. A warning appears next to the configuration. What changed?"
category: Engineering
tags: [MCP, VS Code, Claude Code, Codex]
author: MCPHere
published_at: "2027-01-02T04:34:17Z"
updated_at: null
cover: /blog/connection-profiles/en.png
cover_alt: "How to connect one MCP server to VS Code, Claude Code and Codex"
---

# How to connect one MCP server to VS Code, Claude Code and Codex

Your project already has a `.vscode/mcp.json` file. You open the same project in Claude Code and want to ask the same server a question. You copy the file to the project root and rename it `.mcp.json`. The JSON looks fine. Where did the server go?

Look at the first key. VS Code calls it `servers`. Claude Code looks for `mcpServers`. If you’re using Codex, put both files aside. You’ll need TOML.

In MCPHere 0.3 I added a client selector. Three templates sounded straightforward until I looked at the permission check on the profile card. What should happen to that check when you switch clients?

## Connect the catalog first

MCPHere has its own MCP server. An agent can use it to search the catalog and compare permissions. We’ll use that server for all three examples. You only need to follow the steps for your client.

I used the [v0.3.0 source archive](https://github.com/mcphere-hq/mcphere/releases/tag/v0.3.0). You’ll need Bash and JDK 21. Extract the archive and run these two commands from its root.

```sh
bash scripts/build-demo.sh
java -jar dist/mcphere-demo.jar
```

Leave the terminal open. Open `http://127.0.0.1:8080/` in a browser to see the catalog. The client needs the address ending in `/mcp`. In this example Java and the client run on the same machine.

Start in an empty project folder. If you have an existing configuration, merge just the `mcphere` entry into the appropriate section to keep your other servers.

## Three files for one address

**VS Code.** Create the [configuration file](https://code.visualstudio.com/docs/agents/reference/mcp-configuration) `.vscode/mcp.json` in your project. Click Start above the entry if the server hasn’t started yet.

```json
{
  "servers": {
    "mcphere": {
      "type": "http",
      "url": "http://127.0.0.1:8080/mcp"
    }
  }
}
```

**Claude Code.** Create the [project configuration](https://code.claude.com/docs/en/mcp) in `.mcp.json` at the project root. Launch Claude Code in that folder. Review the address before approving the connection. Use `/mcp` to check the server status.

```json
{
  "mcpServers": {
    "mcphere": {
      "type": "http",
      "url": "http://127.0.0.1:8080/mcp"
    }
  }
}
```

**Codex.** In a trusted project, open [Codex settings](https://developers.openai.com/codex/mcp/) in `.codex/config.toml`. Save the file, start a new Codex CLI session in that project and enter `/mcp`.

```toml
[mcp_servers.mcphere]
url = "http://127.0.0.1:8080/mcp"
```

## Check what you connected

I’d start with a question I already know the answer to. Ask the agent to call the catalog tool explicitly.

> Call search_servers on mcphere. Search for “document search” with the read-only filter. Show the profile ID and explain why it matched.

Look for the tool call in the chat. The sample catalog should return profile **A**. If the agent just explains how to search documents, check whether it can see four tools on `mcphere` — `search_servers`, `get_server`, `compare_profiles` and `get_setup`.

What if you ask the agent “Which version of PostgreSQL did we settle on, and where did we write that down?” The catalog has no tool for reading those documents. It can tell you which server might do the job. That’s where profile A comes in.

## Why Codex gets a warning

In the browser, open profile A and switch the setup client from VS Code to Codex. The configuration shows `https://example.invalid/docs/A/mcp`. That’s a placeholder for a document server. Don’t connect to it. Keep the local catalog URL in your file.

Two fields in the [release test](https://github.com/mcphere-hq/mcphere/blob/v0.3.0/scripts/smoke.py#L132-L147) explain the warning. Here’s the relevant part of the Codex response.

```json
{
  "testedClient": "vscode",
  "reason": "FORMAT_ONLY"
}
```

The sample evidence applies to VS Code. For that client the catalog returns `VERIFIED_TEMPLATE`. It can prepare a configuration for Claude Code and Codex too. How could it know which account you’ll use in another client or what that account can do?

Imagine opening a knowledge base with a reader account in your editor. In the terminal you sign in with your usual editor account. Say you spot a typo in the PostgreSQL note. Both accounts use the same link, but the reader account can’t save a correction.

For a real server I’d check the account and available tools in the new client. If the documents must stay unchanged, I’d grant that account read-only access and test the restriction on a disposable document.

## What I checked

I rebuilt the v0.3.0 demo. All 53 checks passed. Here’s what the test for profile A actually checks. It requests the configuration over REST and MCP, compares the responses and checks the settings against [samples for all three clients](https://github.com/mcphere-hq/mcphere/tree/v0.3.0/scripts/fixtures/setup).

The [release report](https://github.com/mcphere-hq/mcphere/blob/v0.3.0/docs/development/v0.3.0-review.md) records a separate check. Codex CLI 0.180.0 parsed the TOML, Claude Code 2.1.352 asked for approval and VS Code 1.151.1 imported the entry through its CLI. That experiment tested whether the clients understood the configuration. Nobody connected to the sample document server.

Stop the demo with Ctrl+C when you’re done. When you connect a real server, start with the same two questions. Which account am I using? What can it change?

[Guide for 0.3](https://docs.mcphere.ru/en/oss/0.3/mcp/) · [Source code](https://github.com/mcphere-hq/mcphere/tree/v0.3.0)
