import { MatchPlayer } from "../../models/MatchPlayer";

export interface IMatchPlayerRepository {
  add(player: MatchPlayer): Promise<MatchPlayer>;
  findByMatchId(matchId: number): Promise<MatchPlayer[]>;
}
