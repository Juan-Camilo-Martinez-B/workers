import { Injectable, signal } from '@angular/core';
import { ClimateEvent, RegionEvent, RegionMessage } from '../models/ecosystem.model';

@Injectable({ providedIn: 'root' })
export class RegionSyncService {
  readonly connectedRegions = signal(1);
  readonly latestClimateEvent = signal<ClimateEvent | null>(null);
  readonly isSharedWorkerAvailable = signal(typeof SharedWorker !== 'undefined');

  private regionPort!: MessagePort;

  initialize(): void {
    if (!this.isSharedWorkerAvailable()) {
      return;
    }

    const sharedWorker = new SharedWorker(new URL('../workers/region-sync.worker', import.meta.url));
    this.regionPort = sharedWorker.port;

    this.regionPort.addEventListener('message', ({ data }: MessageEvent<RegionEvent>) => this.handleRegionEvent(data));
    this.regionPort.start();

    this.sendMessage({ type: 'register' });
    this.sendMessage({ type: 'requestState' });
  }

  broadcastClimateEvent(name: string, intensity: number): void {
    this.sendMessage({ type: 'broadcastEvent', event: { name, intensity } });
  }

  private sendMessage(message: RegionMessage): void {
    this.regionPort?.postMessage(message);
  }

  private handleRegionEvent(event: RegionEvent): void {
    switch (event.type) {
      case 'registered':
      case 'regionsUpdated':
        if (event.connectedRegions !== undefined) {
          this.connectedRegions.set(event.connectedRegions);
        }
        break;
      case 'climateEvent':
        this.latestClimateEvent.set(event.event ?? null);
        break;
    }
  }
}
