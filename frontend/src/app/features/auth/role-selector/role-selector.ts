import { Component } from '@angular/core';
import { Router } from '@angular/router';

/**
 * Componente inicial de selección de rol.
 * Permite elegir entre entrar como propietario de bar o como cliente.
 */
@Component({
  selector: 'app-role-selector',
  imports: [],
  templateUrl: './role-selector.html',
  styleUrl: './role-selector.css',
})
export class RoleSelector {
  
  constructor(private router: Router) {}

  /**
   * Navega a la sección de autenticación para propietarios de bar.
   */
  selectBar() {
    this.router.navigate(['/bar']);
  }

  /**
   * Navega a la selección de bar para clientes.
   */
  selectClient() {
    this.router.navigate(['/bar-selection']);
  }
}
