import type { GameResult, Subject } from '../games/types';

export type RootStackParamList = {
  Tabs: undefined;
  SubjectHub: { subject: Subject };
  GameRunner: { gameId: string };
  Results: { result: GameResult };
};

export type HomeTabParamList = {
  Home: undefined;
  Progress: undefined;
  Settings: undefined;
};
