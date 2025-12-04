import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';

export interface UserList {
  user_id: number;
  permission_id: number | null;
  permission_name?: string;
  first_name: string;
  last_name: string;
  address: string;
  phone_number: string;
  username: string;
  password: string | null;
  birthday?: string;
  id_picture?: any; // For file/binary
  senior_citizen?: boolean;
  senior_application_pending?: boolean;
  id_number?: string;
}

export interface PermissionList {
  permission_id: 0;
  permission_name: '';
}

@Injectable({
  providedIn: 'root'
})
export class UserManagementService {
  private apiUrl = 'https://kapanimpla.shop/api/user';
  private permissionUrl = 'https://kapanimpla.shop/api/permissions';
  private seniorApplyUrl = 'https://kapanimpla.shop/api/senior/apply';
  private seniorApproveUrl = 'https://kapanimpla.shop/api/senior/application';
  private seniorPending = 'https://kapanimpla.shop/api/senior/pending';

  // private apiUrl = 'http://localhost:3000/api/user';
  // private permissionUrl = 'http://localhost:3000/api/permissions';
  // private seniorApplyUrl = 'http://localhost:3000/api/senior/apply';
  // private seniorApproveUrl = 'http://localhost:3000/api/senior/application';
  // private seniorPending = 'http://localhost:3000/api/senior/pending';
  constructor(private http: HttpClient, private authService: AuthService) { }

  // getUsers(): Observable<UserList[]> {
  //   return this.http.get<UserList[]>(this.apiUrl);
  // }

  getUsers(page: number = 1, limit: number = 10): Observable<{ data: UserList[]; total: number }> {
  return this.http.get<{ data: UserList[]; total: number }>(
    `${this.apiUrl}?page=${page}&limit=${limit}`
  );
}

  addUsers(item: UserList): Observable<UserList> {
    return this.http.post<UserList>(this.apiUrl, item); 
  }

  updateUsers(user_id: number, item: UserList): Observable<any> {
    return this.http.put(`${this.apiUrl}/${user_id}`, item);
  }

  deleteUsers(user_id: number): Observable<void> {
    // return this.http.delete<void>(`${this.apiUrl}/${user_id}/soft-delete`);
    const token = this.authService.getToken();
    return this.http.delete<void>(`${this.apiUrl}/${user_id}/soft-delete`, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });
  }

  getPermissions(): Observable<PermissionList[]> {
    return this.http.get<PermissionList[]>(this.permissionUrl);
  }

  //  Apply for senior citizen privilege
  // applyForSenior(formData: FormData) {
  //   return this.http.post(`${this.seniorApplyUrl}`, formData);
  // }

  // user-management.service.ts
applyForSenior(payload: { userId: number; idNumber: string }) {
  return this.http.post(`${this.seniorApplyUrl}`, payload);
}


  //  Admin approves/rejects senior application
  approveSeniorApplication(userId: number, approve: boolean): Observable<any> {
  return this.http.put(`${this.seniorApproveUrl}/${userId}`, { approve });
}


getPendingSeniorApplications(): Observable<UserList[]> {
  return this.http.get<UserList[]>(`${this.seniorPending}`);
}

    getArchivedUsers() {
    return this.http.get<UserList[]>(`${this.apiUrl}/archive`);
  }
  
  restoreUser(id: number) {
    return this.http.put(`${this.apiUrl}/retrieve/${id}`, {});
  }

getAuditLogs(): Observable<any[]> {
  const token = this.authService.getToken();
  return this.http.get<any[]>(`${this.apiUrl}/audit-logs`, {
    headers: { Authorization: `Bearer ${token}` }
  });
}


}
