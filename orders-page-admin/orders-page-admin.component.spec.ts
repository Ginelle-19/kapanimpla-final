import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OrdersPageAdminComponent } from './orders-page-admin.component';

describe('OrdersPageAdminComponent', () => {
  let component: OrdersPageAdminComponent;
  let fixture: ComponentFixture<OrdersPageAdminComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OrdersPageAdminComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(OrdersPageAdminComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
