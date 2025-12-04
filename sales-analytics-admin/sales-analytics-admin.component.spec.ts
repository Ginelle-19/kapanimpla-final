import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SalesAnalyticsAdminComponent } from './sales-analytics-admin.component';

describe('SalesAnalyticsAdminComponent', () => {
  let component: SalesAnalyticsAdminComponent;
  let fixture: ComponentFixture<SalesAnalyticsAdminComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SalesAnalyticsAdminComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SalesAnalyticsAdminComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
