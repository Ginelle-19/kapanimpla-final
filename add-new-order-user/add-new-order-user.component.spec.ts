import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddNewOrderUserComponent } from './add-new-order-user.component';

describe('AddNewOrderUserComponent', () => {
  let component: AddNewOrderUserComponent;
  let fixture: ComponentFixture<AddNewOrderUserComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AddNewOrderUserComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AddNewOrderUserComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
