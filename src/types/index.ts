export interface Team {
  id: string;
  name: string;
  logo: string | null;
  captain: string;
  created_at: string;
  total_kills?: number;
  total_points?: number;
}

export interface Match {
  id: string;
  match_number: number;
  created_at: string;
}

export interface Result {
  id: string;
  team_id: string;
  match_id: string;
  placement: number | null;
  kills: number | null;
  placement_points: number;
  kill_points: number;
  total_points: number;
  confidence: number | null;
  image_url: string | null;
  image_hash: string;
  created_at: string;
  teams?: Team;
  matches?: Match;
}

export interface AiDetection {
  placement: number | null;
  kills: number | null;
  confidence: number | null;
}

export interface UploadResultResponse {
  result: Result;
  aiDetection: AiDetection;
}

export interface LeaderboardEntry {
  rank: number;
  team: Team;
  total_kills: number;
  total_points: number;
  match_count: number;
}

export interface DashboardStats {
  totalTeams: number;
  totalMatches: number;
  totalKills: number;
  totalPoints: number;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
  errors?: { field: string; message: string }[];
}
