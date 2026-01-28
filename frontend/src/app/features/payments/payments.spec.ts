import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';

import { PaymentsComponent } from './payments';

describe('PaymentsComponent', () => {
  let component: PaymentsComponent;
  let fixture: ComponentFixture<PaymentsComponent>;

  beforeEach(async () => {
    // Mock Stripe global object
    (window as any).Stripe = jasmine.createSpy('Stripe').and.returnValue({
      elements: jasmine.createSpy('elements').and.returnValue({
        create: jasmine.createSpy('create').and.returnValue({
          mount: jasmine.createSpy('mount'),
          on: jasmine.createSpy('on')
        })
      })
    });

    await TestBed.configureTestingModule({
      imports: [PaymentsComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([])
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PaymentsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
