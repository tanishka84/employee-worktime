import { Component, OnInit } from '@angular/core';
import { EmployeeService } from './employee.service';

// Required for Angular standalone, specify standalone: true
@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
  standalone: true
})
export class AppComponent implements OnInit {
  employees: { name: string; totalTime: number }[] = [];
  pieChartLabels: string[] = [];
  pieChartData: number[] = [];
  pieChartType = 'pie';
  pieChartOptions = { responsive: true };

  constructor(private empService: EmployeeService) {}

  ngOnInit(): void {
    this.empService.getTimeEntries().subscribe((data: any[]) => {
      const totalsMap: { [name: string]: number } = {};
      data.forEach((entry: any) => {
        if (!totalsMap[entry.EmployeeName]) {
          totalsMap[entry.EmployeeName] = 0;
        }
        totalsMap[entry.EmployeeName] += entry.HoursWorked || 0;
      });

      this.employees = Object.entries(totalsMap)
        .map(([name, totalTime]) => ({ name, totalTime }))
        .sort((a, b) => b.totalTime - a.totalTime);

      this.pieChartLabels = this.employees.map(emp => emp.name);
      this.pieChartData = this.employees.map(emp => emp.totalTime);
    });
  }
}
