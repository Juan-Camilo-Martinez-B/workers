/// <reference lib="webworker" />

import { ClimateEvent, RegionEvent, RegionMessage } from '../models/ecosystem.model';

const connectedPorts: MessagePort[] = [];
let lastClimateEvent: ClimateEvent | null = null;

function broadcast(event: RegionEvent): void {
  for (const port of connectedPorts) {
    port.postMessage(event);
  }
}

function handlePortMessage(port: MessagePort, message: RegionMessage): void {
  switch (message.type) {
    case 'register':
      port.postMessage({ type: 'registered', connectedRegions: connectedPorts.length } satisfies RegionEvent);
      broadcast({ type: 'regionsUpdated', connectedRegions: connectedPorts.length });
      break;

    case 'requestState':
      port.postMessage({ type: 'climateEvent', event: lastClimateEvent } satisfies RegionEvent);
      break;

    case 'broadcastEvent':
      if (message.event) {
        lastClimateEvent = { ...message.event, issuedAt: Date.now() };
        broadcast({ type: 'climateEvent', event: lastClimateEvent });
      }
      break;
  }
}

(self as unknown as SharedWorkerGlobalScope).addEventListener('connect', (connectEvent: Event) => {
  const messageEvent = connectEvent as MessageEvent;
  const port = messageEvent.ports[0];
  connectedPorts.push(port);

  port.addEventListener('message', ({ data }: MessageEvent<RegionMessage>) => handlePortMessage(port, data));
  port.start();
});
