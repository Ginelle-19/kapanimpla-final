import { Component, OnInit } from '@angular/core';
import { MenuService, MenuItem, Categories } from '../services/menu.service';
import { CommonModule } from '@angular/common';
import { NgFor } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';



@Component({
  selector: 'app-menu-page-admin',
  imports: [CommonModule,
    NgFor,
    FormsModule,
  ],

  templateUrl: './menu-page-admin.component.html',
  styleUrl: './menu-page-admin.component.css'
})
export class MenuPageAdminComponent implements OnInit {
menuItems: MenuItem[] = [];
categories: Categories[] = [];
archivedItems: MenuItem[] = [];
showArchiveModal = false;
showModal = false;
totalItems: number = 0;
page: number = 1;
limit: number = 5;

newItem: MenuItem = {
    product_id: 0,
    product_name: '',
    price: 0,
    category_id: 0,
    description: '',
    is_special_promo: false
  };

  isEditing = false;
  editingItemId: number | null = null;
  selectedFile: File | null = null;   // <— add this property

  constructor(private menuService: MenuService, private router: Router, private snackBar: MatSnackBar) {}

  ngOnInit() {
    // this.loadMenuItems();
    this.loadCategories();
    this.loadPaginatedMenuItems();
    this.loadArchivedItems();
  }

  loadMenuItems() {
     
    this.menuService.getMenuItems().subscribe(
      data => {
      this.menuItems = data;
    },
    error => console.error('Failed to load menu items', error)
  );
  }

  loadPaginatedMenuItems() {
     
    this.menuService.getPaginatedMenuItems(this.page, this.limit).subscribe((res) => {
    this.menuItems = res.data;
    this.totalItems = res.total;
  });
  }

  nextPage() {
  if (this.page * this.limit < this.totalItems) {
    this.page++;
    this.loadPaginatedMenuItems();
  }
}

  prevPage() {
    if (this.page > 1) {
      this.page--;
      this.loadPaginatedMenuItems();
    }
  }

    loadCategories() {
    this.menuService.getCategories().subscribe({
      next: (data) => {
        this.categories = data;
      },
      error: (err) => {
        console.error('Failed to load categories', err);
      }
    });
  }

//   addItem() {
//   const formData = new FormData();
//   formData.append('product_name', this.newItem.product_name);
//   formData.append('description', this.newItem.description);
//   formData.append('price', this.newItem.price.toString());
//   formData.append('category_id', this.newItem.category_id.toString());
  

//   if (this.selectedFile) {
//     formData.append('image', this.selectedFile);
//   }

//   this.menuService.addMenuItem(formData).subscribe(
//     () => {
//       this.loadMenuItems();
//       this.showModal = false;
//       this.selectedFile = null;  // reset file
//       this.newItem = { product_id: 0, product_name: '', description: '', price: 0, category_id: 0 }; // reset fields
//     },
//     error => console.error('Failed to add item', error)
//   );
// }

addItem() {
  // Validation checks before submitting
  if (!this.isFormValid()) {
    return;
  }

  const formData = new FormData();
  formData.append('product_name', this.newItem.product_name);
  formData.append('description', this.newItem.description);
  formData.append('price', this.newItem.price.toString());
  formData.append('category_id', this.newItem.category_id.toString());
  formData.append('is_special_promo', String(this.newItem.is_special_promo));

  

  if (this.selectedFile) {
    formData.append('image', this.selectedFile);
  }

  this.menuService.addMenuItem(formData).subscribe(
    () => {
      this.loadPaginatedMenuItems();
      this.showModal = false;
      this.selectedFile = null;
      this.newItem = { product_id: 0, product_name: '', description: '', price: 0, category_id: 0, is_special_promo: false};
    },
    error => console.error('Failed to add item', error)
  );
}

  editItem(item: MenuItem) {
  this.isEditing = true;
  this.editingItemId = item.product_id;
  this.newItem = { ...item }; // clone values into form
  this.showModal = true;
}

// updateItem() {
//   const formData = new FormData();
//   formData.append('product_name', this.newItem.product_name);
//   formData.append('description', this.newItem.description);
//   formData.append('price', this.newItem.price.toString());
//   formData.append('category_id', this.newItem.category_id.toString());



//   // Append image only if a new one is selected
//   if (this.selectedFile) {
//     formData.append('image', this.selectedFile);
//   }

//   this.menuService.updateMenuItem(this.editingItemId!, formData).subscribe(
//     () => {
//       this.loadMenuItems();
//       this.resetModal();
//     },
//     error => console.error('Failed to update item', error)
//   );
// }

updateItem() {
  // Validation checks before submitting
  if (!this.isFormValid()) {
    return;
  }

  const formData = new FormData();
  formData.append('product_name', this.newItem.product_name);
  formData.append('description', this.newItem.description);
  formData.append('price', this.newItem.price.toString());
  formData.append('category_id', this.newItem.category_id.toString());
  formData.append('is_special_promo', String(this.newItem.is_special_promo));


  if (this.selectedFile) {
    formData.append('image', this.selectedFile);
  }

  this.menuService.updateMenuItem(this.editingItemId!, formData).subscribe(
    () => {
      this.loadPaginatedMenuItems();
      this.resetModal();
    },
    error => console.error('Failed to update item', error)
  );
}


cancelModal() {
  this.resetModal();
}

resetModal() {
  this.showModal = false;
  this.isEditing = false;
  this.editingItemId = null;
  this.newItem = { product_id: 0, product_name: '', description: '', price: 0, category_id: 0 };
}

   
deleteItem(item: MenuItem) {
  if (confirm(`Are you sure you want to archive "${item.product_name}"?`)) {
    this.menuService.deleteMenuItem(item.product_id).subscribe(() => {
      this.loadPaginatedMenuItems(); 
    }, error => console.error('Delete failed', error));
  }
}

onUsersClick(){
  this.router.navigate(['/user-management-admin']);
}

onMenuClick(){
  this.router.navigate(['/product-menu-admin']);
}

onFileSelected(event: Event) {
const input = event.target as HTMLInputElement;
if (input.files && input.files.length) {
  this.selectedFile = input.files[0];
  }
}

private isFormValid(): boolean {
  if (!this.newItem.product_name || this.newItem.product_name.trim().length < 2) {
    this.showSnack('Product name is required and must be at least 2 characters long.');
    return false;
  }
  if (!this.newItem.description || this.newItem.description.trim().length < 5) {
    this.showSnack('Description is required and must be at least 5 characters long.');
    return false;
  }
  if (!this.newItem.price || this.newItem.price <= 0) {
    this.showSnack('Price is required and must be greater than 0.');
    return false;
  }
  if (!this.newItem.category_id || this.newItem.category_id === 0) {
    this.showSnack('Please select a category.');
    return false;
  }
  if (!this.isEditing && !this.selectedFile) {
    this.showSnack('Please upload an image for the product.');
    return false;
  }
  return true;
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
  this.menuService.getArchivedMenuItems().subscribe({
    next: (data) => {
      this.archivedItems = data;
    },
    error: (err) => console.error('Failed to load archived items', err)
  });
}

restoreItem(item: MenuItem) {
  this.menuService.restoreMenuItem(item.product_id).subscribe({
    next: () => {
      this.showSnack('Product restored successfully!');
      this.loadArchivedItems();
      this.loadPaginatedMenuItems(); // refresh active table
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
}
