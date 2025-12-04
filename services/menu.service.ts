import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';

export interface MenuItem {
  product_id: number;
  product_name: string;
  description: string;
  price: number;
  category_id: number;
  image?: string;
  is_special_promo?: boolean;
  soft_delete?: boolean;
}

export interface CartItem {
  cart_item_id: number;
  product_id: number;
  product_name: string;
  quantity: number;
  selected_addons: any[];
}


export interface Categories {
  category_id: number;
  category_name: string;
}

export interface AddOn {
  add_on_id: number;
  name: string;
  price: number;
  category_id: number;
  category_name: string;
  quantity?: number;
  soft_delete?: boolean;
}

export interface CartItems {
  cart_item_id: number;
  user_id: number;
  product_id: number;
  quantity: number;
  selected_addons: any[];
  product_name: string;
  price: number;
  image: string; // base64 image string
  order_reference_number: string;
}

export interface CartItemRequest {
  user_id: number;
  product_id: number;
  quantity: number;
  selected_addons: string; 
}

export interface Order {
  order_id: number;
  user_id: number;
  username: string;
  delivery_address: string;
  delivery_phone: string;
  order_reference_number: string;
  address: string;
  phone: string;
  total_price: number;
  completed: boolean;
  items: {
    product_name: string;
    quantity: number;
    selected_addons: any[];
  }[];
}

export interface Dashboard{
  dashboard_id: number;
  show_promo_panel: boolean;
  panel_header: string;
  panel_description: string;
}


@Injectable({
  providedIn: 'root'
})
export class MenuService {
  private apiUrl = 'https://kapanimpla.shop/api/products';
  private apiUrlPaginated = 'https://kapanimpla.shop/api/products/paginated';
  private promoUrl = 'https://kapanimpla.shop/api/products/special_promo';
  private addOnsUrl = 'https://kapanimpla.shop/api/add-ons';
  private addOnsUrlNp = 'https://kapanimpla.shop/api/add-ons/non-paginated';
  private cartUrl = 'https://kapanimpla.shop/api/cart-items';
  private ordersUrl = 'https://kapanimpla.shop/api/orders';
  private orderItemsUrl = 'https://kapanimpla.shop/api/orders-with-items';
  private categoriesUrl = 'https://kapanimpla.shop/api/categories';
  private paymentUrl = 'https://kapanimpla.shop/api/payment';
  private dashboardUrl = 'https://kapanimpla.shop/api/dashboard';

  // private apiUrl = 'http://localhost:3000/api/products';
  // private apiUrlPaginated = 'http://localhost:3000/api/products/paginated';
  // private promoUrl = 'http://localhost:3000/api/products/special_promo';
  // private addOnsUrl = 'http://localhost:3000/api/add-ons';
  // private addOnsUrlNp = 'http://localhost:3000/api/add-ons/non-paginated';
  // private cartUrl = 'http://localhost:3000/api/cart-items';
  // private ordersUrl = 'http://localhost:3000/api/orders';
  // private orderItemsUrl = 'http://localhost:3000/api/orders-with-items';
  // private categoriesUrl = 'http://localhost:3000/api/categories';
  // private paymentUrl = 'http://localhost:3000/api/payment';
  // private dashboardUrl = 'http://localhost:3000/api/dashboard';

  constructor(private http: HttpClient, private authService: AuthService) {}

  //  Menu operations
  // getMenuItems(): Observable<MenuItem[]> {
  //   return this.http.get<MenuItem[]>(this.apiUrl);
  // }

  getMenuItems(categoryId?: number): Observable<MenuItem[]> {
  const options = categoryId
    ? { params: { category_id: String(categoryId) } }
    : {};

  return this.http.get<MenuItem[]>(this.apiUrl, options);
}

  getPaginatedMenuItems(page: number = 1, limit: number = 5): Observable<{ data: MenuItem[]; total: number }> {
    return this.http.get<{ data: MenuItem[]; total: number }>(
      `${this.apiUrlPaginated}?page=${page}&limit=${limit}`
    );
  }

  getSpecialPromoItems(): Observable<MenuItem[]> {
    return this.http.get<MenuItem[]>(this.promoUrl);
  }

  getCategories(): Observable<Categories[]> {
    return this.http.get<Categories[]>(this.categoriesUrl);
  }

  addMenuItem(formData: FormData): Observable<any> {
    return this.http.post(this.apiUrl, formData);
  }

updateMenuItem(id: number, formData: FormData) {
  const token = this.authService.getToken();
  return this.http.put(`${this.apiUrl}/${id}`, formData, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });
}


  deleteMenuItem(product_id: number): Observable<void> {
    const token = this.authService.getToken();
    return this.http.delete<void>(`${this.apiUrl}/${product_id}`, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });
  }

  //  Add-ons
// service
  getAddOns(): Observable<{ data: AddOn[]; total: number }> {
    return this.http.get<{ data: AddOn[]; total: number }>(this.addOnsUrl);
  }
  
  getAddOnsNp(): Observable<AddOn[]> {
    return this.http.get<AddOn[]>(this.addOnsUrlNp);
  }

  //  Cart operations
  getCartItems(userId: number): Observable<CartItems[]> {
    return this.http.get<CartItems[]>(`${this.cartUrl}/${userId}`);
  }

  addToCart(item: CartItemRequest): Observable<CartItemRequest[]> {
    return this.http.post<CartItemRequest[]>(this.cartUrl, item);
  }

  updateCartItem(cartItemId: number, updatedData: Partial<CartItems>): Observable<CartItems> {
  return this.http.put<CartItems>(`${this.cartUrl}/${cartItemId}`, updatedData);
}

  deleteCartItem(cartItemId: number): Observable<any> {
    return this.http.delete(`${this.cartUrl}/${cartItemId}`);
  }

  //  ORDER OPERATIONS

  /**
   * Create an order in the `orders` table and transfer items to `order_items`
   * @param userId User placing the order
   * @param cartItems Items from the cart
   * @param checkoutType 'cash' | 'pay' | 'deliver'
   * @param deliveryDetails Delivery address & phone (optional)
   */
  createOrder(
    userId: number,
    cartItems: CartItems[],
    checkoutType: 'cash' | 'pay' | 'pickup',
    // orderReferenceNumber: string | null,
    // deliveryDetails: { address?: string; phone?: string;} | null
  ): Observable<any> {
    const body = {
      user_id: userId,
      checkout_type: checkoutType,
      // delivery_address: deliveryDetails?.address || null,
      // delivery_phone: deliveryDetails?.phone || null,
      // order_reference_number: orderReferenceNumber || null,
      cart_items: cartItems.map(item => ({
        product_id: item.product_id,
        quantity: item.quantity,
        selected_addons: item.selected_addons,
        order_reference_number: item?.order_reference_number || null
      }))
    };
    return this.http.post(`${this.ordersUrl}`, body);
  }

  /**
   * Clears all cart items for a given user after checkout
   */
  clearCart(userId: number): Observable<any> {
    return this.http.delete(`${this.cartUrl}/clear/${userId}`);
  }

placeOrder(order: any): Observable<any> {
  return this.http.post(this.ordersUrl, order);
}

// getAllOrdersWithItems(): Observable<Order[]> {
//   return this.http.get<Order[]>(this.orderItemsUrl);
// }

  getAllOrdersWithItems(page: number = 1, limit: number = 5): Observable<{ data: Order[]; total: number }> {
    return this.http.get<{ data: Order[]; total: number }>(
      `${this.orderItemsUrl}?page=${page}&limit=${limit}`
    );
  }

  getUserOrders(userId?: number, page: number = 1, limit: number = 5): Observable<{ data: Order[]; total: number; page: number; limit: number; totalPages: number }> {
  return this.http.get<{ data: Order[]; total: number; page: number; limit: number; totalPages: number }>(
    `${this.orderItemsUrl}/${userId}?page=${page}&limit=${limit}`
  );
}


markOrderAsCompleted(orderId: number): Observable<any> {
  return this.http.put(`${this.ordersUrl}/${orderId}/complete`, {});
}

 getPayments(): Observable<any[]> {
    return this.http.get<any[]>(this.paymentUrl);
  }

  // Update QR code
  updateQrCode(file: File): Observable<any> {
    const formData = new FormData();
    formData.append('qr_code', file);
    return this.http.put(`${this.paymentUrl}/1`, formData);
  }

getDashboardConfig(): Observable<Dashboard> {
  return this.http.get<Dashboard>(`${this.dashboardUrl}`);
}

updateDashboardConfig(id: number, payload: Partial<Dashboard>) {
  return this.http.put<Dashboard>(`${this.dashboardUrl}/1`, payload);
}

// menu.service.ts
getArchivedMenuItems() {
  return this.http.get<MenuItem[]>(`${this.apiUrl}/archive`);
}

restoreMenuItem(product_id: number) {
  return this.http.put(`${this.apiUrl}/retrieve/${product_id}`, {});
}

}
