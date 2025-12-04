import { Component, Input, Output, EventEmitter } from '@angular/core';
import { AddOn, MenuItem, MenuService, CartItem } from '../services/menu.service';
import { AuthService } from '../services/auth.service';
import { CommonModule, NgFor } from '@angular/common';
import { OrdersPageUserComponent } from '../orders-page-user/orders-page-user.component';

@Component({
  selector: 'app-order-customization-user',
  imports: [CommonModule, NgFor],
  templateUrl: './order-customization-user.component.html',
  styleUrl: './order-customization-user.component.css',
  standalone: true
})
export class OrderCustomizationUserComponent {
  @Input() product: any;      // when opened from menu
  @Input() cartItem: any;     // when opened from cart
  @Input() cartItemComp?: CartItem;
  @Output() cartUpdated = new EventEmitter<void>();
  @Output() close = new EventEmitter<void>();
  @Output() save = new EventEmitter<any>();


  addOns: AddOn[] = [];
  categorizedAddOns: { category_name: string, items: AddOn[] }[] = [];

  quantity: number = 1;

  selectedAddOns: {
    add_on_id: number;
    name: string;
    price: number;
    quantity: number;
  }[] = [];


  constructor(private menuService: MenuService, private authService: AuthService, private cartCount : OrdersPageUserComponent) {}

  ngOnInit(): void {
    this.fetchAddOns();

    if (this.cartItem) {
    this.quantity = this.cartItem.quantity;
    this.selectedAddOns = Array.isArray(this.cartItem.selected_addons)
      ? this.cartItem.selected_addons
      : JSON.parse(this.cartItem.selected_addons || '[]');
  }
  }

  fetchAddOns(): void {
    this.menuService.getAddOnsNp().subscribe((data) => {
      data.forEach(addOn => addOn.quantity = 0); // Initialize quantity
      this.addOns = data;
      this.groupAddOnsByCategory();
    });
  }

groupAddOnsByCategory(): void {
  const grouped: { [key: string]: AddOn[] } = {};

  this.addOns.forEach(addOn => {
    if (!grouped[addOn.category_name]) {
      grouped[addOn.category_name] = [];
    }
    grouped[addOn.category_name].push(addOn);
  });

  this.categorizedAddOns = Object.keys(grouped).map(category_name => ({
    category_name: category_name,
    items: grouped[category_name]
  }));
}

// onAddOnSelect(categoryName: string, addOn: AddOn): void {
//   const simplifiedAddOn = {
//     add_on_id: addOn.add_on_id,
//     name: addOn.name,
//     price: Number(addOn.price), 
//     quantity: addOn.quantity ?? 1
//   };

//   const existingIndex = this.selectedAddOns.findIndex(a => a.add_on_id === simplifiedAddOn.add_on_id);

//   if (existingIndex !== -1) {
//     this.selectedAddOns[existingIndex] = simplifiedAddOn;
//   } else {
//     this.selectedAddOns.push(simplifiedAddOn);
//   }
// }

onAddOnSelect(categoryName: string, addOn: AddOn, event: Event): void {
  const input = event.target as HTMLInputElement; // safe cast
  const checked = input.checked;

  const simplifiedAddOn = {
    add_on_id: addOn.add_on_id,
    name: addOn.name,
    price: Number(addOn.price),
    quantity: addOn.quantity ?? 1
  };

  const existingIndex = this.selectedAddOns.findIndex(a => a.add_on_id === simplifiedAddOn.add_on_id);

  if (checked) {
    if (existingIndex !== -1) {
      this.selectedAddOns[existingIndex] = simplifiedAddOn;
    } else {
      this.selectedAddOns.push(simplifiedAddOn);
    }
  } else {
    if (existingIndex !== -1) {
      this.selectedAddOns.splice(existingIndex, 1);
    }
  }
}



isAddOnSelected(addOn: AddOn): boolean {
  return this.selectedAddOns.some(a => a.add_on_id === addOn.add_on_id);
}

// addToCart() {
//   const userId = this.authService.getUserId();
//   const cartItem = {
//     user_id: Number(userId),
//     product_id: this.product.product_id,
//     quantity: this.quantity,
//     selected_addons: JSON.stringify(this.selectedAddOns)
//   };

//   this.menuService.addToCart(cartItem).subscribe({
//     next: () => {
//       this.cartCount.loadCartCount();
//       this.closeModal();
//     },
//     error: (err) => {
//       console.error('Failed to add to cart', err);
//       alert('Failed to add to cart');
//     }
//   });
// }
addToCart() {
  const userId = this.authService.getUserId();
  const cartItem = {
    user_id: Number(userId),
    product_id: this.product.product_id,
    quantity: this.quantity,
    selected_addons: JSON.stringify(this.selectedAddOns)
  };

  this.menuService.addToCart(cartItem).subscribe({
    next: () => {
      this.cartCount.loadCartCount();
      this.save.emit(cartItem);   // 🔥 emit to parent
      this.closeModal();
    },
    error: (err) => {
      console.error('Failed to add to cart', err);
      alert('Failed to add to cart');
    }
  });
}

saveEdit(cartItem: CartItem) {
  const payload = {
    quantity: this.quantity,
    selected_addons: this.selectedAddOns,
  };

  this.menuService.updateCartItem(cartItem.cart_item_id, payload).subscribe({
    next: (updated) => {
      console.log("Cart item updated", updated);

      // ✅ Emit the *full* merged object
      this.save.emit({
        ...cartItem,
        ...payload
      });

      this.closeModal();
    },
    error: (err) => {
      console.error('Failed to update cart item:', err);
      alert('Failed to update cart item');
    }
  });
}




  closeModal() {
    this.close.emit();
  }

}
