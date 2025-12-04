import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MenuService } from '../services/menu.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-orders-page-admin',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './orders-page-admin.component.html',
  styleUrls: ['./orders-page-admin.component.css']
})
export class OrdersPageAdminComponent {
  selectedOrder: any = null;
  orders: any[] = [];
  payments: any[] = [];
  selectedPayment: any = null;
  selectedFile: File | null = null;
  showQrModal = false;
  qrCodeImageUrl: string | null = null;
  totalOrders: number = 0;
  page: number = 1;
  limit: number = 5;

  constructor(private menuService: MenuService, private router: Router) {}

  ngOnInit(): void {
    this.loadOrders();
    this.loadPayment();
  }

  loadOrders(): void {
    // this.menuService.getAllOrdersWithItems(this.page, this.limit).subscribe({
    //   next: (data) => {
    //     // Parse selected_addons JSON
    //     this.orders = data.map(order => ({
    //       ...order,
    //       items: order.items.map(item => ({
    //         ...item,
    //       selected_addons: typeof item.selected_addons === 'string'
    //         ? JSON.parse(item.selected_addons)
    //         : item.selected_addons
    //       }))
    //     }));
    //   },
    //   error: (err) => {
    //     console.error('Failed to fetch orders', err);
    //   }
    // });
     this.menuService.getAllOrdersWithItems(this.page, this.limit).subscribe({
    next: (res) => {
      // res = { data: Order[], total: number, page, limit, totalPages }

      this.orders = res.data.map(order => ({
        ...order,
        items: order.items.map(item => ({
          ...item,
          selected_addons: typeof item.selected_addons === 'string'
            ? JSON.parse(item.selected_addons)
            : item.selected_addons
        }))
      }));

      // optionally keep track of pagination
      this.totalOrders = res.total;
      this.orders = res.data;
    },
    error: (err) => {
      console.error('Failed to fetch orders', err);
    }
  });
  }

    nextPage() {
  if (this.page * this.limit < this.totalOrders) {
    this.page++;
    this.loadOrders();
  }
}

  prevPage() {
    if (this.page > 1) {
      this.page--;
      this.loadOrders();
    }
  }

  //   loadPaginatedMenuItems() {
     
  //   this.menuService.getPaginatedMenuItems(this.page, this.limit).subscribe((res) => {
  //   this.menuItems = res.data;
  //   this.totalItems = res.total;
  // });
  // }

  markAsCompleted(orderId: number): void {
    this.menuService.markOrderAsCompleted(orderId).subscribe({
      next: () => {
        alert('Order marked as completed!');
        this.loadOrders(); // Refresh orders
      },
      error: (err) => {
        console.error('Failed to mark order as completed', err);
      }
    });
  }

  openOrderDetails(order: any) {
  this.selectedOrder = order;
}

closeOrderDetails() {
  this.selectedOrder = null;
}

loadPayment() {
  this.menuService.getPayments().subscribe({
    next: (data) => {
      if (data.length > 0 && data[0].qr_code) {
        this.qrCodeImageUrl = `data:image/jpeg;base64,${data[0].qr_code}`;

      }
    },
    error: (err) => console.error('Error loading payment:', err)
  });
}


onFileSelected(event: Event): void {
  const input = event.target as HTMLInputElement;
  if (input.files && input.files.length > 0) {
    this.selectedFile = input.files[0];

    // Preview the file before uploading
    const reader = new FileReader();
    reader.onload = (e: any) => {
      this.qrCodeImageUrl = e.target.result; // base64 data URL
    };
    reader.readAsDataURL(this.selectedFile);
  }
}

updateQrCode() {
  if (this.selectedFile) {   // no need for selectedPayment
    this.menuService.updateQrCode(this.selectedFile)
      .subscribe(() => {
        this.loadPayment();  // reload QR code
        this.selectedFile = null;
      });
  }
}


  openQrModal() {
    this.showQrModal = true;
  }

  closeQrModal() {
    this.showQrModal = false;
  }
}
