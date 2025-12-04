import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
@Injectable({ providedIn: 'root' })
export class RoleGuard implements CanActivate {
  constructor(private authService: AuthService, private router: Router) {}

  canActivate(route: ActivatedRouteSnapshot): boolean {
    const userRole = this.authService.getRole();

    // Check if role exists
    if (!userRole) {
      console.warn('No role found. Redirecting to login.');
      this.router.navigate(['/']); // Redirect to login
      return false;
    }

    const allowedRoles = route.data['roles'] as string[];

    if (allowedRoles.includes(userRole)) {
      return true; //  User role is allowed
    }

    console.warn('Access denied for role:', userRole);
    this.router.navigate(['/']); // Redirect to home or login
    return false;
  }
}
