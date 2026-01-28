import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CustomerDashboardComponent } from './customer-dashboard';
import { ActivatedRoute } from '@angular/router';
import { QueueService } from '../../../services/queue-service';
import { SpotifyService } from '../../../services/spotify-service';
import { PaymentsService } from '../../../services/payments-service';
import { of } from 'rxjs';
import { FormsModule } from '@angular/forms';

describe('CustomerDashboardComponent', () => {
  let component: CustomerDashboardComponent;
  let fixture: ComponentFixture<CustomerDashboardComponent>;
  let queueServiceMock: any;
  let spotifyServiceMock: any;
  let paymentsServiceMock: any;

  beforeEach(async () => {
    queueServiceMock = {
      getQueue: jasmine.createSpy('getQueue').and.returnValue(of([]))
    };
    spotifyServiceMock = {
      search: jasmine.createSpy('search').and.returnValue(of({ tracks: { items: [] } }))
    };
    paymentsServiceMock = {
      prepaySong: jasmine.createSpy('prepaySong'),
      confirm: jasmine.createSpy('confirm')
    };

    await TestBed.configureTestingModule({
      imports: [CustomerDashboardComponent, FormsModule],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: { paramMap: { get: () => 'bar@test.com' } }
          }
        },
        { provide: QueueService, useValue: queueServiceMock },
        { provide: SpotifyService, useValue: spotifyServiceMock },
        { provide: PaymentsService, useValue: paymentsServiceMock }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(CustomerDashboardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load queue on init', () => {
    expect(queueServiceMock.getQueue).toHaveBeenCalledWith('bar@test.com');
  });

  it('should search spotify', () => {
    component.searchQuery = 'Queen';
    component.search();
    expect(spotifyServiceMock.search).toHaveBeenCalledWith('bar@test.com', 'Queen');
  });
});
