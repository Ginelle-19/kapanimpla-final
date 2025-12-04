import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InventoryPageAdminComponent } from './inventory-page-admin.component';

describe('InventoryPageAdminComponent', () => {
  let component: InventoryPageAdminComponent;
  let fixture: ComponentFixture<InventoryPageAdminComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [InventoryPageAdminComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(InventoryPageAdminComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
