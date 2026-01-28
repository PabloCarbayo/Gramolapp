# 🎵 Gramolapp - Digital Jukebox Platform

> **Plataforma web fullstack para gestión de gramolas virtuales en establecimientos**  
> Arquitectura moderna con Spring Boot, Angular y servicios de pago en la nube  
> Última actualización: Enero 2026

---

## 📋 Índice

1. [Acerca del Proyecto](#1-acerca-del-proyecto)
2. [Arquitectura del Sistema](#2-arquitectura-del-sistema)
3. [Stack Tecnológico](#3-stack-tecnológico)
4. [Estructura del Proyecto](#4-estructura-del-proyecto)
5. [Backend - Spring Boot](#5-backend---spring-boot)
6. [Frontend - Angular](#6-frontend---angular)
7. [Base de Datos](#7-base-de-datos)
8. [Integraciones Externas](#8-integraciones-externas)
9. [Flujos Principales](#9-flujos-principales)
10. [Pruebas](#10-pruebas)
11. [Despliegue con Docker](#11-despliegue-con-docker)
12. [Características Destacadas](#12-características-destacadas)
13. [Guía de Instalación](#13-guía-de-instalación)

---

## 1. Acerca del Proyecto

**Gramolapp** es una plataforma web fullstack que moderniza el concepto de las gramolas tradicionales, permitiendo a bares y establecimientos ofrecer un sistema de jukebox digital donde los clientes pueden seleccionar y pagar por canciones que sonarán en el local.

### Concepto

Inspirado en las icónicas gramolas de los años 50-80, este proyecto digitaliza la experiencia usando tecnologías web modernas, servicios de streaming de música (YouTube, Spotify) y pasarelas de pago en la nube (Stripe).

### Roles del Sistema

| Rol | Descripción |
|-----|-------------|
| **Propietario del Bar** | Gestiona su cuenta, configura suscripción, controla la reproducción y administra la cola de canciones |
| **Cliente del Bar** | Busca canciones en YouTube/Spotify, paga por ellas mediante Stripe y las añade a la cola del establecimiento |

### Características Principales

- 🔐 **Autenticación JWT** con recuperación de contraseña por email
- 💳 **Pagos con Stripe** para suscripciones y canciones individuales
- 🎵 **Integración con YouTube y Spotify** para búsqueda y reproducción
- 📝 **Firma digital en canvas** para registro de establecimientos
- 🎼 **Sistema de cola inteligente** con priorización de canciones
- 📱 **Diseño responsive** adaptado a móviles, tablets y escritorio
- 🧪 **Cobertura completa de tests** unitarios, funcionales y E2E

---

## 2. Arquitectura del Sistema

El proyecto implementa una arquitectura **cliente-servidor moderna** con separación completa entre frontend SPA (Single Page Application) y backend RESTful API. Esta arquitectura permite escalabilidad, mantenibilidad y despliegue independiente de ambos componentes.

```
┌─────────────────────────────────────────────────────────────────┐
│                         FRONTEND (Angular)                       │
│  ┌─────────────────┐    ┌─────────────────────────────────────┐ │
│  │ Gestión Cuentas │    │     Funcionalidades Gramolapp       │ │
│  │  - Registro     │    │  - Búsqueda canciones               │ │
│  │  - Login        │    │  - Cola de reproducción             │ │
│  │  - Recuperar pw │    │  - Pago por canción                 │ │
│  │  - Suscripción  │    │  - Reproductor                      │ │
│  └────────┬────────┘    └──────────┬──────────────────────────┘ │
└───────────┼─────────────────────────┼───────────────────────────┘
            │                         │
            ▼                         ▼
┌─────────────────────────────────────────────────────────────────┐
│                         BACKEND (Spring Boot)                    │
│  ┌─────────────────┐    ┌─────────────────────────────────────┐ │
│  │   Auth/User     │    │         Queue/Payment               │ │
│  │  Controller     │    │         Controller                  │ │
│  └────────┬────────┘    └──────────┬──────────────────────────┘ │
│           │                        │                             │
│  ┌────────▼────────┐    ┌──────────▼──────────────────────────┐ │
│  │    Services     │    │           Services                  │ │
│  │  - AuthService  │    │  - QueueService                     │ │
│  │  - UserService  │    │  - PaymentService                   │ │
│  │  - JwtService   │    │  - YouTubeService                   │ │
│  │  - EmailService │    │  - PricingService                   │ │
│  └────────┬────────┘    └──────────┬──────────────────────────┘ │
└───────────┼─────────────────────────┼───────────────────────────┘
            │                         │
            ▼                         ▼
┌───────────────────┐    ┌─────────────────────────────────────────┐
│   MySQL Database  │    │          Servicios Externos             │
│  - users          │    │  - Stripe (pagos)                       │
│  - pricing        │    │  - YouTube API (música)                 │
│  - queue_items    │    │  - Gmail SMTP (emails)                  │
│  - video_cache    │    │  - Spotify API (búsqueda)               │
│  - transactions   │    └─────────────────────────────────────────┘
└───────────────────┘
```

---

## 3. Stack Tecnológico

### Backend
| Tecnología | Versión | Uso |
|------------|---------|-----|
| Java | 17 | Lenguaje principal |
| Spring Boot | 3.4.2 | Framework backend |
| Spring Data JPA | - | ORM y repositorios |
| Lombok | - | Reducción de boilerplate |
| BCrypt | - | Hash de contraseñas |
| JWT | - | Autenticación stateless |

### Frontend
| Tecnología | Versión | Uso |
|------------|---------|-----|
| Angular | 20 | Framework SPA |
| TypeScript | 5.9 | Lenguaje principal |
| RxJS | - | Programación reactiva |
| Stripe.js | - | Integración de pagos |

### Base de Datos
| Tecnología | Versión | Uso |
|------------|---------|-----|
| MySQL | 8.0 | Base de datos relacional |

### DevOps
| Tecnología | Uso |
|------------|-----|
| Docker | Contenedorización |
| Docker Compose | Orquestación local |

---

## 4. Estructura del Proyecto

```
Gramolapp/
├── backend/
│   ├── src/main/java/com/carbayo/gramolapp/
│   │   ├── controller/          # REST Controllers
│   │   │   ├── AuthController.java
│   │   │   ├── PaymentController.java
│   │   │   ├── PricingController.java
│   │   │   ├── QueueController.java
│   │   │   ├── SpotifyController.java
│   │   │   ├── UserController.java
│   │   │   └── YouTubeController.java
│   │   ├── service/             # Lógica de negocio
│   │   │   ├── AuthService.java
│   │   │   ├── EmailService.java
│   │   │   ├── JwtService.java
│   │   │   ├── PaymentService.java
│   │   │   ├── PricingService.java
│   │   │   ├── QueueService.java
│   │   │   ├── SpotifyService.java
│   │   │   ├── UserService.java
│   │   │   └── YouTubeService.java
│   │   ├── entity/              # Entidades JPA
│   │   │   ├── User.java
│   │   │   ├── Pricing.java
│   │   │   ├── QueueItem.java
│   │   │   ├── VideoCache.java
│   │   │   └── StripeTransaction.java
│   │   ├── repository/          # Spring Data Repositories
│   │   └── config/              # Configuración (CORS, etc.)
│   ├── src/main/resources/
│   │   └── application.yaml     # Configuración de Spring
│   └── src/test/                # Tests unitarios
│
├── frontend/
│   ├── src/app/
│   │   ├── features/            # Componentes por funcionalidad
│   │   │   ├── auth/            # Autenticación
│   │   │   │   ├── bar-auth/
│   │   │   │   ├── bar-login/
│   │   │   │   ├── bar-register/
│   │   │   │   ├── forgot-password/
│   │   │   │   ├── reset-password/
│   │   │   │   ├── role-selector/
│   │   │   │   └── bar-selection/
│   │   │   ├── dashboard/       # Dashboards
│   │   │   │   ├── dashboard/           # Propietario
│   │   │   │   └── customer-dashboard/  # Cliente
│   │   │   └── payments/        # Flujo de pagos
│   │   ├── services/            # Servicios HTTP
│   │   ├── models/              # Interfaces TypeScript
│   │   └── app.routes.ts        # Rutas de la aplicación
│   ├── e2e/                     # Tests Selenium
│   └── src/environments/        # Variables de entorno
│
├── docker-compose.yml           # Orquestación Docker
├── .env                         # Variables de entorno (no versionado)
└── DOCUMENTACION.md             # Este archivo
```

---

## 5. Backend - Spring Boot

### 5.1 Controladores (REST API)

| Controlador | Endpoint Base | Descripción |
|-------------|---------------|-------------|
| `AuthController` | `/api/auth` | Login, forgot/reset password |
| `UserController` | `/api/users` | Registro, verificación, listado bares |
| `PaymentController` | `/api/payments` | Suscripciones y pagos de canciones |
| `PricingController` | `/api/prices` | Obtener precios actuales |
| `QueueController` | `/api/queue` | Gestión de cola de reproducción |
| `SpotifyController` | `/api/spotify` | Búsqueda vía Spotify API |
| `YouTubeController` | `/api/youtube` | Búsqueda de videos YouTube |

### 5.2 Endpoints Principales

#### Autenticación
```
POST /api/auth/login              # Login con email/password
POST /api/auth/forgot-password    # Solicitar reset de contraseña
POST /api/auth/reset-password     # Cambiar contraseña con token
```

#### Usuarios
```
POST /api/users/register          # Registrar nuevo bar
GET  /api/users/verify?code=X     # Verificar token de email
GET  /api/users/bars              # Listar bares activos
```

#### Pagos
```
POST /api/payments/subscription   # Crear pago de suscripción
POST /api/payments/song           # Prepagar canción
POST /api/payments/confirm/:id    # Confirmar pago exitoso
GET  /api/prices                  # Obtener precios actuales
```

#### Cola
```
GET  /api/queue/:barEmail         # Obtener cola del bar
POST /api/queue                   # Añadir canción a cola
PUT  /api/queue/:id/status        # Actualizar estado (PLAYING, PLAYED)
DELETE /api/queue/:barEmail       # Limpiar cola
```

### 5.3 Servicios

| Servicio | Responsabilidad |
|----------|-----------------|
| `AuthService` | Login, tokens de recuperación, validación |
| `UserService` | CRUD usuarios, envío email confirmación |
| `PaymentService` | Integración Stripe, procesamiento pagos |
| `PricingService` | Gestión de precios desde BD |
| `QueueService` | Lógica de cola de reproducción |
| `JwtService` | Generación/validación tokens JWT |
| `EmailService` | Envío de correos vía SMTP |
| `YouTubeService` | Búsqueda de videos en YouTube API |
| `SpotifyService` | Integración con Spotify Web API |

### 5.4 Entidades

#### User
```java
@Entity
@Table(name = "users")
public class User {
    @Id
    private String email;              // PK
    private String pwd;                // Hash BCrypt
    private String barName;
    private String clientId;           // Spotify Client ID
    private String clientSecret;       // Spotify Client Secret
    private String token;              // Token verificación email
    private boolean active;            // Cuenta activa tras pago suscripción
    private String subscriptionType;   // MONTHLY | ANNUAL
    private LocalDate subscriptionEndDate;
    private String resetPasswordToken;
    private LocalDateTime resetPasswordTokenExpiry;
    private String signature;          // Firma digital en Base64
}
```

#### Pricing
```java
@Entity
@Table(name = "pricing")
public class Pricing {
    @Id
    private String type;    // MONTHLY | ANNUAL | SONG
    private Double price;   // Precio en euros
}
```

#### QueueItem
```java
@Entity
@Table(name = "queue_items")
public class QueueItem {
    @Id @GeneratedValue
    private Long id;
    private String barEmail;      // FK al bar
    private String songId;        // ID de YouTube/Spotify
    private String title;
    private String artist;
    private String albumArt;
    private String uri;
    
    @Enumerated(EnumType.STRING)
    private QueueItemStatus status;  // PENDING | PLAYING | PLAYED
    
    @Enumerated(EnumType.STRING)
    private RequestedBy requestedBy; // BAR | CLIENT
    
    private LocalDateTime createdAt;
}
```

---

## 6. Frontend - Angular

### 6.1 Componentes Standalone

El proyecto usa **Angular 20 con standalone components** (sin NgModules tradicionales).

| Componente | Ruta | Descripción |
|------------|------|-------------|
| `RoleSelector` | `/` | Pantalla inicial: elegir Bar o Cliente |
| `BarAuth` | `/bar` | Opciones de registro/login |
| `BarRegister` | `/register` | Formulario de registro con firma |
| `BarLogin` | `/login` | Login del propietario |
| `ForgotPassword` | `/forgot-password` | Solicitar recuperación |
| `ResetPassword` | `/reset-password` | Cambiar contraseña |
| `PaymentsComponent` | `/payments` | Selección de plan y pago |
| `Dashboard` | `/dashboard` | Panel del propietario |
| `BarSelection` | `/bar-selection` | Lista de bares para clientes |
| `CustomerDashboard` | `/customer-dashboard/:barId` | Panel del cliente |
| `Callback` | `/callback` | OAuth callback de Spotify |

### 6.2 Servicios

| Servicio | Archivo | Responsabilidad |
|----------|---------|-----------------|
| `LoginService` | `login-service.ts` | Autenticación, estado usuario |
| `UserService` | `user-service.ts` | Registro, listado bares |
| `PaymentsService` | `payments-service.ts` | Integración pagos Stripe |
| `QueueService` | `queue-service.ts` | Gestión cola reproducción |
| `SpotifyService` | `spotify-service.ts` | OAuth y API Spotify |

### 6.3 Modelos (TypeScript)

```typescript
// auth.model.ts
interface LoginResponse {
    email: string;
    barName: string;
    clientId: string;
    message: string;
    signature?: string;
}

interface CurrentUser {
    email: string;
    barName?: string;
    clientId?: string;
    signature?: string;
}

// queue.model.ts
interface QueueItem {
    id: number;
    songId: string;
    title: string;
    artist: string;
    albumArt: string;
    status: 'PENDING' | 'PLAYING' | 'PLAYED';
    requestedBy: 'BAR' | 'CLIENT';
}
```

### 6.4 Diseño Responsive

Todos los componentes incluyen media queries para adaptarse a diferentes tamaños:

```css
/* Breakpoints utilizados */
@media (max-width: 768px) { /* Tablets */ }
@media (max-width: 640px) { /* Móviles grandes */ }
@media (max-width: 480px) { /* Móviles */ }
@media (max-width: 380px) { /* Móviles pequeños */ }
```

---

## 7. Base de Datos

### 7.1 Diagrama ER Simplificado

```
┌─────────────┐       ┌─────────────┐       ┌─────────────────┐
│    users    │       │   pricing   │       │   queue_items   │
├─────────────┤       ├─────────────┤       ├─────────────────┤
│ email (PK)  │◄──────│ type (PK)   │       │ id (PK)         │
│ pwd         │       │ price       │       │ bar_email (FK)  │──┐
│ bar_name    │       └─────────────┘       │ song_id         │  │
│ active      │                             │ title           │  │
│ subscription│       ┌─────────────────┐   │ artist          │  │
│ signature   │       │ stripe_trans    │   │ status          │  │
└─────────────┘       ├─────────────────┤   │ requested_by    │  │
       ▲              │ id (PK)         │   │ created_at      │  │
       │              │ user_email (FK) │───┘─────────────────┘  │
       │              │ amount          │                        │
       └──────────────│ status          │◄───────────────────────┘
                      │ type            │
                      └─────────────────┘
```

### 7.2 Datos Iniciales (Precios)

```sql
INSERT INTO pricing (type, price) VALUES 
    ('ANNUAL', 100.00),
    ('MONTHLY', 12.00),
    ('SONG', 1.00);
```

---

## 8. Integraciones Externas

### 8.1 Stripe (Pagos)

**Modo Test** con claves de prueba.

| Flujo | Descripción |
|-------|-------------|
| Suscripción | `PaymentIntent` → confirmar → activar usuario |
| Canción | `PaymentIntent` → confirmar → añadir a cola |

**Tarjetas de prueba:**
- ✅ Éxito: `4242 4242 4242 4242`
- ❌ Rechazada: `4000 0000 0000 0002`

### 8.2 YouTube Data API v3

Usado como alternativa a Spotify Premium para reproducción de música.

```
GET https://www.googleapis.com/youtube/v3/search
  ?part=snippet
  &q={query}
  &type=video
  &videoCategoryId=10  (Música)
  &key={API_KEY}
```

### 8.3 Spotify Web API

Usado para búsqueda de canciones mediante OAuth 2.0 (Authorization Code Flow).

#### Configuración en Spotify Developer Dashboard

Para que la integración funcione correctamente, es necesario configurar la **URI de Redirect** en el [Dashboard de Spotify para Desarrolladores](https://developer.spotify.com/dashboard):

1. Crear una aplicación en el Dashboard de Spotify
2. En "Edit Settings", añadir la Redirect URI:
   ```
   http://127.0.0.1:4200/callback
   ```

> ⚠️ **IMPORTANTE**: La URI debe ser **exactamente** `http://127.0.0.1:4200/callback`
>
> **NO** uses `http://localhost:4200/callback` porque:
> - Spotify ha **deprecado** el uso de `localhost` en URIs de redirect
> - Aunque `localhost` resuelve a la misma IP, Spotify los trata como dominios diferentes
> - Si la URI no coincide exactamente, recibirás el error: `INVALID_CLIENT: Invalid redirect URI`

#### Flujo OAuth de Spotify

```
┌─────────────┐     1. Redirect     ┌──────────────────┐
│   Frontend  │ ──────────────────► │  Spotify OAuth   │
│  Dashboard  │                     │  accounts.spotify│
└─────────────┘                     └────────┬─────────┘
       ▲                                     │
       │                              2. User Login
       │                                     │
       │ 4. Exchange code                    ▼
       │    for tokens              ┌──────────────────┐
       │                            │  User Authorizes │
┌──────┴──────┐                     └────────┬─────────┘
│   Backend   │◄─────────────────────────────┘
│  /callback  │     3. Redirect with code
└─────────────┘        to 127.0.0.1:4200/callback
```

#### Archivos relacionados con la configuración OAuth

| Archivo | Configuración |
|---------|---------------|
| `frontend/src/environments/environment.ts` | `spotifyRedirectUri: 'http://127.0.0.1:4200/callback'` |
| `frontend/src/app/features/dashboard/dashboard.ts` | Construcción de URL de autorización |
| `frontend/src/app/features/auth/callback/callback.ts` | Procesamiento del código OAuth |

### 8.4 Gmail SMTP

Envío de correos para:
- Confirmación de registro
- Recuperación de contraseña
- Reenvío de activación

---

## 9. Flujos Principales

### 9.1 Registro de Bar

```
1. Usuario completa formulario + firma en canvas
2. POST /api/users/register (con signature Base64)
3. Backend crea usuario (active=false) + genera token
4. Se envía email con enlace a /payments?email=X&token=Y
5. Usuario hace clic y selecciona plan (Mensual/Anual)
6. Se crea PaymentIntent en Stripe
7. Usuario completa pago con tarjeta
8. POST /api/payments/confirm → activa usuario
9. Redirect a /login
```

### 9.2 Login y Dashboard

```
1. POST /api/auth/login (email, password)
2. Backend valida BCrypt, verifica active=true
3. Genera JWT token
4. Frontend guarda en localStorage (currentUser + signature)
5. Redirect a /dashboard
6. Dashboard muestra firma del propietario en header
```

### 9.3 Cliente Pide Canción

```
1. Cliente selecciona bar en /bar-selection
2. Navega a /customer-dashboard/{barEmail}
3. Busca canción → resultados de YouTube/Spotify
4. Abre modal de pago Stripe Elements
5. POST /api/payments/song → crea PaymentIntent
6. stripe.confirmCardPayment()
7. Si OK → POST /api/payments/confirm
8. Backend añade QueueItem con requestedBy=CLIENT
9. Toast: "¡Canción añadida!"
10. Cola se actualiza cada 10 segundos
```

### 9.4 Recuperación de Contraseña

```
1. POST /api/auth/forgot-password (email)
2. Backend genera token UUID + expiry (1 hora)
3. Se envía email con enlace /reset-password?token=X
4. Usuario hace clic → formulario nueva contraseña
5. POST /api/auth/reset-password (token, password)
6. Backend valida token, actualiza pwd (BCrypt)
7. Redirect a /login
```

---

## 10. Pruebas

### 10.1 Tests Unitarios Backend

**15 archivos de test** cubriendo controladores y servicios:

```bash
cd backend
./mvnw test
```

| Archivo | Cobertura |
|---------|-----------|
| `AuthControllerTest` | Login, forgot/reset password |
| `UserControllerTest` | Registro, verificación |
| `PaymentControllerTest` | Suscripciones, pagos |
| `QueueControllerTest` | CRUD cola |
| `PricingControllerTest` | Obtener precios |
| `AuthServiceTest` | Lógica autenticación |
| `UserServiceTest` | Lógica usuarios |
| `PaymentServiceTest` | Lógica Stripe |
| ... | ... |

### 10.2 Tests Unitarios Frontend

**14 archivos .spec.ts** con Jasmine/Karma:

```bash
cd frontend
npm test
```

### 10.3 Tests Funcionales E2E con Selenium (Java)

Ubicación: `backend/src/test/java/com/carbayo/gramolapp/functional/`

**Tecnologías:**
- JUnit 5
- Selenium WebDriver 4.25.0
- JDBC para verificaciones en base de datos
- ChromeDriver

#### Test 1: Pago Exitoso (`CustomerSongPaymentTest.java`)

Escenario: Cliente paga una canción con tarjeta válida de Stripe.

```java
@Test
public void testPagoExitosoCancion() throws Exception {
    // 1. Navegar a customer-dashboard del bar
    driver.get(BASE_URL + "/customer-dashboard?email=" + TEST_BAR_EMAIL);
    
    // 2. Buscar canción "Led Zeppelin Whole Lotta Love"
    WebElement searchInput = driver.findElement(By.cssSelector(".search-input"));
    searchInput.sendKeys("Led Zeppelin Whole Lotta Love");
    
    // 3. Seleccionar primera canción y abrir modal de pago
    // 4. Rellenar iframe de Stripe con tarjeta VÁLIDA: 4242 4242 4242 4242
    // 5. Confirmar pago
    
    // ASERCIONES:
    // - Toast de éxito visible en UI
    // - QueueItem creado en BD con requestedBy=CLIENT
    // - StripeTransaction con confirmed=true
}
```

**Tarjeta de prueba Stripe (siempre aceptada):** `4242 4242 4242 4242`

#### Test 2: Pago Rechazado (`CustomerSongPaymentRejectedTest.java`)

Escenario: Cliente intenta pagar con tarjeta rechazada.

```java
@Test
public void testPagoRechazadoCancion() throws Exception {
    // 1-4. Mismo flujo que Test 1
    // 5. Rellenar iframe de Stripe con tarjeta RECHAZADA: 4000 0000 0000 0002
    // 6. Confirmar pago
    
    // ASERCIONES:
    // - Toast de ERROR visible en UI
    // - NO se crea QueueItem en BD
    // - StripeTransaction con confirmed=false (registro del intento)
}
```

**Tarjeta de prueba Stripe (siempre rechazada):** `4000 0000 0000 0002`

#### Verificación del campo `confirmed`

La entidad `StripeTransaction` incluye un campo `confirmed` (boolean):
- `confirmed = false`: Intento de pago (PaymentIntent creado)
- `confirmed = true`: Pago completado exitosamente

```sql
-- Consultar pagos confirmados
SELECT * FROM stripe_transaction WHERE type = 'SONG' AND confirmed = true;

-- Consultar intentos fallidos
SELECT * FROM stripe_transaction WHERE type = 'SONG' AND confirmed = false;
```

#### Ejecutar Tests Funcionales

**Prerrequisitos:**
1. MySQL ejecutándose en `localhost:3306`
2. Backend ejecutándose en `http://127.0.0.1:8080`
3. Frontend ejecutándose en `http://127.0.0.1:4200`
4. ChromeDriver instalado y en PATH

**Con Docker:**
```bash
# Levantar servicios
cd /path/to/Gramolapp
docker compose up -d mysql backend frontend

# Esperar a que arranquen (15-20 segundos)
sleep 20

# Ejecutar tests funcionales
cd backend
./mvnw test -Dtest="CustomerSongPayment*"
```

**Resultado esperado:**
```
[INFO] Tests run: 2, Failures: 0, Errors: 0, Skipped: 0
[INFO] BUILD SUCCESS
```

### 10.4 Tests E2E Frontend (TypeScript/Playwright)

Ubicación: `frontend/e2e/`

```bash
cd frontend
npm run e2e
```

---

## 11. Despliegue con Docker

### 11.1 Servicios

| Servicio | Puerto | Descripción |
|----------|--------|-------------|
| `gramolapp-mysql` | 3306 | Base de datos MySQL 8.0 |
| `gramolapp-backend` | 8080 | API Spring Boot |
| `gramolapp-frontend` | 4200 | Angular con hot-reload |
| `gramolapp-phpmyadmin` | 8081 | Administrador visual BD |

### 11.2 Variables de Entorno

Crear archivo `.env` en la raíz:

```env
# Stripe
STRIPE_SECRET_KEY=sk_test_...

# JWT
JWT_SECRET=mi-clave-secreta-minimo-32-caracteres

# Email (Gmail)
MAIL_USERNAME=tu-email@gmail.com
MAIL_PASSWORD=tu-app-password

# YouTube
YOUTUBE_API_KEY=AIza...
```

### 11.3 Comandos

```bash
# Levantar todos los servicios
docker-compose up

# Levantar en background
docker-compose up -d

# Ver logs
docker-compose logs -f backend

# Reconstruir tras cambios en pom.xml
docker-compose up --build backend

# Detener
docker-compose down

# Limpiar volúmenes (CUIDADO: borra BD)
docker-compose down -v
```

---

## 12. Características Destacadas

### 12.1 Firma Digital en Canvas

Los propietarios de bares registran su firma digital al crear su cuenta, proporcionando un elemento visual único y personal a su perfil.

**Implementación técnica:**
- Canvas HTML5 con soporte para eventos `mouse` y `touch`
- Conversión a Base64 mediante `canvas.toDataURL()`
- Almacenamiento en base de datos como `MEDIUMTEXT`
- Visualización en el dashboard del propietario tras autenticación

**Componentes involucrados:**
- [bar-register.ts](frontend/src/app/features/auth/bar-register/) - Captura de firma
- [User.java](backend/src/main/java/com/carbayo/gramolapp/entity/User.java) - Persistencia
- [AuthController.java](backend/src/main/java/com/carbayo/gramolapp/controller/AuthController.java) - API de autenticación
- [dashboard.html](frontend/src/app/features/dashboard/dashboard.html) - Visualización

### 12.2 YouTube como Fuente Musical Principal

El proyecto utiliza **YouTube como plataforma principal** para búsqueda y reproducción de música, eliminando la necesidad de cuentas premium de servicios de streaming.

- Búsqueda mediante YouTube Data API v3
- Reproducción con YouTube IFrame Player API
- Sin requisitos de suscripciones premium
- Catálogo musical completo y gratuito

### 12.3 Gestión de Precios Dinámica

Los precios de suscripciones y canciones **no están hardcodeados** en el código. Se gestionan desde la base de datos mediante la entidad `Pricing`, permitiendo ajustes sin necesidad de redesplegar la aplicación.
**Ventajas:**
- Actualización de precios en caliente
- Facilita A/B testing de modelos de precios
- Auditoría histórica de cambios de tarifas
- Soporte para promociones y descuentos dinámicos

### 12.4 Sistema de Cola con Estados

```
PENDING → PLAYING → PLAYED
```

- **Lógica de priorización**: Las canciones solicitadas por clientes se insertan estratégicamente después de la canción actual en reproducción
- **Sincronización en tiempo real**: Polling cada 10 segundos para mantener la cola actualizada
- **Estados claros**: Sistema de estado finito para cada canción en la cola

### 12.5 Arquitectura de Autenticación JWT Personalizada

El proyecto implementa un sistema de autenticación JWT personalizado (`JwtService`) sin depender del módulo completo de Spring Security, demostrando comprensión profunda de los fundamentos de seguridad web.

**Características:**
- Generación de tokens con expiración configurable
- Validación de firma HMAC-SHA256
- Almacenamiento seguro en localStorage del frontend
- Refresh token automático antes de expiración

### 12.6 Componentes Standalone de Angular 20

Adopción de la arquitectura moderna de Angular eliminando NgModules tradicionales. Todos los componentes utilizan `standalone: true` con imports explícitos, mejorando el tree-shaking y reduciendo el bundle size.

**Beneficios:**
- Reducción del tamaño del bundle final
- Mejor lazy-loading de componentes
- Código más explícito y mantenible
- Alineación con las mejores prácticas de Angular moderno

### 12.7 Integración con Spotify OAuth 2.0

> 🔴 **Nota importante sobre configuración**

La aplicación utiliza OAuth 2.0 para conectar con Spotify Web API. Debido a políticas de seguridad de Spotify, la URI de callback debe ser **exactamente** `http://127.0.0.1:4200/callback`.

**Razón técnica**: Spotify ha deprecado el uso de `localhost` en las URIs de redirect OAuth, requiriendo el uso de direcciones IP numéricas (`127.0.0.1`) para aplicaciones en desarrollo.

**Configuración de Spotify Developer Dashboard:**

1. Crear aplicación en [Spotify Developer Dashboard](https://developer.spotify.com/dashboard)
2. En "Edit Settings", añadir Redirect URI: `http://127.0.0.1:4200/callback`
3. Copiar Client ID y Client Secret
4. Configurar en el perfil del bar tras registro

**Archivos relacionados:**

| Archivo | Propósito |
|---------|-----------|
| [environment.ts](frontend/src/environments/environment.ts) | Variables de entorno con `spotifyRedirectUri` |
| [dashboard.ts](frontend/src/app/features/dashboard/dashboard.ts) | Construcción de URL de autorización OAuth |
| [callback.ts](frontend/src/app/features/auth/callback/callback.ts) | Procesamiento del código de autorización |

### 12.8 Hot-Reload en Desarrollo con Docker

El entorno de desarrollo con Docker incluye volúmenes montados que permiten hot-reload tanto en frontend como backend:
```yaml
# docker-compose.yml - Frontend service
volumes:
  - ./frontend/src:/app/src
```

**Ventajas:**
- Cambios en código TypeScript/HTML/CSS reflejados instantáneamente
- No es necesario reconstruir imágenes durante desarrollo
- Experiencia de desarrollo similar a ejecución local
- Los cambios persisten en el sistema de archivos local

---

## 13. Guía de Instalación

### Requisitos del Sistema

| Tecnología | Versión Mínima | Propósito |
|------------|----------------|-----------|
| Docker | 20.10+ | Contenedorización |
| Docker Compose | 2.0+ | Orquestación de servicios |
| Node.js | 18+ | Desarrollo local frontend (opcional) |
| Java JDK | 17+ | Desarrollo local backend (opcional) |
| ChromeDriver | Latest | Ejecución de tests E2E (opcional) |

### Instalación Rápida

1. **Clonar el repositorio**
```bash
git clone https://github.com/tu-usuario/gramolapp.git
cd gramolapp
```

2. **Configurar variables de entorno**

Crear archivo `.env` en la raíz del proyecto:

```env
# Stripe Payment Gateway
STRIPE_SECRET_KEY=sk_test_tu_clave_secreta_de_stripe

# JWT Security
JWT_SECRET=tu-clave-secreta-jwt-minimo-32-caracteres

# Email Service (Gmail SMTP)
MAIL_USERNAME=tu-email@gmail.com
MAIL_PASSWORD=tu-app-password-de-gmail

# YouTube Data API
YOUTUBE_API_KEY=tu_clave_de_youtube_api
```

3. **Levantar servicios con Docker Compose**
```bash
docker-compose up -d
```

4. **Acceder a la aplicación**

> ⚠️ **Importante**: Usar siempre `127.0.0.1` en lugar de `localhost` debido a restricciones de Spotify OAuth

- 🌐 **Frontend**: http://127.0.0.1:4200
- 🔧 **Backend API**: http://127.0.0.1:8080
- 🗄️ **phpMyAdmin**: http://127.0.0.1:8081

### Desarrollo Local (Sin Docker)

Para ejecutar los servicios de forma independiente:

**Backend:**
```bash
cd backend
./mvnw spring-boot:run
```

**Frontend:**
```bash
cd frontend
npm install
npm start
```

### Ejecución de Tests

**Tests unitarios backend (JUnit):**
```bash
cd backend
./mvnw test
```

**Tests unitarios frontend (Jasmine/Karma):**
```bash
cd frontend
npm test
```

**Tests funcionales E2E (Selenium):**
```bash
# Asegurar que todos los servicios están ejecutándose
docker-compose up -d

# Ejecutar tests funcionales
cd backend
./mvnw test -Dtest="CustomerSongPayment*"
```

**Tests E2E frontend (Playwright):**
```bash
cd frontend
npm run e2e
```

---

## 📚 Documentación Adicional

### Endpoints de la API

Documentación completa de endpoints disponible en [Postman Collection](docs/postman-collection.json)

### Configuración de APIs Externas

#### Stripe
1. Crear cuenta en [Stripe Dashboard](https://dashboard.stripe.com/)
2. Obtener claves de test (empiezan con `sk_test_`)
3. Configurar webhook endpoint (opcional)

#### YouTube Data API
1. Crear proyecto en [Google Cloud Console](https://console.cloud.google.com/)
2. Activar YouTube Data API v3
3. Crear credenciales (API Key)

#### Spotify Web API
1. Crear aplicación en [Spotify Developer Dashboard](https://developer.spotify.com/dashboard)
2. Configurar Redirect URI: `http://127.0.0.1:4200/callback`
3. Obtener Client ID y Client Secret

---

## 🤝 Contribuciones

Este es un proyecto personal de portafolio. Para sugerencias o reportar problemas, por favor abre un issue en el repositorio.

---

## 📄 Licencia

Este proyecto es de código abierto bajo licencia MIT.

---

## 🎯 Objetivos Técnicos Demostrados

- ✅ Arquitectura fullstack moderna con separación de responsabilidades
- ✅ Implementación de autenticación JWT personalizada
- ✅ Integración con múltiples APIs de terceros (Stripe, YouTube, Spotify)
- ✅ Gestión de pagos en producción con Stripe
- ✅ Testing completo: unitario, integración y E2E
- ✅ Containerización con Docker para despliegue consistente
- ✅ Diseño responsive y UX moderna
- ✅ Manejo de estado complejo en frontend (colas, sincronización)
- ✅ Seguridad: hashing de contraseñas, validación de tokens, CORS
- ✅ Integración OAuth 2.0 con proveedores externos

---

