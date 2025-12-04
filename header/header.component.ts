import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../services/auth.service';
import { RouterModule } from '@angular/router';
import { faBars } from '@fortawesome/free-solid-svg-icons';
import { faClose } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';


@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule,
    RouterModule,
    FontAwesomeModule
  ],
  templateUrl: './header.component.html',
  styleUrl: './header.component.css'
})
export class HeaderComponent implements OnInit{
  role: string | null = null;
  faBars = faBars;
  faClose = faClose;
  isLoggedIn = false;
  showLogoutConfirm = false;
  

  constructor(private authService: AuthService) {}

  ngOnInit() {
    const isLoggedIn = this.authService.isLoggedIn();
    this.role = this.authService.getRole(); // Get the role from token/localStorage
    if(isLoggedIn){
      this.isLoggedIn = true;
    }
  }

sidebarVisible = false;
toggleSidebar() {
  this.sidebarVisible = !this.sidebarVisible;
}

logout() {
  this.showLogoutConfirm = true; // show confirmation modal
}

confirmLogout() {
  this.showLogoutConfirm = false;
  this.authService.logout();
}

cancelLogout() {
  this.showLogoutConfirm = false;
}


}
