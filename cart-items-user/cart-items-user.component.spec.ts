import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CartItemsUserComponent } from './cart-items-user.component';

describe('CartItemsUserComponent', () => {
  let component: CartItemsUserComponent;
  let fixture: ComponentFixture<CartItemsUserComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CartItemsUserComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CartItemsUserComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
