import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BarAuth } from './bar-auth';

describe('BarAuth', () => {
  let component: BarAuth;
  let fixture: ComponentFixture<BarAuth>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BarAuth]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BarAuth);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
