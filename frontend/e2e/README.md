# Tests E2E con Selenium

## Requisitos

1. **Chrome** instalado en el sistema
2. **Backend y Frontend** corriendo (Docker o local)
3. **Base de datos MySQL** accesible en 127.0.0.1:3306

> ⚠️ **IMPORTANTE**: Acceder siempre desde `http://127.0.0.1:4200`, NO desde `localhost`. Ver documentación principal para más detalles sobre la integración con Spotify OAuth.

## Estructura

```
e2e/
├── pages/
│   └── customer-dashboard.page.ts   # Page Object para Customer Dashboard
├── tests/
│   └── customer-payment.e2e.ts      # Tests de los 2 escenarios
├── tsconfig.json                    # Configuración TypeScript
└── README.md                        # Este archivo
```

## Escenarios de Prueba (según enunciado sección 4)

### Escenario 1: Pago Exitoso
1. Cliente navega al dashboard
2. Busca una canción
3. Paga con tarjeta válida (4242 4242 4242 4242)
4. **Verifica**: Pago confirmado en BD + Canción añadida a cola

### Escenario 2: Pago Fallido
1. Cliente navega al dashboard
2. Busca una canción
3. Intenta pagar con tarjeta inválida (4000 0000 0000 0002)
4. **Verifica**: Error mostrado + Canción NO añadida

## Ejecución

### Preparación
```bash
# Asegurarse de que los servicios estén corriendo
cd /home/linux/Gramola
docker-compose up -d

# Verificar que el frontend está accesible
curl http://127.0.0.1:4200
```

### Ejecutar Tests
```bash
cd frontend

# Ejecutar en modo headless (para CI/CD)
npm run e2e

# Ejecutar en modo visual (para debug)
npm run e2e:debug
```

## Tarjetas de Prueba de Stripe

| Número | Resultado |
|--------|-----------|
| 4242 4242 4242 4242 | Siempre exitoso |
| 4000 0000 0000 0002 | Siempre rechazado |
| 4000 0000 0000 9995 | Fondos insuficientes |

## Configuración de BD

Los tests usan la configuración por defecto:
- Host: 127.0.0.1
- Puerto: 3306
- Usuario: root
- Password: (vacío)
- Base de datos: gramola

Para cambiar la configuración, editar `CONFIG.DB_CONFIG` en `customer-payment.e2e.ts`.

## Troubleshooting

### Chrome no encontrado
```bash
# Ubuntu/Debian
sudo apt install google-chrome-stable

# O usar Chromium
sudo apt install chromium-browser
```

### ChromeDriver version mismatch
```bash
# Reinstalar chromedriver
npm uninstall chromedriver
npm install --save-dev chromedriver
```

### Timeout en búsqueda de canciones
- Verificar que las credenciales de Spotify están configuradas
- Verificar que el bar de prueba existe en la BD
