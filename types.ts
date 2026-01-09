
export interface GuessRecord {
  value: number;
  timestamp: number;
  feedback: string;
}

export enum GameStatus {
  STARTING = 'STARTING',
  PLAYING = 'PLAYING',
  WON = 'WON'
}

export interface GameState {
  target: number;
  guesses: GuessRecord[];
  status: GameStatus;
  aiComment: string;
  isThinking: boolean;
}
