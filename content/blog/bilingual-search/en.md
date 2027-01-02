---
slug: bilingual-search
lang: en
status: published
title: "How we improved MCP server search from 45% to 80% without neural networks"
description: "There are six profiles in the catalog. I know exactly which one can show me a database schema. I type the Russian words for “database schema” and get nothing. I change one letter and there it is."
category: Engineering
tags: [MCP, PostgreSQL, Java]
author: MCPHere
published_at: "2027-01-02T06:28:35Z"
updated_at: null
cover: /blog/bilingual-search/en.png
cover_alt: "How we improved MCP server search from 45% to 80% without neural networks"
---

# How we improved MCP server search from 45% to 80% without neural networks

Here’s the description I wrote for profile D in the MCPHere sample catalog.

> Чтение схемы базы данных и поиск по строкам таблиц.

It says you can read the database schema and search table rows. In Russian, “schema” changes its ending depending on its role in the sentence. I wrote «схемы» in the description. In the search box I typed «схема».

I could rewrite the description. It’s my sample data, and that would fix one test. But what about someone typing `database schema` in English? Should I add a translation to the profile? Ask every MCP server author to add a couple of paragraphs in Russian to their README?

I’m building MCPHere so people can find a server for a job and check what permissions their agent will need before connecting. I can hardly expect them to guess which language the author used, let alone which grammatical case.

## How often did search return anything at all?

For a local build of the 0.5 release, I picked 15 tasks and wrote a Russian and an English query for each. I marked the acceptable profiles in advance. If at least one appeared in the first three results, I counted a hit.

Why allow more than one profile? Suppose I need to find a document. Both A and B can do that. If I also check the read-only box, only A qualifies. B has an editing tool.

My target seemed modest. I wanted a useful result for at least 24 of the 30 queries. There are only five servers in the catalog, and one of them has two connection profiles.

I got nine hits out of 15 in Russian and five out of 15 in English.

I opened the list of misses to see which servers had outranked the ones I wanted. All 16 result lists were empty. There was nothing to rank.

## How one letter ruled out a profile

The original search already had a small vocabulary. It mapped «документы», `documents` and `docs` to `document`. That’s why `document search` worked even with a Russian description.

For each remaining query term the search checked whether it occurred anywhere in the profile text. That text includes the server name, description and tool names. One missing term ruled out the entire profile.

I tried PostgreSQL full-text search with the Russian configuration on the same records and queries. It matched «схема» with «схемы». That brought the score to 17 out of 30, still seven short of the target.

Take `application logs`. The profile title is «Журналы приложений». One tool is called `search_logs`, so `logs` is covered. How would PostgreSQL know that `application` here means «приложение»?

## What I changed in MCPHere

I extended the vocabulary and did the extra work at query time. When someone types `application`, search now checks several forms.

```text
application applications приложение приложений приложения
```

Any one of those will do. The second term still has to match. Add the name of a service that doesn’t appear in the profile to `application logs` and the profile drops out.

I also tried an upgrade. I started version 0.4.0 locally with PostgreSQL, replaced the application and kept the database. I compared all six records before and after the restart. The stored search text was identical. I didn’t have to reload the catalog.

The original queries now scored 30 out of 30. I wouldn’t put that number in the headline. I had the list of misses in front of me while I was adding words to the vocabulary.

## Where did 45% and 80% come from?

Before editing the code, I set aside ten more pairs of queries. I wrote them myself, so this wasn’t a blind test. The profiles stayed the same too. What I could check was whether the changes helped with other ways of phrasing a request.

| Search method | Hits in first 30 | Hits in separate 20 | Empty results in separate 20 |
|---|---:|---:|---:|
| Substring | 14 | 9 | 11 |
| PostgreSQL full text | 17 | 10 | 10 |
| Bilingual alternatives | 30 | 16 | 4 |

On the separate set, hits went from nine out of 20 to 16. That’s the 45% and 80% in the headline. Seven more queries got an answer. Each language scored eight out of ten.

The new search ran slower in this test. On the separate set, the 95th percentile for candidate selection was 256 microseconds for substring search, 328 for full text and 346 for the new method. The test read all six rows every time. Those timings include the JDBC round trip and exclude sorting and HTTP. I can’t use them to predict how long someone will wait when the catalog contains thousands of servers.

## When I want an empty result

Mail profile F has a tool named `search_mail`. I want that profile to show up when I search for «почта», Russian for “mail”. I check the read-only box and I want it to disappear.

The sample profile says nothing about the tool’s permissions. However well we translate the word `search`, it won’t tell us whether an unread message will still be unread after the call.

So in each of eight checks I first made sure the search could find the profile without the filter. Then I turned the filter on. I tested unknown permissions, write access and expired evidence. All three methods excluded those profiles.

## Four queries I left alone

«Уровень события», «обновить задачу», `event level` and `mail by sender`.

The first one stings. It means “event level”. I opened the log profile and read «по периоду и уровню события», or “by time period and event level”. Another grammatical ending.

I could add a few more words in a minute. Then I’d have to come up with yet another set of test queries. By now I know the wording of all six profiles a little too well.

How would you ask your agent to find an MCP server? [Share an example in the search discussion](https://github.com/mcphere-hq/mcphere/issues/14). I’d love to see the wording you’d actually use, even if you already know the server’s name.

[Sample data in v0.4.0](https://github.com/mcphere-hq/mcphere/blob/v0.4.0/src/main/java/ru/mcphere/sources/Samples.java) · [Baseline results](https://github.com/mcphere-hq/mcphere/issues/5) · [Version 0.5 plan](https://github.com/mcphere-hq/mcphere/milestone/4) · [Dataset v1 results](https://github.com/mcphere-hq/mcphere/blob/v0.5.0/docs/development/MCPH-16-search.md) · [Release v0.5.0](https://github.com/mcphere-hq/mcphere/releases/tag/v0.5.0)
