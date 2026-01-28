import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { QueueService } from '../../../services/queue-service';
import { SpotifyService } from '../../../services/spotify-service';
import { PaymentsService } from '../../../services/payments-service';
import { environment } from '../../../../environments/environment';

declare var Stripe: any;

/**
 * Componente del dashboard para clientes del bar.
 * Permite buscar canciones, pagar con Stripe y añadirlas a la cola.
 */
@Component({
  selector: 'app-customer-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './customer-dashboard.html',
  styleUrls: ['./customer-dashboard.css']
})
export class CustomerDashboardComponent implements OnInit {
  /** Email del bar seleccionado (de la URL) */
  barEmail: string = '';
  /** Cola de reproducción actual del bar */
  queue: any[] = [];
  /** Resultados de búsqueda de canciones */
  searchResults: any[] = [];
  /** Término de búsqueda ingresado */
  searchQuery: string = '';
  
  /** Instancia de Stripe para procesamiento de pagos */
  stripe = Stripe(environment.stripePublicKey);
  /** Elemento de tarjeta de Stripe */
  card: any;
  /** Indica si el modal de pago está abierto */
  isPaymentModalOpen: boolean = false;
  /** Canción seleccionada para pagar */
  selectedSong: any = null;
  /** Indica si hay un pago en proceso */
  isProcessing: boolean = false;

  /** Estado del sistema de notificaciones */
  notification: { show: boolean; type: 'success' | 'error' | 'info'; title: string; message: string } = {
    show: false,
    type: 'info',
    title: '',
    message: ''
  };
  
  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private queueService: QueueService,
    private spotifyService: SpotifyService,
    private paymentsService: PaymentsService
  ) {}

  /**
   * Inicializa el componente extrayendo el barEmail de la URL.
   * Configura polling de la cola cada 10 segundos.
   */
  ngOnInit() {
    this.barEmail = this.route.snapshot.paramMap.get('barId') || '';
    this.loadQueue();
    // Poll queue every 10 seconds
    setInterval(() => this.loadQueue(), 10000);
  }

  /**
   * Carga la cola de reproducción actual del bar desde el backend.
   */
  loadQueue() {
    if (this.barEmail) {
      this.queueService.getQueue(this.barEmail).subscribe(data => {
        this.queue = data;
      });
    }
  }

  /**
   * Busca canciones en Spotify usando el término de búsqueda.
   * Solo busca si hay al menos 3 caracteres.
   */
  search() {
    if (this.searchQuery.length > 2) {
      this.spotifyService.search(this.barEmail, this.searchQuery).subscribe((data: any) => {
        this.searchResults = data.tracks.items;
      });
    }
  }

  /**
   * Abre el modal de pago para la canción seleccionada.
   * Configura Stripe Elements después de renderizar el modal.
   * @param song Canción seleccionada para pagar
   */
  openPaymentModal(song: any) {
    this.selectedSong = song;
    this.isPaymentModalOpen = true;
    setTimeout(() => this.setupStripe(), 100); // Wait for modal to render
  }

  /**
   * Cierra el modal de pago y limpia el elemento de tarjeta.
   */
  closePaymentModal() {
    this.isPaymentModalOpen = false;
    this.selectedSong = null;
    if (this.card) {
      this.card.destroy();
      this.card = null;
    }
  }

  /**
   * Configura el elemento de tarjeta de Stripe Elements en el modal.
   */
  setupStripe() {
    const elements = this.stripe.elements();
    this.card = elements.create('card');
    this.card.mount('#card-element');
  }

  /**
   * Procesa el pago de la canción seleccionada.
   * Crea PaymentIntent en backend, confirma con Stripe y añade a cola si tiene éxito.
   */
  async processPayment() {
    if (!this.selectedSong) return;
    this.isProcessing = true;

    const song = this.selectedSong;
    const title = song.name;
    const artist = song.artists[0].name;
    const albumArt = song.album.images[0]?.url || '';
    const uri = song.uri || '';

    this.paymentsService.prepaySong(this.barEmail, song.id, title, artist, albumArt, uri).subscribe(async (transaction) => {
      const clientSecret = JSON.parse(transaction.data).client_secret;

      const result = await this.stripe.confirmCardPayment(clientSecret, {
        payment_method: {
          card: this.card,
          billing_details: {
            email: 'customer@example.com' // Optional: Ask user for email?
          }
        }
      });

      if (result.error) {
        this.showNotification('error', 'Error en el pago', result.error.message);
        this.isProcessing = false;
      } else {
        if (result.paymentIntent.status === 'succeeded') {
          this.paymentsService.confirm(transaction.id).subscribe(() => {
            this.showNotification(
              'success', 
              '¡Canción añadida!', 
              `"${song.name}" de ${artist} se reproducirá pronto. ¡Gracias por tu elección!`
            );
            this.closePaymentModal();
            this.loadQueue();
            this.isProcessing = false;
          });
        }
      }
    }, error => {
      this.showNotification('error', 'Error', 'No se pudo iniciar el proceso de pago. Inténtalo de nuevo.');
      this.isProcessing = false;
    });
  }

  /**
   * Navega de vuelta a la selección de bares
   */
  goBack(): void {
    this.router.navigate(['/bar-selection']);
  }

  /**
   * Muestra una notificación estilizada
   */
  showNotification(type: 'success' | 'error' | 'info', title: string, message: string): void {
    this.notification = { show: true, type, title, message };
    
    // Auto-ocultar después de 5 segundos para éxito/info
    if (type !== 'error') {
      setTimeout(() => this.closeNotification(), 5000);
    }
  }

  /**
   * Cierra la notificación actual
   */
  closeNotification(): void {
    this.notification.show = false;
  }
}
