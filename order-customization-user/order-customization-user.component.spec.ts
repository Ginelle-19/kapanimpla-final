import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OrderCustomizationUserComponent } from './order-customization-user.component';

describe('OrderCustomizationUserComponent', () => {
  let component: OrderCustomizationUserComponent;
  let fixture: ComponentFixture<OrderCustomizationUserComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OrderCustomizationUserComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(OrderCustomizationUserComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
