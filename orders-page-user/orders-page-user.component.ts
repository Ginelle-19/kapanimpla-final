import { Component, OnInit, Inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { MenuService, MenuItem, CartItems, Categories } from '../services/menu.service';
import { NgFor } from '@angular/common';
import { OrderCustomizationUserComponent } from '../order-customization-user/order-customization-user.component'; 
import { CartItemsUserComponent } from '../cart-items-user/cart-items-user.component';
import { faCartShopping } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-orders-page-user',
  imports: [CommonModule,
    NgFor,
    OrderCustomizationUserComponent,
    CartItemsUserComponent,
    FontAwesomeModule
  ],
  templateUrl: './orders-page-user.component.html',
  styleUrl: './orders-page-user.component.css'
})

export class OrdersPageUserComponent implements OnInit {
  faCart = faCartShopping;
  menuItems: MenuItem[] = [];
  cartItems: CartItems[] = [];
  selectedItem: MenuItem | null = null;
  specialProducts: MenuItem[] = [];
  showPromoPanel = false;
  showCustomizationModal = false;
  showCart = false;
  cartCount = 0;
  selectedCategory: number | null = null;
  categories: Categories[] = [];

  constructor(private menuService: MenuService, 
    private authService: AuthService,
    @Inject(PLATFORM_ID) private platformId: Object
) {}

  ngOnInit() {

    this.menuService.getDashboardConfig().subscribe(config => {
      if (config) {
        this.showPromoPanel = config.show_promo_panel;
      }
    });

    this.loadMenuItems();
    this.fetchCartItems();
    this.loadSpecialPromoItems();
    this.loadCartCount();
    this.loadCategories();
  }

  loadMenuItems() {
    this.menuService.getMenuItems().subscribe(
      data => {
        this.menuItems = data;
      },
      error => console.error('Failed to load menu items', error)
    );
  }

      loadSpecialPromoItems(): void {
    this.menuService.getSpecialPromoItems().subscribe({
      next: (data) => this.specialProducts = data,
      error: (err) => console.error('Failed to fetch products', err)
    });
  }

   openCustomizationModal(item: MenuItem) {
  this.selectedItem = item;
  this.showCustomizationModal = true;
  }

  closeCustomizationModal() {
    this.showCustomizationModal = false;
    this.selectedItem = null;
  }

  toggleCart(): void {
  this.showCart = !this.showCart;
}

loadCartCount(): void {
  const userId = this.authService.getUserId()!;
  this.menuService.getCartItems(userId).subscribe(items => {
    this.cartCount = items.reduce((total, item) => total + item.quantity, 0);
  });
}

refreshCartCount(): void {
  this.loadCartCount();
}

  fetchCartItems(): void {
    this.menuService.getCartItems(7).subscribe({
      next: (data) => {
        this.cartItems = data;
      },
      error: (err) => {
        console.error('Failed to load cart items:', err);
      }
    });
  }

  closeCartModal() {
  this.showCart = false;
}

  loadProducts(categoryId?: number): void {
    if (!isPlatformBrowser(this.platformId)) return;
    this.menuService.getMenuItems(categoryId).subscribe({
      next: (data) => this.menuItems = data,
      error: (err) => console.error('Failed to fetch products', err)
    });
  }

  selectCategory(id?: number) {
    this.selectedCategory = id ?? null;
    this.loadProducts(id);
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
}
