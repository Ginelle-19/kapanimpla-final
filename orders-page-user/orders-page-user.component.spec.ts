import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OrdersPageUserComponent } from './orders-page-user.component';

describe('OrdersPageUserComponent', () => {
  let component: OrdersPageUserComponent;
  let fixture: ComponentFixture<OrdersPageUserComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OrdersPageUserComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(OrdersPageUserComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
