import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MenuService } from '../services/menu.service';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-order-history-user',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './order-history-user.component.html',
  styleUrls: ['./order-history-user.component.css']
})
export class OrderHistoryUserComponent implements OnInit {
  orders: any[] = [];
  selectedOrder: any = null;
  totalOrders: number = 0;
  totalPages: number = 1;
  page: number = 1;
  limit: number = 5;

  constructor(private menuService: MenuService, private authService : AuthService) {}

  ngOnInit(): void {
    this.loadUserOrders();
  }

 loadUserOrders(): void {
const userId = this.authService.getUserId();

  if (userId == null) {
    console.error('No userId found');
    return;
  }
  this.menuService.getUserOrders(userId, this.page, this.limit).subscribe({
    next: (res) => {
      this.orders = res.data.map(order => ({
        ...order,
        items: order.items.map((item: any) => ({
          ...item,
          selected_addons: typeof item.selected_addons === 'string'
            ? JSON.parse(item.selected_addons)
            : item.selected_addons
        }))
      }));

      this.totalOrders = res.total; // keep track of pagination
        this.totalPages = Math.ceil(this.totalOrders / this.limit);
    },
    error: (err) => {
      console.error('Error fetching user orders:', err);
    }
  });
}

  nextPage(): void {
    if (this.page < this.totalOrders) {
      this.page++;
      this.loadUserOrders();
    }
  }

  previousPage(): void {
    if (this.page > 1) {
      this.page--;
      this.loadUserOrders();
    }
  }


openOrderDetails(order: any) {
  console.log("Clicked order:", order);
  this.selectedOrder = order;
  setTimeout(() => {
    console.log("selectedOrder after timeout:", this.selectedOrder);
  }, 0);
}


  closeOrderDetails() {
    this.selectedOrder = null;
  }
}
