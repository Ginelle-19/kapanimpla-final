import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';

export interface InventoryItem {
  id: number;
  item_name: string;
  quantity: number;
  unit: string;
  expiration_date: string;
  status?: string; // optional (computed later)
  isEdited?: boolean;
}
export interface AddOn {
  add_on_id: number;   // optional for new add-ons
  name: string;
  price: number;
  category_id: number;
  category_name?: string; // comes from backend join
}

@Injectable({
  providedIn: 'root'
})
export class InventoryService {
  private apiUrl = 'https://kapanimpla.shop/api/inventory';
   private addOnsUrl = 'https://kapanimpla.shop/api/add-ons';
   private categoriesUrl = 'https://kapanimpla.shop/api/add-on-categories';
  // private apiUrl = 'http://localhost:3000/api/inventory';
  //  private addOnsUrl = 'http://localhost:3000/api/add-ons';
  //  private categoriesUrl = 'http://localhost:3000/api/add-on-categories';


  constructor(private http: HttpClient, private authService: AuthService) {}

  //  Get all inventory items
getInventory(page: number = 1, limit: number = 10): Observable<{ data: InventoryItem[]; total: number }> {
  return this.http.get<{ data: InventoryItem[]; total: number }>(
    `${this.apiUrl}?page=${page}&limit=${limit}`
  );
}


  //  Add a new inventory item
  addInventoryItem(item: Partial<InventoryItem>): Observable<InventoryItem> {
    return this.http.post<InventoryItem>(this.apiUrl, item);
  }

  //  Update an inventory item
  updateInventoryItem(id: number, item: Partial<InventoryItem>): Observable<InventoryItem> {
    // return this.http.put<InventoryItem>(`${this.apiUrl}/${id}`, item);
        const token = this.authService.getToken();
    return this.http.put<InventoryItem>(`${this.apiUrl}/${id}`, item, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });
  }

  //  Delete an inventory item
  deleteInventoryItem(id: number): Observable<any> {
    // return this.http.delete(`${this.apiUrl}/${id}/soft-delete`);
    const token = this.authService.getToken();
    return this.http.delete(`${this.apiUrl}/${id}/soft-delete`, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });
  }

  getExpiringItems() {
  return this.http.get<InventoryItem[]>(`${this.apiUrl}/expiring-soon`);
}

// getAddOns(): Observable<AddOn[]> {
//     return this.http.get<AddOn[]>(this.addOnsUrl);
//   }

getAddOns(page: number = 1, limit: number = 10): Observable<{ data: AddOn[]; total: number }> {
  return this.http.get<{ data: AddOn[]; total: number }>(
    `${this.addOnsUrl}?page=${page}&limit=${limit}`
  );
}

  //  Create a new add-on
  createAddOn(addOn: AddOn): Observable<AddOn> {
    return this.http.post<AddOn>(this.addOnsUrl, addOn);
  }

  //  Update existing add-on
  updateAddOn(id: number, addOn: AddOn): Observable<AddOn> {
    // return this.http.put<AddOn>(`${this.addOnsUrl}/${id}`, addOn);
//     updateMenuItem(id: number, formData: FormData) {
//   const token = this.authService.getToken();
//   return this.http.put(`${this.apiUrl}/${id}`, formData, {
//     headers: {
//       Authorization: `Bearer ${token}`
//     }
//   });
// }

    const token = this.authService.getToken();
    return this.http.put<AddOn>(`${this.addOnsUrl}/${id}`, addOn, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });
  }

  //  Delete add-on
  deleteAddOn(id: number): Observable<void> {
    // return this.http.delete<void>(`${this.addOnsUrl}/${id}/soft-delete`);
    const token = this.authService.getToken();
    return this.http.delete<void>(`${this.addOnsUrl}/${id}/soft-delete`, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });
  }

  getCategories(): Observable<any[]> {
    return this.http.get<any[]>(`${this.categoriesUrl}`);
  }

  getArchivedInventoryItems() {
    return this.http.get<InventoryItem[]>(`${this.apiUrl}/archive`);
  }
  
  restoreInventoryItem(id: number) {
    return this.http.put(`${this.apiUrl}/retrieve/${id}`, {});
  }

    getArchivedAddOnItems() {
    return this.http.get<AddOn[]>(`${this.addOnsUrl}/archive`);
  }
  
  restoreAddOnItem(id: number) {
    return this.http.put(`${this.addOnsUrl}/retrieve/${id}`, {});
  }
}
