import AtomicNumberMatch from './chemistry/AtomicNumberMatch';
import AtomicPeriodicDragMatchGame from './chemistry/AtomicPeriodicDragMatchGame';
import SpeedTrack from './physics/SpeedTrack';
import MotionTrackGame from './physics/MotionTrackGame';
import GraphReadStarter from './math/GraphReadStarter';
import GraphBridgeGame from './math/GraphBridgeGame';
import type { GameModule, Subject } from './types';

export const games: GameModule[] = [
  {
    id: 'atomic-drag-match',
    subject: 'chemistry',
    title: 'Periodik Tablo: Surukle & Esle',
    description: 'Periyodik tabloda dogru hucreye kartlari birak, seri bonuslari yakala.',
    difficulty: 2,
    estimatedMinutes: 8,
    component: AtomicPeriodicDragMatchGame
  },
  {
    id: 'atomic-number-match',
    subject: 'chemistry',
    title: 'Atomic Number Match',
    description: 'Match the atomic number to the correct element name.',
    difficulty: 1,
    estimatedMinutes: 5,
    component: AtomicNumberMatch
  },
  {
    id: 'speed-track',
    subject: 'physics',
    title: 'Speed Track',
    description: 'Compute speed from distance and time in quick rounds.',
    difficulty: 2,
    estimatedMinutes: 6,
    component: SpeedTrack
  },
  {
    id: 'physics.motion-track',
    subject: 'physics',
    title: 'Motion Track: Drive the Graph',
    description: 'Ivme ile araci kontrol et, hedefe veya hiz profilini tuttur.',
    difficulty: 2,
    estimatedMinutes: 7,
    component: MotionTrackGame
  },
  {
    id: 'graph-read-starter',
    subject: 'math',
    title: 'Graph Read (Starter)',
    description: 'Read velocity-time tables to find the fastest interval.',
    difficulty: 1,
    estimatedMinutes: 4,
    component: GraphReadStarter
  },
  {
    id: 'math.graph-bridge',
    subject: 'math',
    title: 'GraphBridge: Roots & Slopes',
    description: 'Kokleri yerlestir, egimi ve kaydirmayi ayarla; kopru egrisini kosullara gore olustur.',
    difficulty: 3,
    estimatedMinutes: 10,
    component: GraphBridgeGame
  }
];

export const getGamesBySubject = (subject: Subject) => games.filter(game => game.subject === subject);
export const getGameById = (gameId: string) => games.find(game => game.id === gameId);
