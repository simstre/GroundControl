export function gameDisplayLabel(game: {
  title?: string;
  gameType: string;
  homeTeam?: { name: string } | null;
  awayTeam?: { name: string } | null;
}): string {
  if (game.homeTeam && game.awayTeam) {
    return `${game.homeTeam.name} vs ${game.awayTeam.name}`;
  }
  if (game.homeTeam) {
    return `${game.homeTeam.name} (${game.gameType})`;
  }
  return game.title || game.gameType;
}
