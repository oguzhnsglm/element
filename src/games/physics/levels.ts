export type GoalType = 'stop_at_target' | 'cruise_control' | 'match_profile';

export interface VelocitySegment {
  start: number;
  end: number;
  targetV: number;
  tolerance: number;
}

export interface LevelConfig {
  id: string;
  title: string;
  description: string;
  durationSec: number;
  goalType: GoalType;
  params: {
    targetX?: number;
    targetRange?: [number, number];
    targetTime?: number;
    vMin?: number;
    vMax?: number;
    cruiseDuration?: number;
    band?: [number, number];
    profile?: VelocitySegment[];
  };
  hint: string;
}

export const LEVELS: LevelConfig[] = [
  {
    id: 'lvl1-stop',
    title: 'Görev 1: Stop in the Zone',
    description: 'x~100 m neon bölgesine 12 s içinde gir, v<=1 m/s ile dur.',
    durationSec: 12,
    goalType: 'stop_at_target',
    params: {
      targetX: 100,
      targetRange: [95, 105],
      targetTime: 12
    },
    hint: 'Hedefe yaklaşırken fren ivmesini kademeli ver, v~0 iken bölgeye süzül.'
  },
  {
    id: 'lvl2-cruise',
    title: 'Görev 2: Cruise Control',
    description: 'v bandını (8-12 m/s) 6 s koru, hız okunu sabit tut.',
    durationSec: 12,
    goalType: 'cruise_control',
    params: {
      vMin: 8,
      vMax: 12,
      cruiseDuration: 6,
      band: [60, 120]
    },
    hint: 'İvmeyi küçük tut; banda girdiğinde a~0 yap, gerekirse minik düzeltmeler.'
  },
  {
    id: 'lvl3-profile',
    title: 'Görev 3: Match the Profile',
    description: '0-3 s hızlan, 3-6 s 10 m/s\'te kal, 6-8 s frenleyip 0\'a in.',
    durationSec: 10,
    goalType: 'match_profile',
    params: {
      profile: [
        { start: 0, end: 3, targetV: 10, tolerance: 2 },
        { start: 3, end: 6, targetV: 10, tolerance: 1.5 },
        { start: 6, end: 8, targetV: 0, tolerance: 2 }
      ]
    },
    hint: 'Gazla 10\'a çık, orta bölümde a~0, son bölümde frenle ve 0\'a otur.'
  }
];
