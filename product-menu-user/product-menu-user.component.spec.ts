import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProductMenuUserComponent } from './product-menu-user.component';

describe('ProductMenuUserComponent', () => {
  let component: ProductMenuUserComponent;
  let fixture: ComponentFixture<ProductMenuUserComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProductMenuUserComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ProductMenuUserComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
