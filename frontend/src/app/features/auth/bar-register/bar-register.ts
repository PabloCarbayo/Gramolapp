import { Component, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { UserService } from '../../../services/user-service';

/**
 * Componente de registro para nuevos bares.
 * Incluye formulario con datos del bar, credenciales Spotify y firma del propietario.
 */
@Component({
  selector: 'app-bar-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './bar-register.html',
  styleUrls: ['./bar-register.css'],
})
export class BarRegister implements AfterViewInit {
  /** Nombre del bar */
  barName: string = '';
  /** Email del propietario */
  email: string = '';
  /** Client ID de Spotify para la aplicación del bar */
  clientId: string = '';
  /** Client Secret de Spotify */
  clientSecret: string = '';
  /** Contraseña elegida */
  password: string = '';
  /** Confirmación de contraseña */
  confirmPassword: string = '';
  /** Mensaje de error a mostrar */
  errorMessage: string = '';
  /** Mensaje de éxito tras registro */
  successMessage: string = '';
  /** Indica si hay una petición en curso */
  isLoading: boolean = false;

  /** Referencia al elemento canvas para la firma */
  @ViewChild('signatureCanvas') signatureCanvas!: ElementRef<HTMLCanvasElement>;
  /** Contexto 2D del canvas */
  private ctx!: CanvasRenderingContext2D;
  /** Indica si el usuario está dibujando */
  private isDrawing = false;
  /** Última posición X del trazo */
  private lastX = 0;
  /** Última posición Y del trazo */
  private lastY = 0;
  /** Indica si el usuario ha firmado */
  hasSignature = false;

  constructor(
    private readonly router: Router,
    private readonly userService: UserService
  ) {}

  /**
   * Inicializa el canvas de firma después de que la vista esté lista.
   */
  ngAfterViewInit() {
    this.initializeCanvas();
  }

  /**
   * Inicializa el canvas de firma con los eventos de dibujo
   */
  private initializeCanvas(): void {
    const canvas = this.signatureCanvas.nativeElement;
    const context = canvas.getContext('2d');
    
    if (!context) {
      console.error('No se pudo obtener el contexto 2D del canvas');
      return;
    }
    
    this.ctx = context;
    this.ctx.strokeStyle = '#003459';
    this.ctx.lineWidth = 2;
    this.ctx.lineCap = 'round';
    this.ctx.lineJoin = 'round';

    // Eventos de ratón
    canvas.addEventListener('mousedown', (e) => this.startDrawing(e));
    canvas.addEventListener('mousemove', (e) => this.draw(e));
    canvas.addEventListener('mouseup', () => this.stopDrawing());
    canvas.addEventListener('mouseout', () => this.stopDrawing());

    // Eventos táctiles para dispositivos móviles
    canvas.addEventListener('touchstart', (e) => this.handleTouchStart(e));
    canvas.addEventListener('touchmove', (e) => this.handleTouchMove(e));
    canvas.addEventListener('touchend', () => this.stopDrawing());
  }

  /**
   * Inicia el dibujo en el canvas al presionar el ratón.
   * @param e Evento de ratón con las coordenadas
   */
  private startDrawing(e: MouseEvent): void {
    this.isDrawing = true;
    const rect = this.signatureCanvas.nativeElement.getBoundingClientRect();
    this.lastX = e.clientX - rect.left;
    this.lastY = e.clientY - rect.top;
  }

  /**
   * Dibuja un trazo en el canvas mientras se mueve el ratón.
   * @param e Evento de ratón con las nuevas coordenadas
   */
  private draw(e: MouseEvent): void {
    if (!this.isDrawing) return;
    
    const rect = this.signatureCanvas.nativeElement.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    this.ctx.beginPath();
    this.ctx.moveTo(this.lastX, this.lastY);
    this.ctx.lineTo(x, y);
    this.ctx.stroke();

    this.lastX = x;
    this.lastY = y;
    this.hasSignature = true;
  }

  /**
   * Detiene el dibujo cuando se suelta el ratón o sale del canvas.
   */
  private stopDrawing(): void {
    this.isDrawing = false;
  }

  /**
   * Inicia el dibujo en dispositivos táctiles.
   * @param e Evento táctil con las coordenadas del toque
   */
  private handleTouchStart(e: TouchEvent): void {
    e.preventDefault();
    const touch = e.touches[0];
    const rect = this.signatureCanvas.nativeElement.getBoundingClientRect();
    this.isDrawing = true;
    this.lastX = touch.clientX - rect.left;
    this.lastY = touch.clientY - rect.top;
  }

  /**
   * Dibuja un trazo en dispositivos táctiles mientras se mueve el dedo.
   * @param e Evento táctil con las nuevas coordenadas
   */
  private handleTouchMove(e: TouchEvent): void {
    e.preventDefault();
    if (!this.isDrawing) return;
    
    const touch = e.touches[0];
    const rect = this.signatureCanvas.nativeElement.getBoundingClientRect();
    const x = touch.clientX - rect.left;
    const y = touch.clientY - rect.top;

    this.ctx.beginPath();
    this.ctx.moveTo(this.lastX, this.lastY);
    this.ctx.lineTo(x, y);
    this.ctx.stroke();

    this.lastX = x;
    this.lastY = y;
    this.hasSignature = true;
  }

  /**
   * Limpia el canvas de firma
   */
  clearSignature(): void {
    const canvas = this.signatureCanvas.nativeElement;
    this.ctx.clearRect(0, 0, canvas.width, canvas.height);
    this.hasSignature = false;
  }

  /**
   * Obtiene la firma como imagen Base64
   */
  private getSignatureAsBase64(): string | null {
    if (!this.hasSignature) return null;
    return this.signatureCanvas.nativeElement.toDataURL('image/png');
  }

  /**
   * Procesa el registro del nuevo bar.
   * Valida todos los campos, obtiene la firma y envía los datos al backend.
   */
  onRegister() {
    console.log('Intento de registro...');

    // Validación básica
    if (!this.barName || !this.email || !this.password || !this.confirmPassword || !this.clientId || !this.clientSecret) {
      this.errorMessage = 'Por favor, completa todos los campos obligatorios.';
      return;
    }

    if (this.password !== this.confirmPassword) {
      this.errorMessage = 'Las contraseñas no coinciden.';
      return;
    }

    if (this.password.length < 6) {
      this.errorMessage = 'La contraseña debe tener al menos 6 caracteres.';
      return;
    }

    if (!this.hasSignature) {
      this.errorMessage = 'Por favor, añade tu firma en el recuadro.';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';
    this.successMessage = '';

    const signature = this.getSignatureAsBase64();

    console.log('Enviando datos al backend con firma');

    this.userService.register(
      this.barName, 
      this.email, 
      this.password, 
      this.password, 
      this.clientId, 
      this.clientSecret,
      signature || undefined
    ).subscribe({
      next: (response) => {
        console.log('Registro exitoso:', response);
        this.successMessage = 'Registro exitoso. Por favor, revisa tu email para confirmar tu cuenta.';
        this.isLoading = false;

        // Limpiar formulario
        this.barName = '';
        this.email = '';
        this.clientId = '';
        this.clientSecret = '';
        this.password = '';
        this.confirmPassword = '';
        this.clearSignature();
      },
      error: (error) => {
        this.isLoading = false;
        console.error('Error en registro:', error);

        if (error.status === 0) {
          this.errorMessage = 'No se pudo conectar con el servidor. ¿Está encendido el Backend?';
        } else if (error.error?.message) {
          this.errorMessage = error.error.message;
        } else {
          this.errorMessage = 'Error al registrarse. Intenta de nuevo';
        }
      },
    });
  }
}
