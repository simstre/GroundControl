export interface ScrapedGame {
  date: string;
  startTime: string;
  endTime: string;
  homeTeam: string;
  awayTeam: string;
  division: string;
  ageBracket: string;
  gender: string;
  gameType: string;
}

export interface ParserConfig {
  club?: string;
  division?: string;
  gender?: string;
  ageBracket?: string;
  registrationYear?: number;
  season?: string;
}

export interface SiteParser {
  name: string;
  matches(url: string): boolean;
  parse(url: string, config: ParserConfig): Promise<ScrapedGame[]>;
}
