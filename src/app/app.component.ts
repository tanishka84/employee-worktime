import { Component, OnInit } from '@angular/core';
import { CommonModule, NgClass } from '@angular/common';
import { BaseChartDirective } from 'ng2-charts';
import { ChartData, ChartOptions } from 'chart.js';
import { EmployeeService, TimeEntry } from './employee.service';
import { HttpClientModule } from '@angular/common/http';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, NgClass, BaseChartDirective, HttpClientModule],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent implements OnInit {
  title = 'employee-worktime';
  employees: { name: string; totalTime: number }[] = [];

  totalEmployees = 0;
  totalHours = 0;
  averageHours = 0;
  lowHoursCount = 0;

  pieChartData: ChartData<'pie', number[], string> = {
    labels: [],
    datasets: [{
      data: [],
      backgroundColor: [
        '#FF6384',
        '#36A2EB',
        '#FFCE56',
        '#4BC0C0',
        '#9966FF',
        '#FF9F40',
        '#FF6384',
        '#C9CBCF',
        '#4BC0C0',
        '#FF6384'
      ],
      borderWidth: 2,
      borderColor: '#fff'
    }]
  };

  pieChartType: 'pie' = 'pie';

  pieChartOptions: ChartOptions<'pie'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'right',
        labels: {
          usePointStyle: true,
          padding: 20
        }
      },
      tooltip: {
        enabled: true,
        callbacks: {
          label: (context) => {
            const label = context.label || '';
            const value = context.parsed || 0;
            const total = context.dataset.data.reduce((a: number, b: number) => a + b, 0);
            const percentage = ((value / total) * 100).toFixed(1);
            return `${label}: ${value}h (${percentage}%)`;
          }
        }
      }
    }
  };

  constructor(private employeeService: EmployeeService) {}

  ngOnInit(): void {
    this.employeeService.getTimeEntries().subscribe({
      next: (data: TimeEntry[]) => {
        console.log('Loaded data:', data);
        const totalsMap: Record<string, number> = {};

        // Process time entries
        data.forEach(entry => {
          // Handle both StartTimeUtc and StarTimeUtc (typo in data)
          const startTime = (entry as any).StartTimeUtc || (entry as any).StarTimeUtc;
          const endTime = entry.EndTimeUtc;

          if (entry.EmployeeName && startTime && endTime) {
            const start = new Date(startTime);
            const end = new Date(endTime);
            const hours = (end.getTime() - start.getTime()) / (1000 * 60 * 60);

            // Only add positive hours (some entries might have negative hours due to data issues)
            if (!isNaN(hours) && hours > 0) {
              totalsMap[entry.EmployeeName] =
                (totalsMap[entry.EmployeeName] || 0) + hours;
            }
          }
        });

        // Convert to array and sort by total time (descending)
        this.employees = Object.entries(totalsMap)
          .map(([name, totalTime]) => ({
            name,
            totalTime: +totalTime.toFixed(2)
          }))
          .sort((a, b) => b.totalTime - a.totalTime);

        // Calculate summary stats
        this.totalEmployees = this.employees.length;
        this.totalHours = this.employees.reduce((sum, emp) => sum + emp.totalTime, 0);
        this.averageHours = this.totalEmployees ? this.totalHours / this.totalEmployees : 0;
        this.lowHoursCount = this.employees.filter(emp => emp.totalTime < 100).length;

        // Update pie chart data
        this.updatePieChart();
      },
      error: (err) => {
        console.error('Error loading data:', err);
      }
    });
  }

  private updatePieChart(): void {
    this.pieChartData = {
      labels: this.employees.map(emp => emp.name),
      datasets: [{
        data: this.employees.map(emp => emp.totalTime),
        backgroundColor: [
          '#FF6384',
          '#36A2EB',
          '#FFCE56',
          '#4BC0C0',
          '#9966FF',
          '#FF9F40',
          '#FF6384',
          '#C9CBCF',
          '#4BC0C0',
          '#FF6384'
        ],
        borderWidth: 2,
        borderColor: '#fff'
      }]
    };
  }
}
