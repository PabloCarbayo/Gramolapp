import { Component, signal } from '@angular/core';
import { RouterOutlet } from "@angular/router";

/**
 * Componente raíz de la aplicación Gramolapp.
 * Actúa como contenedor principal para el enrutamiento de la aplicación.
 */
@Component({
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrl: './app.css',
  imports: [RouterOutlet],
})
export class App {
  /** Título de la aplicación como señal reactiva */
  protected readonly title = signal('frontend');
}
