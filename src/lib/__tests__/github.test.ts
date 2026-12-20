import assert from "node:assert/strict";
import { test } from "node:test";

import { excludedRepos, toProjects } from "../github.ts";

test("maps repos to projects, dropping non-https links", () => {
  const [project] = toProjects([
    {
      name: "chat-app",
      description: null,
      url: "https://github.com/u/chat-app",
      homepageUrl: "javascript:alert(1)",
      languages: { nodes: [{ name: "JavaScript" }] },
      repositoryTopics: { nodes: [{ topic: { name: "socket-io" } }, { topic: { name: "javascript" } }] },
    },
  ]);
  assert.deepEqual(project, {
    name: "chat-app",
    description: "",
    stack: ["JavaScript", "socket-io"],
    github: "https://github.com/u/chat-app",
    url: undefined,
  });
});

test("drops excluded repos, ignoring case, and keeps the order of the rest", () => {
  const repo = (name: string) => ({
    name,
    description: null,
    url: `https://github.com/u/${name}`,
    homepageUrl: null,
    languages: { nodes: [] },
    repositoryTopics: { nodes: [] },
  });
  const projects = toProjects([repo("b"), repo("Dotfiles"), repo("a")], ["dotfiles", "missing"]);
  assert.deepEqual(projects.map((p) => p.name), ["b", "a"]);
});

test("PROJECTS_EXCLUDE replaces the content.yml list, which applies when it is unset or blank", () => {
  assert.deepEqual(excludedRepos(" a, b ,,", ["c"]), ["a", "b"]);
  assert.deepEqual(excludedRepos("", ["c"]), ["c"]);
  assert.deepEqual(excludedRepos(undefined, null), []);
});
