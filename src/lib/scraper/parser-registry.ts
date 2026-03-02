import type { SiteParser } from "./types";
import { BcsplParser } from "./parsers/bcspl-parser";
import { BccslParser } from "./parsers/bccsl-parser";
import { BcplParser } from "./parsers/bcpl-parser";

const parsers: SiteParser[] = [
  new BcsplParser(),
  new BccslParser(),
  new BcplParser(),
];

export function getParserForUrl(url: string): SiteParser | null {
  return parsers.find((p) => p.matches(url)) || null;
}
