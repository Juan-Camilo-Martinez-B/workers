import { DecimalPipe } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { EnvironmentConditions } from '../../models/ecosystem.model';

@Component({
  selector: 'eco-environment-panel',
  standalone: true,
  imports: [FormsModule, DecimalPipe],
  templateUrl: './environment-panel.component.html',
  styleUrl: './environment-panel.component.scss'
})
export class EnvironmentPanelComponent {
  @Input() environment: EnvironmentConditions | null = null;
  @Output() environmentChanged = new EventEmitter<{ temperature: number; rainfall: number }>();

  temperatureInput = 22;
  rainfallInput = 50;

  onEnvironmentInputChange(): void {
    this.environmentChanged.emit({ temperature: this.temperatureInput, rainfall: this.rainfallInput });
  }

  readonly seasonLabels: Record<string, string> = {
    spring: 'Primavera',
    summer: 'Verano',
    autumn: 'Otoño',
    winter: 'Invierno'
  };
}
