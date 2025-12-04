import { Component } from '@angular/core';
import QRCode from 'qrcode';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MenuService, CartItems } from '../services/menu.service';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service'; //  Add this
import { MatSnackBar, MatSnackBarRef  } from '@angular/material/snack-bar';

@Component({
  selector: 'app-checkout-page-user',
  imports: [
    FormsModule,
    CommonModule,
  ],
  standalone: true,
  templateUrl: './checkout-page-user.component.html',
  styleUrls: ['./checkout-page-user.component.css']
})
export class CheckoutPageUserComponent {
  qrCodeDataUrl: string = '';
  cartItems: CartItems[] = [];
  subtotal = 0;
  order_reference_number: string = '';
  order_id?: number;
  activeModal: 'cash' | 'pay' | 'pickup' | null = null;
  qrCodeImageUrl: string | null = null;
  snackRef?: MatSnackBarRef<any>;


  qrData = 'Saved order content';
  paymentQrUrl = 'assets/sample-payment-qr.png'; // Replace with real QR code path
  deliveryDetails = {
    address: '',
    phone: '',
    order_reference_number: ''
  };

  constructor(
    private menuService: MenuService,
    private router: Router,
    private authService: AuthService,
    private snackBar: MatSnackBar //  Inject AuthService
  ) {}

  ngOnInit(): void {
    this.loadPayment()
    const userId = this.authService.getUserId(); //  Get dynamic user ID

    if (!userId) {
      console.error(' No logged-in user found!');
      return;
    }

    this.menuService.getCartItems(userId).subscribe(data => {
      // Parse selected_addons if stored as JSON string
      this.cartItems = data.map(item => ({
        ...item,
        selected_addons: typeof item.selected_addons === 'string'
          ? JSON.parse(item.selected_addons)
          : item.selected_addons
      }));

      this.calculateSubtotal();

      //  Generate human-readable QR text instead of raw JSON
      const readableData = this.formatCartForQR();
      this.generateQRCode(readableData);
    });
  }

  generateQRCode(data: string) {
    QRCode.toDataURL(data)
      .then(url => {
        this.qrCodeDataUrl = url;
      })
      .catch(err => {
        console.error('QR Code generation failed', err);
      });
  }

calculateSubtotal(): void {
    const currentUser = this.authService.getCurrentUser();
    const total = this.cartItems.reduce((sum, item) => {
    const basePrice = Number(item.price) || 0;
    const addOnTotal = (item.selected_addons || []).reduce((addonSum, addon) => {
      return addonSum + (Number(addon.price) || 0);
    }, 0);

    return sum + (basePrice + addOnTotal) * item.quantity;
  }, 0);

  this.subtotal = currentUser.senior_citizen ? total * 0.8 : total; // Apply 20% discount
}


  openModal(mode: 'cash' | 'pay' | 'pickup') {
    this.activeModal = mode;
  }

  closeModal() {
    this.activeModal = null;
  }

  closeCheckoutModal(): void {
    this.router.navigate(['/orders-page-user']);
  }

  //  SAVE FOR LATER
  saveForLater(): void {
    const userId = this.authService.getUserId(); //  Dynamic userId
    if (!userId) {
      console.error(' No user ID found for Save');
      return;
    }

    this.menuService.createOrder(userId, this.cartItems, 'cash').subscribe({
      next: () => {
        this.clearCartAndRedirect(userId); //  Pass dynamic userId
      },
      error: err => console.error('Save failed', err)
    });
  }

  //  PAY ONLINE
  payOnline(): void {
    const userId = this.authService.getUserId(); //  Dynamic userId
    if (!userId) {
      console.error(' No user ID found for Pay');
      return;
    }

    this.menuService.createOrder(userId, this.cartItems, 'pay').subscribe({
      next: () => {
        this.clearCartAndRedirect(userId); // Pass dynamic userId
      },
      error: err => console.error('Payment failed', err)
    });
  }

  //  DELIVER TO MY ADDRESS
  submitDelivery(): void {
    // const userId = this.authService.getUserId(); // Dynamic userId
    // if (!userId) {
    //   console.error(' No user ID found for Deliver');
    //   return;
    // }

    // this.menuService.createOrder(userId, this.cartItems, 'pickup', this.deliveryDetails,).subscribe({
    //   next: () => {
    //     console.log('Pickup order created!');
    //     this.clearCartAndRedirect(userId); 
    //   },
    //   error: err => console.error('Pickup failed', err)
    // });
     const userId = this.authService.getUserId(); //  Dynamic userId
    if (!userId) {
      console.error(' No user ID found for Pay');
      return;
    }

    this.menuService.createOrder(userId, this.cartItems, 'pickup').subscribe({
      next: () => {
        this.clearCartAndRedirect(userId); // Pass dynamic userId
      },
      error: err => console.error('Payment failed', err)
    });
  }

  placeOrder(mode: 'cash' | 'pay' | 'pickup') {
    const userId = this.authService.getUserId(); 
    if (!userId) {
      console.error(' No user ID found for Place Order');
      return;
    }

    const payload = {
      user_id: userId, 
      checkout_type: mode,
      delivery_address: this.deliveryDetails.address || null,
      delivery_phone: this.deliveryDetails.phone || null,
      cart_items: this.cartItems,
      total_price: this.subtotal,
      order_reference_number: this.order_reference_number
    };

    this.menuService.placeOrder(payload).subscribe({
      next: (response) => {
        console.log('Order placed successfully', response);

         this.order_id = response.order.order_id ?? response.id;


        if (mode === 'cash' || mode === 'pay') {
          //  Generate QR with readable summary
          const readableData = this.formatCartForQR();
          this.generateQRCode(readableData);
        }

        if (mode === 'pickup'){
            this.snackRef = this.snackBar.open(
            `Order placed! Your pickup ID is ${this.order_id}`,
            'Dismiss',            // optional action button
            { verticalPosition: 'top' } // ⬅ no duration
          );
        }

        if(mode === 'pickup' && response.order.completed){
          this.snackRef?.dismiss();   // close it right when you know
            this.snackBar.open(` Order ${this.order_id} complete!`, 'OK', {
              duration: 5000,
              verticalPosition: 'top'
            });
        }

        // Clear the cart locally
        this.cartItems = [];
        this.subtotal = 0;
        this.closeModal();

         this.showSnack('Order placed successfully!');
        this.router.navigate(['/orders-page-user']); // Or a success page
      },
      error: (err) => {
        console.error('Failed to place order', err);
        alert('Failed to place order. Please try again.');
      }
    });
  }

  // Clears cart and goes back
  private clearCartAndRedirect(userId: number): void { //  Dynamic userId
    this.menuService.clearCart(userId).subscribe({
      next: () => {
        this.router.navigate(['/orders-page-user']); // Redirect to orders page
      },
      error: err => console.error('Failed to clear cart', err)
    });
  }

  //  Format cart for human-readable QR code
formatCartForQR(): string {
  let result = 'Order Summary:\n';
  this.cartItems.forEach(item => {
    result += `- ${item.product_name} x${item.quantity}\n`;
    if (item.selected_addons?.length) {
      result += `  Add-ons: ${item.selected_addons.map(a => a.name).join(', ')}\n`;
    }
  });
  result += `\nTotal: ₱${this.subtotal}`;

  const vCard = `
BEGIN:VCARD
VERSION:3.0
NOTE:${result.replace(/\n/g, '\\n')}
END:VCARD
  `.trim();

  return vCard;
}

get isSenior(): boolean {
  const currentUser = this.authService.getCurrentUser();
  return currentUser?.senior_citizen ?? false;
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

private showSnack(message: string) {
  this.snackBar.open(message, 'Close', {
    duration: 3000,
    horizontalPosition: 'center',
    verticalPosition: 'top',
    panelClass: ['error-snackbar'] 
  });
}
}
