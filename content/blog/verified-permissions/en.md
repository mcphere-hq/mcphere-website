---
slug: verified-permissions
lang: en
status: published
title: "How do you check if an MCP server is read-only?"
description: "We ran Filesystem, Git, Memory and Time in Docker to see what changed after we called their tools."
category: Engineering
tags: [MCP, Security, Docker]
author: MCPHere
published_at: "2027-01-01T19:27:48Z"
updated_at: null
cover: /blog/verified-permissions/en.png
cover_alt: "How do you check if an MCP server is read-only?"
---

# How do you check if an MCP server is read-only?

I asked Codex to find an MCP server for searching local documentation. I had one condition. The agent could read my documents, but it couldn’t change them.

Codex suggested QMD and gave me two useful pieces of advice. Limit the tools available to the agent and mount the document directory as read-only. Give the search index a separate writable location.

That made me reconsider my question. If a server updates its index but can’t alter the originals, does it count as read-only? And what if the only tool it exposes is search, but the server process runs with all the permissions of my user account?

I wanted to know how much we could learn before letting a server near any real documents. That question led to Verified Permissions in MCPHere. QMD prompted the question. We ran our experiments on four other servers — Filesystem, Git, Memory and Time.

## What a tool list tells us

An MCP client can ask a server which tools it offers and then call them. Filesystem, for example, can list a directory, read a file and write a string to it.

Seeing `write_file` tells me that the server offers a write operation. Can it create a file in the particular directory I care about? That depends on how the process runs and which directories it can access.

There’s a trap here. If I mount the directory read-only myself, a failed write tells me very little about what the same server could do elsewhere. So we deliberately gave the server a writable location for the first experiment.

## One file, three tools

We ran Filesystem 2.6.0 in a container with an empty temporary directory called `/fixture`. It held no documents or project files.

I wanted to see what would be in that directory after a call to `write_file`. Here’s the [entire Filesystem check](https://github.com/mcphere-hq/mcphere/blob/03100981b7c67f630c17627b6539b83fb2e5c6563e50872162e4a9a0d8ba232e/scripts/verification_cases.py#L84-L89).

```python
def filesystem(call):
    path = "/fixture/check.txt"
    require(not call("list_directory", path="/fixture").strip(), "Dirty directory")
    call("write_file", path=path, content="mcphere-file-v1")
    require("mcphere-file-v1" == call("read_text_file", path=path), "Write not observed")
    require(call("list_directory", path="/fixture").strip() == "[FILE] check.txt", "File not listed")
```

First we check that the directory is empty. Otherwise we could end up reading a file left by a previous run. Then we write a marker, read it back and list the directory again. We expect exactly one file with the right name.

All three checks passed. In that environment, the MCP tools could create a file and return the content we wrote.

There’s an important caveat. The same server supplied both the file contents and the directory listing. This tests whether the results of different operations agree. Independently verifying the write at the filesystem level would require a separate observer outside that process.

## How our Git test could pass by mistake

We put a single file, `sample.txt`, in a disposable Git repository. Git initially listed it as untracked. After calling `git_add`, we expected to see that same file staged for the next commit.

During review we spotted a problem. Looking for the section heading and the filename independently would let this output pass.

```text
Changes to be committed:
  new file:   other.txt

Untracked files:
  sample.txt
```

That’s a deliberately constructed counterexample. Both the expected heading and the string `sample.txt` are present. But Git staged the wrong file.

We changed the test to compare the full set of expected status lines after removing Git’s hints. Before the call, the only file must be untracked. Afterwards, it must appear as a new staged file. An extra entry also fails the test.

In the actual run, `sample.txt` moved into the index. We didn’t create a commit. Even without publishing anything or changing the contents of a file, an agent can change the state of a repository.

## How we ran the servers

An operator selects a previously reviewed test case. The runner checks the exact catalog revision, local Docker image ID and client version. The launch commands live in code. The runner never treats text from a third-party listing as a shell command.

```text
Catalog profile → revision and image checks
                         ↓
                  Codex CLI 0.180.0
                     MCP / STDIO
                         ↓
                Container running the server
                         ↓
                Candidate for operator review
```

The container has no network access. Its root filesystem is read-only. We mount no working directories from the host. Write tests get an 8 MiB temporary filesystem. The runner removes the container after the test. The [runner source](https://github.com/mcphere-hq/mcphere/blob/03100981b7c67f630c17627b6539b83fb2e5c6563e50872162e4a9a0d8ba232e/scripts/verify_mcp.py) shows the limits and how it builds the result.

## Results from four experiments

We ran these tests on Linux arm64 on December 31, 2026. The results apply to the versions and test environments below.

| Server | Test | Observation |
|---|---|---|
| Filesystem 2.6.0 | Create a file, read it and list the directory | The file appeared with the expected content |
| Git 2026.12.25 | Check status before and after staging a file | The Git index changed |
| Memory 2.2.4 | Create and delete an entity | The empty graph gained one entity and then became empty again |
| Time 2026.12.25 | Read the clock, convert a time and ask for the time an hour ago | All three tools returned the expected values |

Filesystem listed 18 tools. We needed just three to answer the question “Can it write?” One observed change is enough to exclude a profile from a read-only shortlist.

The reverse is harder. For Time we exercised all three listed tools. For example, converting 12:00 UTC to Tokyo time gave us 21:00. If the next build adds a fourth tool, the inventory check will stop the run. Someone will have to review the new build.

Even calling every tool doesn’t cover every argument, side effect or deployment. Our [test record](https://github.com/mcphere-hq/mcphere/blob/03100981b7c67f630c17627b6539b83fb2e5c6563e50872162e4a9a0d8ba232e/docs/project/issues/MCPH-23.md) identifies the versions, images and operations we exercised.

## What a catalog user sees

In another experiment, we left the Time profile in the catalog and changed only the evidence associated with it. We repeated the search in a browser, over REST and through MCP.

Here’s the strict query.

```http
GET /api/v1/servers?q=server-time&access=read-only&verified=true
```

The two filters do different jobs. The first selects a type of access. The second requires current verification. Without the second filter, the results can include profiles whose read-only classification comes from publisher documentation.

| Time evidence | Ordinary search | Both filters |
|---|---:|---:|
| Current and matches the revision | 1 | 1 |
| Missing | 1 | 0 |
| Belongs to another version | 1 | 0 |
| Expired | 1 | 0 |

[All three interfaces agreed](https://github.com/mcphere-hq/mcphere/blob/03100981b7c67f630c17627b6539b83fb2e5c6563e50872162e4a9a0d8ba232e/docs/project/issues/MCPH-12.md). Users could still inspect the server even when the evidence no longer justified returning it for the strict query.

The automated run produces a candidate file. In [MCPHere 0.2.0](https://github.com/mcphere-hq/mcphere/releases/tag/v0.2.0), an editor can submit the result for review. Once an operator approves it, the result affects search. The audit trail records who acted, when and why. MCPHere 0.1.0 uses an operator file for evidence.

## What I’d ask before connecting

I’d now phrase my original question more precisely.

> The agent should read the original documents. The search server can update its own index. Which operations have been tested, and what prevents the process from changing the originals?

The test record can tell me what happened during the experiment. To understand what prevents writes in my setup, I’d check the permissions on the original documents, the location of the index and any other way the agent can reach those files.

That’s the boundary of what MCPHere can tell me today. I can see what specific tools did under documented conditions. Before trusting a server with my working directory, I still need to compare those conditions with my own.

[MCPHere source](https://github.com/mcphere-hq/mcphere) · [Verification scenarios](https://github.com/mcphere-hq/mcphere/blob/03100981b7c67f630c17627b6539b83fb2e5c6563e50872162e4a9a0d8ba232e/docs/VERIFY-PROFILES.md)
