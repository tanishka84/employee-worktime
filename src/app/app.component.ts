import { Component, OnInit } from '@angular/core';
import { CommonModule, NgFor, NgClass } from '@angular/common';
import { BaseChartDirective } from 'ng2-charts';
import { ChartData, ChartType, ChartOptions } from 'chart.js';
import { HttpClient, HttpClientModule } from '@angular/common/http';

interface TimeEntry {
  EmployeeName: string;
  HoursWorked: number;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, NgFor, NgClass, BaseChartDirective, HttpClientModule],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
})
export class AppComponent implements OnInit {
  title = 'employee-worktime';

  employees: { name: string; totalTime: number }[] = [];
  public pieChartLabels: string[] = [];
  public pieChartData: ChartData<'pie', number[], string> = {
    labels: [],
    datasets: [{ data: [], backgroundColor: [] }]
  };
  pieChartType: 'pie' = 'pie';
  public pieChartOptions: Partial<ChartOptions<'pie'>> = {
    responsive: true,
    plugins: {
      legend: { position: 'right' },
      tooltip: { enabled: true },
    },
  };

  private apiUrl =
    'https://rc-vault-fap-live-1.azurewebsites.net/api/gettimeentries?code=vO17RnE8vuzXzPJo5eaLLjXjmRW07law99QTD90zat9FfOQJKKUcgQ==';

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.http.get<TimeEntry[]>(this.apiUrl).subscribe({
      next: (data) => {
        const totalsMap: Record<string, number> = {};
        data.forEach((entry) => {
          if (entry.EmployeeName && entry.HoursWorked != null) {
            totalsMap[entry.EmployeeName] = (totalsMap[entry.EmployeeName] || 0) + entry.HoursWorked;
          }
        });

        this.employees = Object.entries(totalsMap).map(([name, totalTime]) => ({ name, totalTime }))
          .sort((a, b) => b.totalTime - a.totalTime);

        this.pieChartLabels = this.employees.map(emp => emp.name);
        this.pieChartData = {
          labels: this.pieChartLabels,
          datasets: [
            {
              data: this.employees.map(emp => emp.totalTime),
              backgroundColor: this.generateColors(this.employees.length),
            },
          ],
        };
      },
      error: (err) => {
        console.error('Error fetching data from API:', err);
      }
    });
  }

  private generateColors(count: number): string[] {
    const colors: string[] = [];
    for (let i = 0; i < count; i++) {
      const hue = (i * 360) / Math.max(count, 1);
      colors.push(`hsl(${hue}, 70%, 60%)`);
    }
    return colors;
  }
}
