import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { UserService } from '../../../services/user-service';
import { FormsModule } from '@angular/forms';

/**
 * Componente de selección de bar para clientes.
 * Muestra lista de bares activos y permite filtrar por nombre.
 */
@Component({
  selector: 'app-bar-selection',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './bar-selection.html',
  styleUrls: ['./bar-selection.css']
})
export class BarSelectionComponent implements OnInit {
  /** Lista completa de bares activos */
  bars: any[] = [];
  /** Lista filtrada según término de búsqueda */
  filteredBars: any[] = [];
  /** Término de búsqueda ingresado por el usuario */
  searchTerm: string = '';

  constructor(private userService: UserService, private router: Router) {}

  /**
   * Carga la lista de bares activos al inicializar el componente.
   */
  ngOnInit() {
    this.userService.getActiveBars().subscribe(data => {
      this.bars = data;
      this.filteredBars = data;
    });
  }

  /**
   * Filtra la lista de bares por nombre según el término de búsqueda.
   * La búsqueda es case-insensitive.
   */
  filterBars() {
    this.filteredBars = this.bars.filter(bar => 
      bar.barName.toLowerCase().includes(this.searchTerm.toLowerCase())
    );
  }

  /**
   * Navega al dashboard del cliente para el bar seleccionado.
   * @param bar Objeto del bar seleccionado con su email
   */
  selectBar(bar: any) {
    this.router.navigate(['/customer-dashboard', bar.email]);
  }
}
