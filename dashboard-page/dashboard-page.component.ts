import { Component, OnInit, Inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';
import { MenuService, MenuItem, CartItemRequest, Dashboard, Categories } from '../services/menu.service';
import { FormsModule } from '@angular/forms';
import { InventoryService } from '../services/inventory.service';
import { AuthService } from '../services/auth.service';
import { UserManagementService } from '../services/user-management.service';
import { faUser } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { MatSnackBar } from '@angular/material/snack-bar';
import { error } from 'console';

@Component({
  selector: 'app-dashboard-page',
  standalone: true,
  imports: [CommonModule, FormsModule, FontAwesomeModule],
  templateUrl: './dashboard-page.component.html',
  styleUrl: './dashboard-page.component.css'
})
export class DashboardPageComponent implements OnInit {
  showPromoPanel: boolean = true;
  isEditingPromo = false; 
  showSeniorModal: boolean = false;
  imagePreview: string | ArrayBuffer | null = null;
  faUser = faUser;
  user: any = {};
  editableUser: any = {};
  isRegularUser = false;
  showUserPanel = false;
  isEditing = false;
  expiringItems: any[] = [];
  showNotification = false;
  products: MenuItem[] = [];
  specialProducts: MenuItem[] = [];
  dashboardConfig!: Dashboard;
  email: string = '';
  selectedFile: File | null = null;
  loggedIn: boolean = false;
  categories: Categories[] = [];
  selectedCategory: number | null = null;
  confirmPassword: string = '';
  seniorIdNumber: string = '';


  today: string = new Date().toISOString().split('T')[0];

  constructor(
    private menuService: MenuService,
    private router: Router,
    private inventoryService: InventoryService,
    private authService: AuthService,
    private userService: UserManagementService,
    private snackBar: MatSnackBar,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  ngOnInit(): void {
    //  Run only in browser to prevent SSR timeout
    if (isPlatformBrowser(this.platformId)) {
      const currentUser = this.authService.getCurrentUser();
      const isLoggedIn = this.authService.isLoggedIn();

      if (isLoggedIn) {
        this.loggedIn = true;
      }

      this.loadProducts();
      this.loadSpecialPromoItems();
      this.loadExpiringItems();
      this.loadDashboardConfig();
      this.loadCategories();

      if (currentUser) {
        this.user = { ...currentUser };
        this.editableUser = { ...currentUser };
        this.isRegularUser = currentUser.permission === 'User';
      } else {
        console.error('No user is logged in.');
      }

      const savedPromoSetting = localStorage.getItem("promoPanelVisible");
      if (savedPromoSetting !== null) {
        this.showPromoPanel = savedPromoSetting === "true";
      }
    }
  }

  loadProducts(categoryId?: number): void {
    if (!isPlatformBrowser(this.platformId)) return;
    this.menuService.getMenuItems(categoryId).subscribe({
      next: (data) => this.products = data,
      error: (err) => console.error('Failed to fetch products', err)
    });
  }

  loadCategories() {
    if (!isPlatformBrowser(this.platformId)) return;
    this.menuService.getCategories().subscribe({
      next: (data) => {
        this.categories = data;
      },
      error: (err) => {
        console.error('Failed to load categories', err);
      }
    });
  }

  loadSpecialPromoItems(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    this.menuService.getSpecialPromoItems().subscribe({
      next: (data) => this.specialProducts = data,
      error: (err) => console.error('Failed to fetch products', err)
    });
  }

  addToCart(product: MenuItem): void {
    if (!isPlatformBrowser(this.platformId)) return;
    const userId = 7; // Replace with dynamic user id
    const cartItem: CartItemRequest = {
      user_id: userId,
      product_id: product.product_id,
      quantity: 1,
      selected_addons: JSON.stringify([])
    };

    this.menuService.addToCart(cartItem).subscribe({
      next: () => alert(`${product.product_name} added to your cart!`),
      error: (err) => console.error('Failed to add item', err)
    });
  }

  goToCart(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    this.router.navigate(['/checkout-page-user']);
  }

  goToOrderPage(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    const isLoggedIn = this.authService.isLoggedIn();
    const isAdmin = this.authService.isAdmin();
    if(isLoggedIn && !isAdmin){
      this.router.navigate(['/orders-page-user']);
    } else if (isLoggedIn && isAdmin){
      this.showSnack('Feature is for Users only')
    } else{
      this.showSnack('Please Log In or Sign Up')
    }
  }

  subscribe(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    if (this.email) {
      alert(`Subscribed successfully with ${this.email}`);
      this.email = '';
    } else {
      alert('Please enter a valid email address.');
    }
  }

  loadExpiringItems(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    this.inventoryService.getExpiringItems().subscribe({
      next: (data) => {
        this.expiringItems = data;
        if (this.expiringItems.length > 0) {
          this.showNotification = true;
          setTimeout(() => {
            this.showNotification = false;
          }, 20000);
        }
      },
      error: (err) => {
        console.error('Failed to load expiring items', err);
      }
    });
  }

  dismissToast(item: any): void {
    this.expiringItems = this.expiringItems.filter(i => i.id !== item.id);
  }

  toggleUserPanel(): void {
    this.showUserPanel = !this.showUserPanel;
  }

  startEditing(): void {
    this.isEditing = true;
  }

  cancelEditing(): void {
    this.isEditing = false;
    this.editableUser = { ...this.user };
  }

  updateUser(): void {
    if (!isPlatformBrowser(this.platformId)) return;

    if (this.isEditing && this.editableUser.password !== this.confirmPassword) {
      this.snackBar.open('Passwords do not match', 'Close', { duration: 3000 });
      return;
    }

    const userId = this.authService.getUserId();
    this.userService.updateUsers(userId!, this.editableUser).subscribe(
      () => {
        this.user = { ...this.editableUser };
        this.isEditing = false;
      },
      error => console.error('Failed to Update', error)
    );
  }

  // submitSeniorApplication(): void {
  //   if (!isPlatformBrowser(this.platformId)) return;
  //   if (!this.selectedFile) return;

  //   const currentUser = this.authService.getCurrentUser();
  //   if (!currentUser || !currentUser.user_id) {
  //     console.error('User is not logged in or missing ID.');
  //     return;
  //   }

  //   const formData = new FormData();
  //   formData.append('id_file', this.selectedFile);
  //   formData.append('userId', currentUser.user_id);

  //   this.userService.applyForSenior(formData).subscribe({
  //     next: () => {
  //       this.user.senior_application_pending = true;
  //       this.closeSeniorModal();
  //     },
  //     error: (err) => {
  //       console.error('Failed to submit senior application:', err);
  //     },
  //   });
  // }

  submitSeniorApplication(): void {
  if (!this.seniorIdNumber) return;

  const currentUser = this.authService.getCurrentUser();
  if (!currentUser || !currentUser.user_id) {
    console.error('User is not logged in or missing ID.');
    return;
  }

  const payload = {
    userId: currentUser.user_id,
    idNumber: this.seniorIdNumber
  };

  this.userService.applyForSenior(payload).subscribe({
    next: () => {
      this.user.senior_application_pending = true;
      this.closeSeniorModal();
      this.seniorIdNumber = ''; // reset
    },
    error: (err) => {
      console.error('Failed to submit senior application:', err);
    },
  });
}

  openSeniorModal(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    this.selectedFile = null;
    this.imagePreview = null;
    this.showSeniorModal = true;
  }

  closeSeniorModal(): void {
    this.showSeniorModal = false;
  }

  onFileSelected(event: Event): void {
    if (!isPlatformBrowser(this.platformId)) return;
    const fileInput = event.target as HTMLInputElement;
    if (fileInput.files && fileInput.files.length > 0) {
      this.selectedFile = fileInput.files[0];
      const reader = new FileReader();
      reader.onload = () => {
        this.imagePreview = reader.result;
      };
      reader.readAsDataURL(this.selectedFile);
    }
  }

  loadDashboardConfig(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    this.menuService.getDashboardConfig().subscribe({
      next: (data: Dashboard) => this.dashboardConfig = data,
      error: (err) => console.error('Failed to fetch dashboard', err)
    });
  }

  togglePromoPanel(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    this.dashboardConfig.show_promo_panel = !this.dashboardConfig.show_promo_panel;

    this.menuService.updateDashboardConfig(this.dashboardConfig.dashboard_id, {
      show_promo_panel: this.dashboardConfig.show_promo_panel,
      panel_header: this.dashboardConfig.panel_header,
      panel_description: this.dashboardConfig.panel_description
    }).subscribe(updated => this.dashboardConfig = updated);
  }

  savePromoConfig(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    this.menuService.updateDashboardConfig(this.dashboardConfig.dashboard_id, {
      panel_header: this.dashboardConfig.panel_header,
      panel_description: this.dashboardConfig.panel_description,
      show_promo_panel: this.dashboardConfig.show_promo_panel
    }).subscribe(updated => {
      this.dashboardConfig = updated;
      this.isEditingPromo = false;
    });
  }

  private showSnack(message: string) {
    if (!isPlatformBrowser(this.platformId)) return;
    this.snackBar.open(message, 'Close', {
      duration: 3000,
      horizontalPosition: 'center',
      verticalPosition: 'top',
      panelClass: ['error-snackbar'] 
    });
  }

  formatDateToInput(date: string | Date): string {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  backToLogin(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    this.router.navigate(['/']);
  }

  selectCategory(id?: number) {
    this.selectedCategory = id ?? null;
    this.loadProducts(id);
  }

  getDaysUntil(expirationDate: string | Date): number {
  const today = new Date();
  const exp = new Date(expirationDate);

  // Remove time for accurate comparison
  today.setHours(0, 0, 0, 0);
  exp.setHours(0, 0, 0, 0);

  const diff = exp.getTime() - today.getTime();
  return Math.ceil(diff / (1000 * 60 * 60 * 24)); // convert ms → days
}

}
