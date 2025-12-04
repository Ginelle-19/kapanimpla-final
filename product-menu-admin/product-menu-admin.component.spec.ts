import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProductMenuAdminComponent } from './product-menu-admin.component';

describe('ProductMenuAdminComponent', () => {
  let component: ProductMenuAdminComponent;
  let fixture: ComponentFixture<ProductMenuAdminComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProductMenuAdminComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ProductMenuAdminComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
