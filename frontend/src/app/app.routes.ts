import { Routes } from '@angular/router';
import { BarRegister } from './features/auth/bar-register/bar-register';
import { PaymentsComponent } from './features/payments/payments';
import { Callback } from './features/auth/callback/callback';
import { BarAuth } from './features/auth/bar-auth/bar-auth';
import { BarLogin } from './features/auth/bar-login/bar-login';
import { Dashboard } from './features/dashboard/dashboard';
import { RoleSelector } from './features/auth/role-selector/role-selector';
import { ForgotPasswordComponent } from './features/auth/forgot-password/forgot-password';
import { ResetPasswordComponent } from './features/auth/reset-password/reset-password';
import { BarSelectionComponent } from './features/auth/bar-selection/bar-selection';
import { CustomerDashboardComponent } from './features/dashboard/customer-dashboard/customer-dashboard';

/**
 * Configuración de rutas de la aplicación Gramolapp.
 * Define la navegación entre componentes principales.
 * 
 * Rutas públicas:
 * - '' : Selección de rol (bar/cliente)
 * - 'bar-selection' : Lista de bares para clientes
 * - 'customer-dashboard/:barId' : Dashboard del cliente en un bar
 * 
 * Rutas de autenticación:
 * - 'bar' : Menú de auth para bares
 * - 'login', 'register' : Login y registro
 * - 'forgot-password', 'reset-password' : Recuperación de contraseña
 * - 'payments' : Pago de suscripción
 * - 'callback' : OAuth callback de Spotify
 * 
 * Rutas protegidas:
 * - 'dashboard' : Panel del propietario del bar
 */
export const routes: Routes = [
  { path: '', component: RoleSelector },
  { path: 'bar', component: BarAuth },
  { path: 'payments', component: PaymentsComponent },
  { path: 'register', component: BarRegister },
  { path: 'callback', component: Callback },
  { path: 'login', component: BarLogin },
  { path: 'dashboard', component: Dashboard },
  { path: 'forgot-password', component: ForgotPasswordComponent },
  { path: 'reset-password', component: ResetPasswordComponent },
  { path: 'bar-selection', component: BarSelectionComponent },
  { path: 'customer-dashboard/:barId', component: CustomerDashboardComponent }
];
