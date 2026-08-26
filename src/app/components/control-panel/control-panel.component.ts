import { DecimalPipe } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DEFAULT_SIMULATION_PARAMETERS, SimulationParameters } from '../../models/ecosystem.model';

@Component({
  selector: 'eco-control-panel',
  standalone: true,
  imports: [FormsModule, DecimalPipe],
  templateUrl: './control-panel.component.html',
  styleUrl: './control-panel.component.scss'
})
export class ControlPanelComponent {
  @Input() isRunning = false;

  @Output() startRequested = new EventEmitter<void>();
  @Output() pauseRequested = new EventEmitter<void>();
  @Output() resetRequested = new EventEmitter<void>();
  @Output() parametersChanged = new EventEmitter<Partial<SimulationParameters>>();

  readonly grassGrowthRate = DEFAULT_SIMULATION_PARAMETERS.grassGrowthRate;
  readonly predationRate = DEFAULT_SIMULATION_PARAMETERS.predationRate;

  grassGrowthRateInput = this.grassGrowthRate;
  predationRateInput = this.predationRate;

  onGrassGrowthRateChange(newValue: number): void {
    this.parametersChanged.emit({ grassGrowthRate: newValue });
  }

  onPredationRateChange(newValue: number): void {
    this.parametersChanged.emit({ predationRate: newValue });
  }
}
