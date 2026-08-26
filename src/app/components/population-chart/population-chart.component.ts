import { AfterViewInit, Component, ElementRef, Input, OnChanges, ViewChild } from '@angular/core';
import { PopulationSnapshot } from '../../models/ecosystem.model';

interface ChartSeries {
  label: string;
  colorVariable: string;
  extractValue: (snapshot: PopulationSnapshot) => number;
  maxValue: number;
}

@Component({
  selector: 'eco-population-chart',
  standalone: true,
  templateUrl: './population-chart.component.html',
  styleUrl: './population-chart.component.scss'
})
export class PopulationChartComponent implements AfterViewInit, OnChanges {
  @Input({ required: true }) populationHistory: PopulationSnapshot[] = [];
  @ViewChild('chartCanvas', { static: true }) chartCanvasRef!: ElementRef<HTMLCanvasElement>;

  private readonly chartSeries: ChartSeries[] = [
    { label: 'Pasto', colorVariable: '--color-grass-green', extractValue: (snapshot) => snapshot.grass, maxValue: 1000 },
    { label: 'Conejos', colorVariable: '--color-sun-yellow', extractValue: (snapshot) => snapshot.rabbits, maxValue: 5000 },
    { label: 'Zorros', colorVariable: '--color-water-blue', extractValue: (snapshot) => snapshot.foxes, maxValue: 1000 }
  ];

  ngAfterViewInit(): void {
    this.renderChart();
  }

  ngOnChanges(): void {
    this.renderChart();
  }

  private renderChart(): void {
    const canvasElement = this.chartCanvasRef?.nativeElement;
    if (!canvasElement) {
      return;
    }

    const renderingContext = canvasElement.getContext('2d');
    if (!renderingContext || this.populationHistory.length < 2) {
      return;
    }

    const canvasWidth = canvasElement.width;
    const canvasHeight = canvasElement.height;
    const computedStyle = getComputedStyle(canvasElement);

    renderingContext.clearRect(0, 0, canvasWidth, canvasHeight);

    for (const series of this.chartSeries) {
      renderingContext.beginPath();
      renderingContext.lineWidth = 2.5;
      renderingContext.strokeStyle = computedStyle.getPropertyValue(series.colorVariable).trim();

      this.populationHistory.forEach((snapshot, pointIndex) => {
        const xPosition = (pointIndex / (this.populationHistory.length - 1)) * canvasWidth;
        const normalizedValue = Math.min(series.extractValue(snapshot) / series.maxValue, 1);
        const yPosition = canvasHeight - normalizedValue * canvasHeight;

        if (pointIndex === 0) {
          renderingContext.moveTo(xPosition, yPosition);
        } else {
          renderingContext.lineTo(xPosition, yPosition);
        }
      });

      renderingContext.stroke();
    }
  }
}
