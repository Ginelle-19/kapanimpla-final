import { Component, OnInit } from '@angular/core';
import { MenuService, MenuItem } from '../services/menu.service';
import { Router } from '@angular/router';
import { CommonModule, NgFor } from '@angular/common';

@Component({
  selector: 'app-product-menu-user',
  imports: [CommonModule, NgFor],
  templateUrl: './product-menu-user.component.html',
  styleUrl: './product-menu-user.component.css'
})
export class ProductMenuUserComponent implements OnInit{
  menuItems: MenuItem[] = [];

  constructor(private menuService: MenuService, private router: Router) {}

  ngOnInit() {
    this.menuService.getMenuItems().subscribe(data => {
      this.menuItems = data;
    });
  }

}
