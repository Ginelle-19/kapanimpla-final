import { Component, OnInit } from '@angular/core';
import { MenuService, MenuItem } from '../services/menu.service';
import { Router } from '@angular/router';
import { CommonModule, NgFor } from '@angular/common';

@Component({
  selector: 'app-product-menu-admin',
  imports: [CommonModule, NgFor],
  templateUrl: './product-menu-admin.component.html',
  styleUrl: './product-menu-admin.component.css'
})
export class ProductMenuAdminComponent implements OnInit{
  menuItems: MenuItem[] = [];

  constructor(private menuService: MenuService, private router: Router) {}

  ngOnInit() {
    this.menuService.getMenuItems().subscribe(data => {
      this.menuItems = data;
    });
  }

}
