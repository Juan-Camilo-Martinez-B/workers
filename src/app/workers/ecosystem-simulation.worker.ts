/// <reference lib="webworker" />

import {
  DEFAULT_SIMULATION_PARAMETERS,
  EnvironmentConditions,
  PopulationSnapshot,
  SHARED_STATE_INDEX,
  Season,
  SimulationParameters,
  WorkerCommand,
  WorkerEvent
} from '../models/ecosystem.model';

let sharedState: Float64Array | null = null;
let simulationTimerId: ReturnType<typeof setInterval> | null = null;
let simulationParameters: SimulationParameters = { ...DEFAULT_SIMULATION_PARAMETERS };

function clampValue(value: number, minValue: number, maxValue: number): number {
  return Math.max(minValue, Math.min(maxValue, value));
}

function resolveSeason(tickCount: number): Season {
  const seasons: Season[] = ['spring', 'summer', 'autumn', 'winter'];
  const seasonIndex = Math.floor(tickCount / 40) % seasons.length;
  return seasons[seasonIndex];
}

function readState(): { grass: number; rabbits: number; foxes: number; temperature: number; rainfall: number; tickCount: number } {
  const state = sharedState as Float64Array;
  return {
    grass: state[SHARED_STATE_INDEX.grass],
    rabbits: state[SHARED_STATE_INDEX.rabbits],
    foxes: state[SHARED_STATE_INDEX.foxes],
    temperature: state[SHARED_STATE_INDEX.temperature],
    rainfall: state[SHARED_STATE_INDEX.rainfall],
    tickCount: state[SHARED_STATE_INDEX.tickCount]
  };
}

function createSnapshot(): PopulationSnapshot | null {
  if (!sharedState) {
    return null;
  }
  const currentState = readState();
  const environment: EnvironmentConditions = {
    temperature: currentState.temperature,
    rainfall: currentState.rainfall,
    season: resolveSeason(currentState.tickCount)
  };
  return {
    timestamp: Date.now(),
    grass: currentState.grass,
    rabbits: currentState.rabbits,
    foxes: currentState.foxes,
    tickCount: currentState.tickCount,
    environment
  };
}

function runSimulationTick(): void {
  if (!sharedState) {
    return;
  }

  const currentState = readState();
  const climateFactor = clampValue(
    (currentState.rainfall / 100) * (1 - Math.abs(currentState.temperature - 22) / 40),
    0.1,
    1.5
  );

  const updatedGrass = clampValue(
    currentState.grass +
      simulationParameters.grassGrowthRate * currentState.grass * climateFactor * (1 - currentState.grass / 1000) -
      currentState.rabbits * 0.02,
    0,
    1000
  );

  const updatedRabbits = clampValue(
    currentState.rabbits +
      simulationParameters.rabbitBirthRate * currentState.rabbits * (updatedGrass / 1000) -
      simulationParameters.rabbitDeathRate * currentState.rabbits -
      simulationParameters.predationRate * currentState.rabbits * currentState.foxes,
    0,
    5000
  );

  const updatedFoxes = clampValue(
    currentState.foxes +
      simulationParameters.foxBirthRate * currentState.foxes * (currentState.rabbits / 250) -
      simulationParameters.foxDeathRate * currentState.foxes,
    0,
    1000
  );

  sharedState[SHARED_STATE_INDEX.grass] = updatedGrass;
  sharedState[SHARED_STATE_INDEX.rabbits] = updatedRabbits;
  sharedState[SHARED_STATE_INDEX.foxes] = updatedFoxes;
  const updatedTickCount = (sharedState[SHARED_STATE_INDEX.tickCount] = currentState.tickCount + 1);

  const environment: EnvironmentConditions = {
    temperature: currentState.temperature,
    rainfall: currentState.rainfall,
    season: resolveSeason(updatedTickCount)
  };

  const snapshot: PopulationSnapshot = {
    timestamp: Date.now(),
    grass: updatedGrass,
    rabbits: updatedRabbits,
    foxes: updatedFoxes,
    tickCount: updatedTickCount,
    environment
  };

  const tickEvent: WorkerEvent = { type: 'tick', snapshot };
  postMessage(tickEvent);
}

function resetState(): void {
  if (!sharedState) {
    return;
  }
  sharedState[SHARED_STATE_INDEX.grass] = 600;
  sharedState[SHARED_STATE_INDEX.rabbits] = 250;
  sharedState[SHARED_STATE_INDEX.foxes] = 30;
  sharedState[SHARED_STATE_INDEX.temperature] = 22;
  sharedState[SHARED_STATE_INDEX.rainfall] = 60;
  sharedState[SHARED_STATE_INDEX.tickCount] = 0;
}

addEventListener('message', ({ data }: MessageEvent<WorkerCommand>) => {
  switch (data.type) {
    case 'init':
      sharedState = new Float64Array(data.buffer as ArrayBufferLike);
      resetState();
      const initialSnapshot = createSnapshot();
      if (initialSnapshot) {
        postMessage({ type: 'reset', snapshot: initialSnapshot } satisfies WorkerEvent);
      }
      break;

    case 'start':
      if (simulationTimerId) {
        clearInterval(simulationTimerId);
      }
      simulationTimerId = setInterval(runSimulationTick, simulationParameters.tickIntervalMs);
      postMessage({ type: 'started' } satisfies WorkerEvent);
      break;

    case 'pause':
      if (simulationTimerId) {
        clearInterval(simulationTimerId);
        simulationTimerId = null;
      }
      postMessage({ type: 'paused' } satisfies WorkerEvent);
      break;

    case 'reset':
      if (simulationTimerId) {
        clearInterval(simulationTimerId);
        simulationTimerId = null;
      }
      resetState();
      const resetSnapshot = createSnapshot();
      postMessage({ type: 'reset', snapshot: resetSnapshot ?? undefined } satisfies WorkerEvent);
      break;

    case 'updateParameters':
      simulationParameters = { ...simulationParameters, ...data.parameters };
      break;

    case 'updateEnvironment':
      if (sharedState && data.environment) {
        if (data.environment.temperature !== undefined) {
          sharedState[SHARED_STATE_INDEX.temperature] = data.environment.temperature;
        }
        if (data.environment.rainfall !== undefined) {
          sharedState[SHARED_STATE_INDEX.rainfall] = data.environment.rainfall;
        }
      }
      break;
  }
});
