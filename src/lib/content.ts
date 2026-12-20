import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { cache } from "react";
import { parse } from "yaml";
import { fetchRepos } from "./github.ts";
import type { Content } from "./types.ts";

export const getContent = cache(async (): Promise<Content> => {
  const content = parse(await readFile(join(process.cwd(), "content.yml"), "utf8")) as Content;
  return content.github ? { ...content, projects: await fetchRepos(content.github) } : content;
});
