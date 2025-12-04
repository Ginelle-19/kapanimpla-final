import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { MenuService, CartItems, MenuItem } from '../services/menu.service';
import { AuthService } from '../services/auth.service';
import { CommonModule } from '@angular/common';
import { NgFor } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { faTrash } from '@fortawesome/free-solid-svg-icons';
import { faChevronDown, faChevronUp } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { Router } from '@angular/router';
import { OrdersPageUserComponent } from '../orders-page-user/orders-page-user.component';
import { OrderCustomizationUserComponent } from '../order-customization-user/order-customization-user.component';

@Component({
  selector: 'app-cart-items-user',
  standalone: true,
  imports: [CommonModule, NgFor, FormsModule,
    FontAwesomeModule, OrderCustomizationUserComponent
  ],
  templateUrl: './cart-items-user.component.html',
  styleUrl: './cart-items-user.component.css'
})
export class CartItemsUserComponent implements OnInit {
@Output() close = new EventEmitter<void>();

  cartItems: CartItems[] = [];
  faTrash = faTrash
  faChevronDown = faChevronDown;
  faChevronUp = faChevronUp;
  subtotal: number = 0;
  expandedItems: { [key: number]: boolean } = {};
  selectedCartItem: CartItems | null = null;
  showCustomizationModal: boolean = false;

  constructor(private menuService: MenuService, private router: Router, private authService: AuthService, private ordersPageUser: OrdersPageUserComponent) {}

  ngOnInit(): void {
    this.fetchCartItems();
  }

fetchCartItems(): void {
  //  Get logged-in user ID dynamically
  const user = this.authService.getCurrentUser();
  const userId = this.authService.getUserId(); // Or however you're storing it

  if (!userId) {
    console.error('No logged in user found!');
    return; // Stop if no user
  }

  this.menuService.getCartItems(userId).subscribe({
    next: (data) => {
      this.cartItems = data.map(item => ({
        ...item,
        selected_addons: typeof item.selected_addons === 'string'
          ? JSON.parse(item.selected_addons)
          : item.selected_addons
      }));
      this.calculateSubtotal();
    },
    error: (err) => {
      console.error('Failed to load cart items:', err);
    }
  });
}

calculateSubtotal(): void {
  this.subtotal = this.cartItems.reduce((total, item) => {
    const quantity = Number(item.quantity) || 1;
    const basePrice = Number(item.price) || 0;
    const addOnTotal = (item.selected_addons || []).reduce((sum: number, addon: any) => {
      return sum + (Number(addon.price) || 0);
    }, 0);
    return total + quantity * (basePrice + addOnTotal);
  }, 0);
}



getCartItemTotal(item: CartItems): number {
  const quantity = Number(item.quantity) || 1;
  const basePrice = Number(item.price) || 0;
  const addOnTotal = (item.selected_addons || []).reduce((sum, addon) => {
    return sum + Number(addon.price) || 0;
  }, 0);
  return quantity * (basePrice + addOnTotal);
}


  increaseQuantity(item: CartItems): void {
    item.quantity++;
    this.calculateSubtotal();
  }

  decreaseQuantity(item: CartItems): void {
    if (item.quantity > 1) {
      item.quantity--;
      this.calculateSubtotal();
    }
  }

  proceedToCheckout(): void {
     this.router.navigate(['/checkout-page-user']);
  }

  deleteCartItem(item: CartItems): void {
  this.menuService.deleteCartItem(item.cart_item_id).subscribe({
    next: () => {
      this.cartItems = this.cartItems.filter(i => i.cart_item_id !== item.cart_item_id);
      this.calculateSubtotal();
      this.ordersPageUser.loadCartCount();
    },
    error: (err) => {
      console.error('Failed to delete cart item:', err);
    }
  });
}

  toggleAddons(itemId: number): void {
    this.expandedItems[itemId] = !this.expandedItems[itemId];
  }

  isExpanded(itemId: number): boolean {
    return this.expandedItems[itemId];
  }

  closeModal() {
  this.close.emit(); // If using Output
}

openCustomization(item: any): void {
  this.selectedCartItem = item; // store the clicked cart item
  console.log(this.selectedCartItem);
  this.showCustomizationModal = true; // toggle modal visibility
}

closeCustomization(): void {
  this.showCustomizationModal = false;
  this.selectedCartItem = null;
}

onCustomizationSave(updatedItem: any): void {
  // replace the updated cart item in the local cartItems array
  const index = this.cartItems.findIndex(ci => ci.cart_item_id === updatedItem.cart_item_id);
 if (index !== -1) {
    //  merge updated fields with existing ones
    this.cartItems[index] = {
      ...this.cartItems[index],
      ...updatedItem
    };
  }
  this.calculateSubtotal();
  this.closeCustomization();
  this.closeCustomization();
}


}
