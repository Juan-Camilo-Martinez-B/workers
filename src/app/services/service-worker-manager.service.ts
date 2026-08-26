import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ServiceWorkerManagerService {
  readonly isServiceWorkerActive = signal(false);
  readonly isCrossOriginIsolated = signal(typeof crossOriginIsolated !== 'undefined' && crossOriginIsolated);

  async registerServiceWorker(): Promise<void> {
    if (!('serviceWorker' in navigator)) {
      return;
    }

    try {
      const registration = await navigator.serviceWorker.register('service-worker.js', { scope: './' });
      await navigator.serviceWorker.ready;
      this.isServiceWorkerActive.set(true);
      console.info('[ecosystem-simulator] Service worker active at scope', registration.scope);
    } catch (registrationError) {
      console.error('[ecosystem-simulator] Service worker registration failed', registrationError);
    }
  }
}
