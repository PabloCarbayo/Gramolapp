package com.carbayo.gramolapp.functional;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.chrome.ChromeDriver;
import org.openqa.selenium.chrome.ChromeOptions;
import org.openqa.selenium.support.ui.ExpectedConditions;
import org.openqa.selenium.support.ui.WebDriverWait;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.Duration;

import static org.junit.jupiter.api.Assertions.*;

/**
 * Test funcional de Selenium para el flujo de pago de canciones RECHAZADO.
 * Implementa el Escenario 2 del enunciado: Pago fallido con tarjeta rechazada.
 * 
 * METODOLOGÍA: Estilo académico (scripting lineal, sin Page Object Model).
 * Todo el código de interacción con Selenium está dentro de los métodos @Test.
 * Usa JDBC directo para verificar la base de datos (sin Spring).
 * 
 * PRERREQUISITOS:
 * - Frontend Angular ejecutándose en http://127.0.0.1:4200
 * - Backend Spring Boot ejecutándose en http://127.0.0.1:8080
 * - Base de datos MySQL ejecutándose en localhost:3306
 * - ChromeDriver instalado y en el PATH del sistema
 */
public class CustomerSongPaymentRejectedTest {

    // =========================================================================
    // CONFIGURACIÓN DE TEST
    // =========================================================================
    
    /** URL base del frontend Angular */
    private static final String BASE_URL = "http://127.0.0.1:4200";
    
    /** Email del bar de prueba existente en la BD */
    private static final String TEST_BAR_EMAIL = "carbayo.carbal.pablo9@gmail.com";
    
    /** Tarjeta de prueba Stripe que SIEMPRE ES RECHAZADA */
    private static final String REJECTED_CARD_NUMBER = "4000000000000002";
    
    /** Fecha de expiración de la tarjeta de prueba */
    private static final String CARD_EXPIRY = "1228";
    
    /** CVC de la tarjeta de prueba */
    private static final String CARD_CVC = "123";
    
    /** Código postal de prueba */
    private static final String CARD_POSTAL = "28001";
    
    /** Tiempo máximo de espera en segundos */
    private static final int TIMEOUT_SECONDS = 30;
    
    /** Canción de búsqueda para el test */
    private static final String SEARCH_QUERY = "Creep Radiohead";

    // Configuración de base de datos MySQL (con timeout de 5 segundos)
    private static final String DB_URL = "jdbc:mysql://127.0.0.1:3306/gramolapp?connectTimeout=5000&socketTimeout=5000";
    private static final String DB_USER = "root";
    private static final String DB_PASSWORD = "";

    // Credenciales de Spotify del bar de prueba (del archivo .env)
    private static final String SPOTIFY_CLIENT_ID = "40e9dc42f79945138685dd40ef21bcc2";
    private static final String SPOTIFY_CLIENT_SECRET = "c1ffb2b6fcfa4366b18bef3bf60a0d44";

    // =========================================================================
    // DRIVER Y CONEXIÓN BD
    // =========================================================================
    
    private WebDriver driver;
    private WebDriverWait wait;
    private Connection dbConnection;

    // =========================================================================
    // SETUP Y TEARDOWN
    // =========================================================================
    
    /**
     * Configuración inicial antes de cada test.
     * Inicializa conexión a BD y ChromeDriver.
     * IMPORTANTE: Conecta primero a BD para fallar rápido si no está disponible.
     */
    @BeforeEach
    public void setUp() throws SQLException {
        // PASO 1: Conectar a la base de datos PRIMERO (fallo rápido)
        System.out.println("🔌 Conectando a MySQL en " + DB_URL + "...");
        try {
            dbConnection = DriverManager.getConnection(DB_URL, DB_USER, DB_PASSWORD);
            System.out.println("✅ Conexión a MySQL establecida");
        } catch (SQLException e) {
            System.err.println("❌ ERROR: No se pudo conectar a MySQL. Asegúrate de que:");
            System.err.println("   1. MySQL está ejecutándose");
            System.err.println("   2. La base de datos 'gramolapp' existe");
            System.err.println("   3. Las credenciales son correctas (root/sin contraseña)");
            throw e;
        }
        
        // PASO 2: Configurar opciones de Chrome
        ChromeOptions options = new ChromeOptions();
        options.addArguments("--no-sandbox");
        options.addArguments("--disable-dev-shm-usage");
        options.addArguments("--disable-gpu");
        options.addArguments("--window-size=1920,1080");
        // Descomentar para ejecutar en modo headless (sin interfaz gráfica):
        // options.addArguments("--headless=new");
        
        // PASO 3: Inicializar el driver de Chrome
        System.out.println("🌐 Iniciando Chrome...");
        driver = new ChromeDriver(options);
        
        // Configurar espera implícita de 10 segundos
        driver.manage().timeouts().implicitlyWait(Duration.ofSeconds(10));
        
        // Configurar espera explícita para condiciones específicas
        wait = new WebDriverWait(driver, Duration.ofSeconds(TIMEOUT_SECONDS));
        
        // Maximizar ventana
        driver.manage().window().maximize();
        System.out.println("✅ Chrome iniciado correctamente");
        
        // PASO 4: Limpiar datos de prueba anteriores
        limpiarDatosDePrueba();
        
        // PASO 5: Preparar escenario: playlist del bar activa
        prepararPlaylistDelBar();
        System.out.println("✅ Escenario de prueba preparado");
    }

    /**
     * Limpieza después de cada test.
     * Cierra el navegador y la conexión a BD.
     * SIEMPRE cierra Chrome aunque haya errores.
     */
    @AfterEach
    public void tearDown() {
        // Cerrar Chrome SIEMPRE
        if (driver != null) {
            try {
                driver.quit();
                System.out.println("🔒 Chrome cerrado");
            } catch (Exception e) {
                System.err.println("⚠️ Error al cerrar Chrome: " + e.getMessage());
            }
        }
        // Cerrar conexión a BD
        if (dbConnection != null) {
            try {
                if (!dbConnection.isClosed()) {
                    limpiarDatosDePrueba();
                    dbConnection.close();
                    System.out.println("🔒 Conexión MySQL cerrada");
                }
            } catch (SQLException e) {
                System.err.println("⚠️ Error al cerrar MySQL: " + e.getMessage());
            }
        }
    }

    // =========================================================================
    // TEST PRINCIPAL: ESCENARIO 2 - PAGO RECHAZADO
    // =========================================================================
    
    /**
     * TEST: Escenario 2 - Pago rechazado con tarjeta inválida.
     * 
     * Flujo:
     * 1. Cliente entra a la vista de cliente (customer-dashboard)
     * 2. Busca una canción ("Creep Radiohead")
     * 3. Selecciona la canción y abre el modal de pago
     * 4. Introduce datos de tarjeta RECHAZADA de Stripe (4000000000000002)
     * 5. Intenta confirmar el pago
     * 
     * Aserciones:
     * - Aparece mensaje de ERROR en la UI
     * - NO se crea ningún QueueItem con requestedBy=CLIENT en la BD
     * 
     * NOTA: El sistema SÍ crea una StripeTransaction al iniciar el proceso de pago
     * (antes de saber el resultado). Esto es correcto para registro de intentos.
     */
    @Test
    public void testPagoRechazadoCancion() throws Exception {
        // Guardar estado inicial para verificación posterior
        int queueCountInicial = contarQueueItems();
        int transaccionesIniciales = contarTransacciones();
        int cancionesClienteInicial = contarCancionesCliente();

        // =====================================================================
        // PASO 1: Navegar al dashboard del cliente para el bar de prueba
        // =====================================================================
        String urlCustomerDashboard = BASE_URL + "/customer-dashboard/" + TEST_BAR_EMAIL;
        driver.get(urlCustomerDashboard);
        
        // Esperar a que cargue el dashboard
        wait.until(ExpectedConditions.visibilityOfElementLocated(
            By.cssSelector(".customer-dashboard")
        ));

        // =====================================================================
        // PASO 2: Buscar una canción en el buscador
        // =====================================================================
        WebElement inputBusqueda = driver.findElement(
            By.cssSelector(".search-section input[type='text']")
        );
        inputBusqueda.clear();
        inputBusqueda.sendKeys(SEARCH_QUERY);
        
        WebElement botonBuscar = driver.findElement(
            By.cssSelector(".search-section button")
        );
        botonBuscar.click();

        // Esperar a que aparezcan resultados de búsqueda
        wait.until(ExpectedConditions.visibilityOfElementLocated(
            By.cssSelector(".search-results .track-item")
        ));

        // =====================================================================
        // PASO 3: Seleccionar la primera canción (abre modal de pago)
        // =====================================================================
        WebElement primerResultado = driver.findElement(
            By.cssSelector(".search-results .track-item:first-child")
        );
        
        // Obtener el nombre de la canción para verificación
        WebElement tituloCancion = primerResultado.findElement(By.cssSelector("h3"));
        String nombreCancion = tituloCancion.getText();
        
        // Click en botón "Añadir (1€)"
        WebElement botonAnadir = primerResultado.findElement(By.cssSelector("button"));
        botonAnadir.click();

        // Esperar a que aparezca el modal de pago
        wait.until(ExpectedConditions.visibilityOfElementLocated(
            By.cssSelector(".modal-overlay")
        ));

        // =====================================================================
        // PASO 4: Introducir datos de tarjeta RECHAZADA (iframe de Stripe)
        // =====================================================================
        // Esperar a que Stripe monte el elemento
        Thread.sleep(2000);
        
        // Stripe usa un iframe para el formulario de tarjeta
        WebElement stripeIframe = wait.until(
            ExpectedConditions.presenceOfElementLocated(
                By.cssSelector("#card-element iframe")
            )
        );
        
        // Cambiar al contexto del iframe de Stripe
        driver.switchTo().frame(stripeIframe);
        
        // Introducir número de tarjeta RECHAZADA
        WebElement inputTarjeta = wait.until(
            ExpectedConditions.elementToBeClickable(
                By.cssSelector("input[name='cardnumber']")
            )
        );
        inputTarjeta.sendKeys(REJECTED_CARD_NUMBER);
        
        // Introducir fecha de expiración
        WebElement inputExpiry = driver.findElement(
            By.cssSelector("input[name='exp-date']")
        );
        inputExpiry.sendKeys(CARD_EXPIRY);
        
        // Introducir CVC
        WebElement inputCvc = driver.findElement(
            By.cssSelector("input[name='cvc']")
        );
        inputCvc.sendKeys(CARD_CVC);
        
        // Introducir código postal (si está presente)
        try {
            WebElement inputPostal = driver.findElement(
                By.cssSelector("input[name='postal']")
            );
            inputPostal.sendKeys(CARD_POSTAL);
        } catch (Exception e) {
            // El campo postal puede no estar presente según configuración de Stripe
        }
        
        // Volver al contexto principal
        driver.switchTo().defaultContent();

        // =====================================================================
        // PASO 5: Intentar confirmar el pago (será rechazado)
        // =====================================================================
        WebElement botonPagar = driver.findElement(
            By.cssSelector(".modal-content .pay-btn")
        );
        botonPagar.click();

        // =====================================================================
        // VERIFICACIONES
        // =====================================================================
        
        // ASERCIÓN 1: Verificar mensaje de ERROR en la UI
        WebElement toastError = wait.until(
            ExpectedConditions.visibilityOfElementLocated(
                By.cssSelector(".toast-notification.error")
            )
        );
        assertTrue(toastError.isDisplayed(), 
            "Debería mostrarse el mensaje de error tras el pago rechazado");
        
        // Verificar que el toast contiene mensaje de error
        String mensajeError = toastError.getText();
        assertFalse(mensajeError.isEmpty(), 
            "El mensaje de error no debería estar vacío");

        // Esperar a que se procese (aunque falle, dar tiempo al sistema)
        Thread.sleep(3000);

        // ASERCIÓN 2: Verificar que NO se creó el QueueItem en la base de datos
        int cancionesClienteFinal = contarCancionesCliente();
        assertEquals(cancionesClienteInicial, cancionesClienteFinal, 
            "NO debería haberse añadido ninguna canción de cliente a la cola");
        
        int queueCountFinal = contarQueueItems();
        assertEquals(queueCountInicial, queueCountFinal, 
            "El número total de items en cola NO debería haber aumentado");

        // NOTA: La transacción de Stripe SÍ se crea al iniciar el proceso de pago,
        // pero con confirmed=false. Solo se marca como confirmed=true cuando el pago es exitoso.
        int transaccionesFinales = contarTransacciones();
        System.out.println("📊 Transacciones iniciales: " + transaccionesIniciales + 
                          ", finales: " + transaccionesFinales + " (se crea registro del intento)");
        
        // ASERCIÓN 3: Verificar que NO existe ninguna transacción CONFIRMADA
        boolean existeConfirmada = existeTransaccionConfirmada();
        assertFalse(existeConfirmada, 
            "NO debería existir ninguna transacción CONFIRMADA (confirmed debe ser false)");

        System.out.println("✅ TEST PASADO: Pago rechazado - Canción '" + nombreCancion + "' NO añadida a la cola (confirmed=false)");
    }

    // =========================================================================
    // MÉTODOS AUXILIARES (Acceso a BD con JDBC)
    // =========================================================================
    
    /**
     * Cuenta el número total de items en la cola del bar de prueba.
     */
    private int contarQueueItems() throws SQLException {
        String sql = "SELECT COUNT(*) FROM queue_items WHERE bar_email = ?";
        try (PreparedStatement stmt = dbConnection.prepareStatement(sql)) {
            stmt.setString(1, TEST_BAR_EMAIL);
            ResultSet rs = stmt.executeQuery();
            if (rs.next()) {
                return rs.getInt(1);
            }
        }
        return 0;
    }

    /**
     * Cuenta las canciones añadidas por clientes (pagadas).
     */
    private int contarCancionesCliente() throws SQLException {
        String sql = "SELECT COUNT(*) FROM queue_items WHERE bar_email = ? AND requested_by = 'CLIENT'";
        try (PreparedStatement stmt = dbConnection.prepareStatement(sql)) {
            stmt.setString(1, TEST_BAR_EMAIL);
            ResultSet rs = stmt.executeQuery();
            if (rs.next()) {
                return rs.getInt(1);
            }
        }
        return 0;
    }

    /**
     * Cuenta las transacciones de tipo SONG del bar de prueba.
     */
    private int contarTransacciones() throws SQLException {
        String sql = "SELECT COUNT(*) FROM stripe_transaction WHERE user_email = ? AND type = 'SONG'";
        try (PreparedStatement stmt = dbConnection.prepareStatement(sql)) {
            stmt.setString(1, TEST_BAR_EMAIL);
            ResultSet rs = stmt.executeQuery();
            if (rs.next()) {
                return rs.getInt(1);
            }
        }
        return 0;
    }

    /**
     * Verifica si existe al menos una transacción de tipo SONG CONFIRMADA.
     * El campo confirmed=true indica que el pago se completó exitosamente.
     */
    private boolean existeTransaccionConfirmada() throws SQLException {
        String sql = "SELECT COUNT(*) FROM stripe_transaction WHERE user_email = ? AND type = 'SONG' AND confirmed = true";
        try (PreparedStatement stmt = dbConnection.prepareStatement(sql)) {
            stmt.setString(1, TEST_BAR_EMAIL);
            ResultSet rs = stmt.executeQuery();
            if (rs.next()) {
                return rs.getInt(1) > 0;
            }
        }
        return false;
    }

    /**
     * Limpia los datos de prueba de la base de datos.
     */
    private void limpiarDatosDePrueba() throws SQLException {
        // Eliminar canciones del bar de prueba (todas, no solo de cliente)
        String sqlQueueAll = "DELETE FROM queue_items WHERE bar_email = ?";
        try (PreparedStatement stmt = dbConnection.prepareStatement(sqlQueueAll)) {
            stmt.setString(1, TEST_BAR_EMAIL);
            stmt.executeUpdate();
        }
        
        // Eliminar transacciones de tipo SONG del bar de prueba
        String sqlTx = "DELETE FROM stripe_transaction WHERE user_email = ? AND type = 'SONG'";
        try (PreparedStatement stmt = dbConnection.prepareStatement(sqlTx)) {
            stmt.setString(1, TEST_BAR_EMAIL);
            stmt.executeUpdate();
        }
        
        // Eliminar usuario de prueba
        String sqlUser = "DELETE FROM users WHERE email = ?";
        try (PreparedStatement stmt = dbConnection.prepareStatement(sqlUser)) {
            stmt.setString(1, TEST_BAR_EMAIL);
            stmt.executeUpdate();
        }
    }

    /**
     * Prepara el escenario inicial: crea el bar de prueba y su playlist activa.
     * El bar debe existir con credenciales de Spotify para que el cliente pueda buscar canciones.
     */
    private void prepararPlaylistDelBar() throws SQLException {
        // PASO 1: Crear el usuario del bar con credenciales de Spotify
        String sqlUser = "INSERT INTO users (email, pwd, bar_name, client_id, client_secret, active, subscription_type, subscription_end_date) " +
                         "VALUES (?, ?, ?, ?, ?, true, 'MONTHLY', DATE_ADD(NOW(), INTERVAL 1 MONTH))";
        try (PreparedStatement stmt = dbConnection.prepareStatement(sqlUser)) {
            stmt.setString(1, TEST_BAR_EMAIL);
            stmt.setString(2, "$2a$10$dummyHashedPasswordForTesting"); // Contraseña hasheada dummy
            stmt.setString(3, "Bar de Prueba Selenium");
            stmt.setString(4, SPOTIFY_CLIENT_ID);
            stmt.setString(5, SPOTIFY_CLIENT_SECRET);
            stmt.executeUpdate();
        }
        System.out.println("✅ Usuario del bar creado con credenciales de Spotify");
        
        // PASO 2: Crear canciones de ejemplo en la cola del bar
        String sql = "INSERT INTO queue_items (bar_email, title, artist, status, requested_by, priority, uri, album_art) VALUES (?, ?, ?, ?, 'BAR', 0, ?, 'https://via.placeholder.com/64')";
        
        // Canción 1: Reproduciéndose
        try (PreparedStatement stmt = dbConnection.prepareStatement(sql)) {
            stmt.setString(1, TEST_BAR_EMAIL);
            stmt.setString(2, "Una noche sin ti");
            stmt.setString(3, "Aitana");
            stmt.setString(4, "PLAYING");
            stmt.setString(5, "spotify:track:test1");
            stmt.executeUpdate();
        }
        
        // Canción 2: Pendiente
        try (PreparedStatement stmt = dbConnection.prepareStatement(sql)) {
            stmt.setString(1, TEST_BAR_EMAIL);
            stmt.setString(2, "Mucho mejor");
            stmt.setString(3, "Estopa");
            stmt.setString(4, "PENDING");
            stmt.setString(5, "spotify:track:test2");
            stmt.executeUpdate();
        }
        
        // Canción 3: Pendiente
        try (PreparedStatement stmt = dbConnection.prepareStatement(sql)) {
            stmt.setString(1, TEST_BAR_EMAIL);
            stmt.setString(2, "La Flaca");
            stmt.setString(3, "Jarabe de Palo");
            stmt.setString(4, "PENDING");
            stmt.setString(5, "spotify:track:test3");
            stmt.executeUpdate();
        }
    }
}
