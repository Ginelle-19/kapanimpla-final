import { Component } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { LoginPageComponent } from '../login-page/login-page.component';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-sign-up-page',
  imports: [FormsModule,
    CommonModule,
    RouterModule
  ],
  standalone: true,
  templateUrl: './sign-up-page.component.html',
  styleUrl: './sign-up-page.component.css'
})
export class SignUpPageComponent {
  first_name = '';
  last_name = '';
  username = '';
  phone_number = '';
  address = '';
  password = '';
  confirm_password: string = '';


  constructor(private authService: AuthService, private router: Router, private login: LoginPageComponent, private snackBar: MatSnackBar) {}

  // onSignup() {
  //   const signupData = {
  //     first_name: this.first_name,
  //     last_name: this.last_name,
  //     username: this.username,
  //     phone_number: this.phone_number,
  //     address: this.address,
  //     password: this.password
  //   };

  //   this.authService.signup(signupData).subscribe(
  //     (res: any) => {
  //       console.log(' Signup success:', res);
  //       this.router.navigate(['/']); // Redirect to login after signup
  //     },
  //     (err) => {
  //       console.error(' Signup failed:', err);
  //     }
  //   );
  // }

  
onSignup() {
    const signupData = {
      first_name: this.first_name,
      last_name: this.last_name,
      username: this.username,
      phone_number: this.phone_number,
      address: this.address,
      password: this.password
    };

    this.authService.signup(signupData).subscribe(
      (res: any) => {

        // ✅ Show snackbar on success
        this.snackBar.open('Signup successful! Redirecting to login...', 'Close', {
          duration: 3000, // auto-hide after 3s
          horizontalPosition: 'center',
          verticalPosition: 'top'
        });

        this.router.navigate(['/']); // Redirect to login after signup
      },
      (err) => {
        console.error(' Signup failed:', err);

        // ✅ Show snackbar on error
        this.snackBar.open('Signup failed. User already exists.', 'Close', {
          duration: 3000,
          horizontalPosition: 'center',
          verticalPosition: 'top'
        });
      }
    );
  }

backToLogin() {
  this.login.closeSignUpModal();
}
}
