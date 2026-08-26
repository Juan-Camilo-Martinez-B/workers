import { Injectable, signal } from '@angular/core';
import {
  PopulationSnapshot,
  SHARED_STATE_LENGTH,
  SimulationParameters,
  WorkerCommand,
  WorkerEvent
} from '../models/ecosystem.model';

@Injectable({ providedIn: 'root' })
export class SimulationEngineService {
  readonly latestSnapshot = signal<PopulationSnapshot | null>(null);
  readonly history = signal<PopulationSnapshot[]>([]);
  readonly isRunning = signal(false);
  readonly isSharedMemoryAvailable = signal(typeof SharedArrayBuffer !== 'undefined');

  private static readonly MAX_HISTORY_POINTS = 120;

  private simulationWorker!: Worker;

  initialize(): void {
    this.simulationWorker = new Worker(new URL('../workers/ecosystem-simulation.worker', import.meta.url));

    const bufferByteLength = SHARED_STATE_LENGTH * Float64Array.BYTES_PER_ELEMENT;
    const buffer = this.isSharedMemoryAvailable()
      ? new SharedArrayBuffer(bufferByteLength)
      : new ArrayBuffer(bufferByteLength);

    this.simulationWorker.addEventListener('message', ({ data }: MessageEvent<WorkerEvent>) => this.handleWorkerEvent(data));
    this.simulationWorker.postMessage({ type: 'init', buffer } satisfies WorkerCommand);
  }

  start(): void {
    this.postCommand({ type: 'start' });
  }

  pause(): void {
    this.postCommand({ type: 'pause' });
  }

  reset(): void {
    this.history.set([]);
    this.postCommand({ type: 'reset' });
  }

  updateParameters(parameters: Partial<SimulationParameters>): void {
    this.postCommand({ type: 'updateParameters', parameters });
  }

  updateEnvironment(temperature: number, rainfall: number): void {
    this.postCommand({ type: 'updateEnvironment', environment: { temperature, rainfall } });
  }

  terminate(): void {
    this.simulationWorker?.terminate();
  }

  private postCommand(command: WorkerCommand): void {
    this.simulationWorker.postMessage(command);
  }

  private handleWorkerEvent(event: WorkerEvent): void {
    switch (event.type) {
      case 'tick':
        if (event.snapshot) {
          this.latestSnapshot.set(event.snapshot);
          this.appendToHistory(event.snapshot);
        }
        break;
      case 'started':
        this.isRunning.set(true);
        break;
      case 'paused':
        this.isRunning.set(false);
        break;
      case 'reset':
        this.isRunning.set(false);
        this.latestSnapshot.set(null);
        break;
    }
  }

  private appendToHistory(snapshot: PopulationSnapshot): void {
    const updatedHistory = [...this.history(), snapshot].slice(-SimulationEngineService.MAX_HISTORY_POINTS);
    this.history.set(updatedHistory);
  }
}
