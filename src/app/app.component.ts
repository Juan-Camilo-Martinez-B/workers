import { DecimalPipe } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { ControlPanelComponent } from './components/control-panel/control-panel.component';
import { EnvironmentPanelComponent } from './components/environment-panel/environment-panel.component';
import { PopulationChartComponent } from './components/population-chart/population-chart.component';
import { RegionPanelComponent } from './components/region-panel/region-panel.component';
import { SimulationParameters } from './models/ecosystem.model';
import { RegionSyncService } from './services/region-sync.service';
import { ServiceWorkerManagerService } from './services/service-worker-manager.service';
import { SimulationEngineService } from './services/simulation-engine.service';

@Component({
  selector: 'eco-root',
  standalone: true,
  imports: [ControlPanelComponent, EnvironmentPanelComponent, RegionPanelComponent, PopulationChartComponent, DecimalPipe],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent implements OnInit, OnDestroy {
  constructor(
    readonly simulationEngine: SimulationEngineService,
    readonly regionSync: RegionSyncService,
    readonly serviceWorkerManager: ServiceWorkerManagerService
  ) {}

  ngOnInit(): void {
    this.simulationEngine.initialize();
    this.regionSync.initialize();
    void this.serviceWorkerManager.registerServiceWorker();
  }

  ngOnDestroy(): void {
    this.simulationEngine.terminate();
  }

  onParametersChanged(parameters: Partial<SimulationParameters>): void {
    this.simulationEngine.updateParameters(parameters);
  }

  onEnvironmentChanged(environment: { temperature: number; rainfall: number }): void {
    this.simulationEngine.updateEnvironment(environment.temperature, environment.rainfall);
  }

  onClimateEventTriggered(event: { name: string; intensity: number }): void {
    this.regionSync.broadcastClimateEvent(event.name, event.intensity);

    const droughtRainfall = 10;
    const stormRainfall = 95;
    const isDrought = event.name.toLowerCase().includes('sequía');
    this.simulationEngine.updateEnvironment(
      isDrought ? 36 : 16,
      isDrought ? droughtRainfall : stormRainfall
    );
  }
}
