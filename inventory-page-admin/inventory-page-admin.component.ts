import { Component, OnInit } from '@angular/core';
import { InventoryService, InventoryItem, AddOn } from '../services/inventory.service';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-inventory-page-admin',
  imports: [FormsModule,
    CommonModule
  ],
  standalone: true,
  templateUrl: './inventory-page-admin.component.html',
  styleUrl: './inventory-page-admin.component.css'
})
export class InventoryPageAdminComponent {
inventory: InventoryItem[] = [];
archivedItems: InventoryItem[] = [];
showArchiveModal = false;

archivedAddOns: AddOn[] = [];
showArchiveAddOnsModal = false;

showLowStockWarning = false;
tempItem: any = null;
tempIndex: number = -1;
previousQuantity: number = 0;


showModal = false;
totalItems: number = 0;
page: number = 1;
limit: number = 5;
  newItem: Partial<InventoryItem> = {};
  addOns: AddOn[] = [];
  newAddOn: AddOn = {
  add_on_id: 0, // or undefined if optional
  name: '',
  price: 0,
  category_id: 0,
};
  categories: { category_id: number; category_name: string }[] = [];
  

  constructor(private inventoryService: InventoryService, private snackBar: MatSnackBar) {}

  ngOnInit(): void {
    this.loadInventory();
    this.loadAddOns();
    this.loadCategories();
    this.loadArchivedItems();
    this.loadArchivedAddOnItems();
  }

loadInventory() {
  this.inventoryService.getInventory(this.page, this.limit).subscribe((res) => {
    this.inventory = res.data;
    this.totalItems = res.total;
  });
}

nextPage() {
  if (this.page * this.limit < this.totalItems) {
    this.page++;
    this.loadInventory();
  }
}

prevPage() {
  if (this.page > 1) {
    this.page--;
    this.loadInventory();
  }
}

nextPageAo() {
  if (this.page * this.limit < this.totalItems) {
    this.page++;
    this.loadAddOns();
  }
}

prevPageAo() {
  if (this.page > 1) {
    this.page--;
    this.loadAddOns();
  }
}

formatDateToInput(date: string | Date): string {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0'); // Add leading 0
  const day = String(d.getDate()).padStart(2, '0');        // Add leading 0
  return `${year}-${month}-${day}`;
}


  addItem(): void {
    if (!this.newItem.item_name || !this.newItem.quantity || !this.newItem.unit || !this.newItem.expiration_date) {
      alert('Please fill out all fields');
      return;
    }

    this.inventoryService.addInventoryItem(this.newItem).subscribe({
      next: (item) => {
        this.inventory.push(item);
        this.newItem = {};
      },
      error: (err) => console.error('Failed to add item:', err)
    });
    this.loadInventory();
  }

markAsEdited(index: number): void {
  this.inventory[index].isEdited = true;
}

updateItem(item: any, index: number): void {
  if (item.isEdited) {
    // Call API to update
    this.inventoryService.updateInventoryItem(item.id, item).subscribe({
      next: () => {
        this.inventory[index].isEdited = false; // Reset the edited flag
      },
      error: (err) => {
        console.error('Failed to update item', err);
        alert('Update failed!');
      }
    });
  } else {
    alert('No changes detected for this item.');
  }
}

  deleteItem(id: number): void {
    if (confirm('Are you sure you want to delete this item?')) {
      this.inventoryService.deleteInventoryItem(id).subscribe({
        next: () => {
          this.inventory = this.inventory.filter(i => i.id !== id);
        },
        error: (err) => console.error('Failed to delete item:', err)
      });
    }
  }


loadAddOns(): void {
  this.inventoryService.getAddOns(this.page, this.limit).subscribe({
    next: (response) => {
      this.addOns = response.data;      // assign array only
      this.totalItems = response.total; // store total count if needed
    },
    error: (err) => console.error('Failed to load add-ons', err),
  });
}

  // loadInventory() {
  // this.inventoryService.getInventory(this.page, this.limit).subscribe((res) => {
  //   this.inventory = res.data;
  //   this.totalItems = res.total;
  // });
// }

  loadCategories(): void {
    this.inventoryService.getCategories().subscribe({
      next: (data) => (this.categories = data),
      error: (err) => console.error('Failed to load categories', err),
    });
  }

  addAddOn(): void {
    if (!this.newAddOn.name || !this.newAddOn.price || !this.newAddOn.category_id) {
      alert('Fill out all fields');
      return;
    }

    this.inventoryService.createAddOn(this.newAddOn).subscribe({
      next: (addOn) => {
        this.addOns.push(addOn);
        this.newAddOn = { add_on_id: 0, name: '', price: 0, category_id: 0 };

      },
      error: (err) => console.error('Failed to add add-on', err),
    });
  }

  updateAddOn(addOn: AddOn, index: number): void {
    this.inventoryService.updateAddOn(addOn.add_on_id, addOn).subscribe({
      next: (updated) => {
        this.addOns[index] = updated;
      },
      error: (err) => console.error('Failed to update add-on', err),
    });
  }

  deleteAddOn(id: number): void {
    if (confirm('Are you sure you want to delete this add-on?')) {
      this.inventoryService.deleteAddOn(id).subscribe({
        next: () => {
          this.addOns = this.addOns.filter(a => a.add_on_id !== id);
        },
        error: (err) => console.error('Failed to delete add-on', err),
      });
    }
  }

private showSnack(message: string) {
  this.snackBar.open(message, 'Close', {
    duration: 3000,
    horizontalPosition: 'center',
    verticalPosition: 'top',
    panelClass: ['error-snackbar'] 
  });
}

  loadArchivedItems() {
    this.inventoryService.getArchivedInventoryItems().subscribe({
      next: (data) => {
        this.archivedItems = data;
      },
      error: (err) => console.error('Failed to load archived items', err)
    });
  }
  
  restoreItem(item: InventoryItem) {
    this.inventoryService.restoreInventoryItem(item.id).subscribe({
      next: () => {
        this.showSnack('Product restored successfully!');
        this.loadArchivedItems();
        this.loadInventory(); // refresh active table
      },
      error: (err) => console.error('Restore failed', err)
    });
  }
  
  openArchive() {
    this.showArchiveModal = true;
    this.loadArchivedItems();
  }
  
  closeArchive() {
    this.showArchiveModal = false;
  }


    loadArchivedAddOnItems() {
    this.inventoryService.getArchivedAddOnItems().subscribe({
      next: (data) => {
        this.archivedAddOns = data;
      },
      error: (err) => console.error('Failed to load archived items', err)
    });
  }
  
  restoreAddOnItem(item: AddOn) {
    this.inventoryService.restoreAddOnItem(item.add_on_id).subscribe({
      next: () => {
        this.showSnack('Add-on restored successfully!');
        this.loadArchivedAddOnItems();
        this.loadAddOns(); // refresh active table
      },
      error: (err) => console.error('Restore failed', err)
    });
  }
  
  openAddOnArchive() {
    this.showArchiveAddOnsModal = true;
    this.loadArchivedAddOnItems();
  }
  
  closeAddOnArchive() {
    this.showArchiveAddOnsModal = false;
  }

handleQuantityChange(item: any, index: number) {
  if (item.quantity < 10) {
    this.previousQuantity = this.previousQuantity || 10;
    this.tempItem = item;
    this.tempIndex = index;
    this.showLowStockWarning = true;  // SHOW SWEETALERT POPUP
  } else {
    this.previousQuantity = item.quantity;
    this.markAsEdited(index);
  }
}

cancelLowStock() {
  this.showLowStockWarning = false;
  if (this.tempItem) {
    this.tempItem.quantity = this.previousQuantity;
  }
}

confirmLowStock() {
  this.showLowStockWarning = false;
  this.markAsEdited(this.tempIndex);
}
}
