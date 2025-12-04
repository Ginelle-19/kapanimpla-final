import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CheckoutPageUserComponent } from './checkout-page-user.component';

describe('CheckoutPageUserComponent', () => {
  let component: CheckoutPageUserComponent;
  let fixture: ComponentFixture<CheckoutPageUserComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CheckoutPageUserComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CheckoutPageUserComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
