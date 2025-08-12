import { TestBed } from '@angular/core/testing';
import { AppComponent } from './app.component';
import { EmployeeService, TimeEntry } from './employee.service';
import { of } from 'rxjs';

describe('AppComponent', () => {
  let mockEmployeeService: jasmine.SpyObj<EmployeeService>;

  beforeEach(async () => {
    mockEmployeeService = jasmine.createSpyObj('EmployeeService', ['getTimeEntries']);
    mockEmployeeService.getTimeEntries.and.returnValue(of([
      { EmployeeName: 'John Doe', StartTimeUtc: '2025-08-11T08:00:00Z', EndTimeUtc: '2025-08-11T16:00:00Z' }
    ] as TimeEntry[]));

    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [
        { provide: EmployeeService, useValue: mockEmployeeService }
      ]
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it(`should have the 'employee-worktime' title`, () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app.title).toEqual('employee-worktime'); // Make sure this matches your real title
  });

  it('should render title', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('Hello, employee-worktime');
  });
});
