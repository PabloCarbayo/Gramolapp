import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { PaymentsService } from '../../services/payments-service'; // Tu servicio existente
import { environment } from '../../../environments/environment';

// Declaramos la variable global de Stripe
declare var Stripe: any;

/**
 * Componente de pago de suscripción para activar cuenta de bar.
 * Muestra planes disponibles y procesa el pago con Stripe.
 */
@Component({
  selector: 'app-payments',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './payments.html',
  styleUrls: ['./payments.css']
})
export class PaymentsComponent implements OnInit {
  
  /** Instancia de Stripe con clave pública */
  stripe = Stripe(environment.stripePublicKey); 
  
  /** Elemento de tarjeta de Stripe */
  card: any;
  /** Email del bar (de query params) */
  email: string = '';
  /** Token de verificación (de query params) */
  token: string = '';
  
  /** Precios cargados del backend */
  prices: any = {};
  /** Plan seleccionado: 'MONTHLY' o 'ANNUAL' */
  selectedPlan: string = 'MONTHLY';
  
  /** Mensaje de estado/error */
  message: string = '';
  /** Indica si hay un pago en proceso */
  isProcessing: boolean = false;
  /** Detalles de la transacción actual */
  transactionDetails: any;

  constructor(
    private route: ActivatedRoute,
    private paymentsService: PaymentsService,
    private router: Router
  ) {}

  /**
   * Extrae email y token de la URL y configura el formulario de pago.
   * Estos parámetros vienen del enlace de verificación por email.
   */
  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      this.email = params['email'];
      this.token = params['token'];
      
      console.log('Datos recibidos:', this.email, this.token);

      if (this.email && this.token) {
        this.loadPrices();
        this.setupStripe();
      } else {
        this.message = "Enlace inválido. Faltan datos de verificación.";
      }
    });
  }

  /**
   * Carga los precios de suscripción desde el backend.
   */
  loadPrices() {
    this.paymentsService.getPrices().subscribe({
      next: (data) => {
        this.prices = data;
      },
      error: (err) => {
        console.error('Error al cargar precios', err);
        this.message = 'Error al cargar los precios del servidor.';
      }
    });
  }

  /**
   * Configura el elemento de tarjeta de Stripe Elements.
   * Incluye estilos personalizados y manejo de errores de validación.
   */
  setupStripe() {
    // Esperamos a que el DOM cargue un poco para montar el elemento
    setTimeout(() => {
      const elements = this.stripe.elements();
      const style = {
        base: {
          color: '#32325d',
          fontFamily: '"Helvetica Neue", Helvetica, sans-serif',
          fontSmoothing: 'antialiased',
          fontSize: '16px',
          '::placeholder': { color: '#aab7c4' }
        },
        invalid: { color: '#fa755a', iconColor: '#fa755a' }
      };

      this.card = elements.create('card', { style: style });
      // Montamos la tarjeta en el div con id="card-element" del HTML
      this.card.mount('#card-element');

      this.card.on('change', (event: any) => {
        const displayError = document.getElementById('card-errors');
        if (event.error) {
          displayError!.textContent = event.error.message;
        } else {
          displayError!.textContent = '';
        }
      });
    }, 100);
  }

  /**
   * Inicia el proceso de pago de suscripción.
   * Obtiene el clientSecret del backend y procede a confirmar con Stripe.
   */
  iniciarPago() {
    this.isProcessing = true;
    this.message = "Iniciando transacción...";

    // Enviar token junto con email y tipo de suscripción
    this.paymentsService.prepaySubscription(this.email, this.token, this.selectedPlan).subscribe({
      next: (response) => {
        this.transactionDetails = response;
        const stripeData = JSON.parse(this.transactionDetails.data);
        this.confirmarPagoConStripe(stripeData.client_secret);
      },
      error: (err) => {
        this.isProcessing = false;
        if (err.status === 401) {
          this.message = "Token inválido o expirado. Por favor, solicita un nuevo enlace de registro.";
        } else {
          this.message = "Error al contactar con el servidor: " + (err.error?.message || err.message);
        }
      }
    });
  }

  /**
   * Confirma el pago con Stripe usando el clientSecret.
   * Si tiene éxito, procede a finalizar el registro en el backend.
   * @param clientSecret Secret del PaymentIntent para confirmar
   */
  async confirmarPagoConStripe(clientSecret: string) {
    const result = await this.stripe.confirmCardPayment(clientSecret, {
      payment_method: {
        card: this.card,
        billing_details: { email: this.email }
      }
    });

    if (result.error) {
      this.isProcessing = false;
      this.message = "Error en el pago: " + result.error.message;
    } else {
      if (result.paymentIntent.status === 'succeeded') {
        this.finalizarRegistro();
      }
    }
  }

  /**
   * Finaliza el registro activando la cuenta en el backend.
   * Redirige al login después de 3 segundos.
   */
  finalizarRegistro() {
    this.message = "Pago exitoso. Activando cuenta...";
    
    this.paymentsService.confirm(this.transactionDetails.id).subscribe({
      next: () => {
        this.message = "¡Cuenta activada! Redirigiendo...";
        setTimeout(() => this.router.navigate(['/login']), 3000);
      },
      error: (err) => {
        this.isProcessing = false;
        this.message = "Error al activar la cuenta.";
      }
    });
  }
}