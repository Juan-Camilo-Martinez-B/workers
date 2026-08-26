import { DatePipe } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ClimateEvent } from '../../models/ecosystem.model';

@Component({
  selector: 'eco-region-panel',
  standalone: true,
  imports: [DatePipe],
  templateUrl: './region-panel.component.html',
  styleUrl: './region-panel.component.scss'
})
export class RegionPanelComponent {
  @Input() connectedRegions = 1;
  @Input() latestClimateEvent: ClimateEvent | null = null;
  @Input() isSharedWorkerAvailable = false;
  @Input() isServiceWorkerActive = false;
  @Input() isCrossOriginIsolated = false;

  @Output() climateEventTriggered = new EventEmitter<{ name: string; intensity: number }>();

  triggerDroughtEvent(): void {
    this.climateEventTriggered.emit({ name: 'Sequía severa', intensity: 0.8 });
  }

  triggerStormEvent(): void {
    this.climateEventTriggered.emit({ name: 'Tormenta abundante', intensity: 0.9 });
  }
}
