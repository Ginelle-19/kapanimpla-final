import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DashboardPageUserComponent } from './dashboard-page-user.component';

describe('DashboardPageUserComponent', () => {
  let component: DashboardPageUserComponent;
  let fixture: ComponentFixture<DashboardPageUserComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DashboardPageUserComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DashboardPageUserComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
