import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { SignUpPageComponent } from '../sign-up-page/sign-up-page.component';

@Component({
  selector: 'app-login-page',
  standalone: true,
  imports: [CommonModule, FormsModule, SignUpPageComponent],
  templateUrl: './login-page.component.html',
  styleUrls: ['./login-page.component.css']
})
export class LoginPageComponent {
  loginData = { username: '', password: '' };
  showSignUpModal = false;
  showLoginModal = false;
  isUserLogin = false; //  toggles between User and Admin/Staff login

  constructor(private authService: AuthService, private router: Router) {}

  onSubmitLogin() {
    if (!this.loginData.username || !this.loginData.password) {
      alert('Please enter both username and password.');
      return;
    }

    this.authService.login(this.loginData.username, this.loginData.password).subscribe({
      next: (response: any) => {
        if (!response?.user) {
          alert('Invalid response from server.');
          return;
        }

        //  Keep your existing session logic
        this.authService.saveSession(
          response.token,
          response.user.permission,
          response.user.username,
          response.user
        );

        const permission = response.user.permission;
        const permissionId = response.user.permission_id;

        //  NEW: Role-based form restriction (added only this)
        if (this.isUserLogin) {
          // 👤 User Login form — only "User" should be allowed
          if (permission === 'User' || permissionId === 2) {
            this.router.navigate(['/dashboard']);
          } else {
            alert('This login form is for users only.');
            return;
          }
        } else {
          // 🧑‍💼 Staff/Admin Login form — only Staff/Admin should be allowed
          if (permission === 'Admin' || permissionId === 0 || permission === 'Staff' || permissionId === 1) {
            this.router.navigate(['/dashboard']);
          } else {
            alert('This login form is for staff/admin only.');
            return;
          }
        }

        //  If role is correct, navigate as normal
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        console.error('Login failed:', err);
        alert('Login failed: Invalid username or password');
      }
    });
  }

  //  Toggle functions for login type
  switchToUserLogin(event: Event) {
    event.preventDefault();
    this.isUserLogin = true;
  }

  switchToAdminLogin(event: Event) {
    event.preventDefault();
    this.isUserLogin = false;
  }

  //  Sign-up modal logic
  openSignUpModal(event: Event) {
    event.preventDefault();
    this.showSignUpModal = true;
  }

  closeSignUpModal() {
    this.showSignUpModal = false;
  }

  //  Guest view
  guestViewDashboard(event: Event) {
    event.preventDefault();
    this.router.navigate(['/dashboard']);
  }
  openLoginModal(event: Event) {
    event.preventDefault();
    this.showLoginModal = true;
  }

  closeLoginpModal() {
    this.showLoginModal = false;
  }

  
}
