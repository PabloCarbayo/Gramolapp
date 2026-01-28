import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BarSelectionComponent } from './bar-selection';
import { UserService } from '../../../services/user-service';
import { Router } from '@angular/router';
import { of } from 'rxjs';
import { FormsModule } from '@angular/forms';

describe('BarSelectionComponent', () => {
  let component: BarSelectionComponent;
  let fixture: ComponentFixture<BarSelectionComponent>;
  let userServiceMock: any;
  let routerMock: any;

  beforeEach(async () => {
    userServiceMock = {
      getActiveBars: jasmine.createSpy('getActiveBars').and.returnValue(of([
        { barName: 'Bar 1', email: 'bar1@test.com' },
        { barName: 'Bar 2', email: 'bar2@test.com' }
      ]))
    };

    routerMock = {
      navigate: jasmine.createSpy('navigate')
    };

    await TestBed.configureTestingModule({
      imports: [BarSelectionComponent, FormsModule],
      providers: [
        { provide: UserService, useValue: userServiceMock },
        { provide: Router, useValue: routerMock }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(BarSelectionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load bars on init', () => {
    expect(component.bars.length).toBe(2);
    expect(component.filteredBars.length).toBe(2);
  });

  it('should filter bars', () => {
    component.searchTerm = 'Bar 1';
    component.filterBars();
    expect(component.filteredBars.length).toBe(1);
    expect(component.filteredBars[0].barName).toBe('Bar 1');
  });

  it('should navigate on select', () => {
    const bar = { email: 'bar1@test.com' };
    component.selectBar(bar);
    expect(routerMock.navigate).toHaveBeenCalledWith(['/customer-dashboard', 'bar1@test.com']);
  });
});
