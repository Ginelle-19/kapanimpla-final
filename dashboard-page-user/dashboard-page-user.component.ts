import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MenuService, MenuItem, CartItemRequest } from '../services/menu.service';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-dashboard-page-user',
  standalone: true,
   imports: [CommonModule, FormsModule],
  templateUrl: './dashboard-page-user.component.html',
  styleUrl: './dashboard-page-user.component.css'
})
export class DashboardPageUserComponent {
products: MenuItem[] = [];
  email: string = '';

  constructor(
    private menuService: MenuService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadProducts();
  }

  loadProducts(): void {
    this.menuService.getMenuItems().subscribe({
      next: (data) => this.products = data,
      error: (err) => console.error('Failed to fetch products', err)
    });
  }

  addToCart(product: MenuItem): void {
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
    this.router.navigate(['/checkout-page-user']);
  }

  subscribe(): void {
    if (this.email) {
      alert(`Subscribed successfully with ${this.email}`);
      this.email = '';
    } else {
      alert('Please enter a valid email address.');
    }
  }
}
