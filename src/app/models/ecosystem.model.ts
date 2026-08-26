export type Season = 'spring' | 'summer' | 'autumn' | 'winter';

export interface EnvironmentConditions {
  temperature: number;
  rainfall: number;
  season: Season;
}

export interface PopulationSnapshot {
  timestamp: number;
  grass: number;
  rabbits: number;
  foxes: number;
  tickCount: number;
  environment: EnvironmentConditions;
}

export interface SimulationParameters {
  grassGrowthRate: number;
  rabbitBirthRate: number;
  rabbitDeathRate: number;
  foxBirthRate: number;
  foxDeathRate: number;
  predationRate: number;
  tickIntervalMs: number;
}

export const DEFAULT_SIMULATION_PARAMETERS: SimulationParameters = {
  grassGrowthRate: 0.08,
  rabbitBirthRate: 0.06,
  rabbitDeathRate: 0.02,
  foxBirthRate: 0.04,
  foxDeathRate: 0.03,
  predationRate: 0.0006,
  tickIntervalMs: 400
};

export type WorkerCommandType = 'init' | 'start' | 'pause' | 'reset' | 'updateParameters' | 'updateEnvironment';

export interface WorkerCommand {
  type: WorkerCommandType;
  buffer?: SharedArrayBuffer | ArrayBuffer;
  parameters?: Partial<SimulationParameters>;
  environment?: Partial<EnvironmentConditions>;
}

export type WorkerEventType = 'tick' | 'started' | 'paused' | 'reset';

export interface WorkerEvent {
  type: WorkerEventType;
  snapshot?: PopulationSnapshot;
}

export interface ClimateEvent {
  name: string;
  intensity: number;
  issuedAt: number;
}

export type RegionMessageType = 'register' | 'requestState' | 'broadcastEvent';

export interface RegionMessage {
  type: RegionMessageType;
  event?: Pick<ClimateEvent, 'name' | 'intensity'>;
}

export type RegionEventType = 'registered' | 'regionsUpdated' | 'climateEvent';

export interface RegionEvent {
  type: RegionEventType;
  connectedRegions?: number;
  event?: ClimateEvent | null;
}

export const SHARED_STATE_INDEX = {
  grass: 0,
  rabbits: 1,
  foxes: 2,
  temperature: 3,
  rainfall: 4,
  tickCount: 5
} as const;

export const SHARED_STATE_LENGTH = Object.keys(SHARED_STATE_INDEX).length;
