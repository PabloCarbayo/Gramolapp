import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';

import { Dashboard } from './dashboard';
import { QueueService } from '../../services/queue-service';
import { LoginService } from '../../services/login-service';
import { of } from 'rxjs';

describe('Dashboard', () => {
  let component: Dashboard;
  let fixture: ComponentFixture<Dashboard>;
  let queueServiceSpy: jasmine.SpyObj<QueueService>;
  let loginServiceSpy: jasmine.SpyObj<LoginService>;

  beforeEach(async () => {
    queueServiceSpy = jasmine.createSpyObj('QueueService', ['getQueue', 'clearQueue']);
    loginServiceSpy = jasmine.createSpyObj('LoginService', ['logout']);

    queueServiceSpy.getQueue.and.returnValue(of([]));
    queueServiceSpy.clearQueue.and.returnValue(of(void 0));

    await TestBed.configureTestingModule({
      imports: [Dashboard],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: QueueService, useValue: queueServiceSpy },
        { provide: LoginService, useValue: loginServiceSpy }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Dashboard);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Logout Modal', () => {
    it('should show logout modal when logout is called', () => {
      expect(component.showLogoutModal).toBeFalse();
      component.logout();
      expect(component.showLogoutModal).toBeTrue();
    });

    it('should hide logout modal when cancelLogout is called', () => {
      component.showLogoutModal = true;
      component.cancelLogout();
      expect(component.showLogoutModal).toBeFalse();
    });

    it('should clear queue and logout when confirmLogout is called', () => {
      localStorage.setItem('currentUser', JSON.stringify({ email: 'test@bar.com' }));
      component.showLogoutModal = true;

      component.confirmLogout();

      expect(queueServiceSpy.clearQueue).toHaveBeenCalledWith('test@bar.com');
      expect(loginServiceSpy.logout).toHaveBeenCalled();
      expect(component.showLogoutModal).toBeFalse();

      localStorage.removeItem('currentUser');
    });
  });
});