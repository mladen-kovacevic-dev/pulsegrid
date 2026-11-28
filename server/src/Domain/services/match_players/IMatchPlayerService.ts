import { AddMatchPlayerDto } from "../../DTOs/match_players/AddMatchPlayerDto";
import { MatchPlayerDto } from "../../DTOs/match_players/MatchPlayerDto";

export interface IMatchPlayerService {
  add(dto: AddMatchPlayerDto, captainUserId: number): Promise<{ success: boolean; message: string; player: MatchPlayerDto }>;
  getByMatchId(matchId: number): Promise<MatchPlayerDto[]>;
}
