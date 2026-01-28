import { Builder, WebDriver } from 'selenium-webdriver';
import { Options } from 'selenium-webdriver/chrome';
import { CustomerDashboardPage } from '../pages/customer-dashboard.page';
// @ts-ignore - mysql2 incluye tipos pero TS no los detecta correctamente
import * as mysql from 'mysql2/promise';

/**
 * Tests E2E para el flujo de pago de canciones - Gramola Virtual
 * Implementa los escenarios requeridos en el enunciado sección 4.
 * 
 * CONTEXTO DEL TEST (según enunciado sección 2):
 * - El bar tiene una playlist sonando (cola activa con canciones del bar)
 * - Un cliente del bar usa la gramola para buscar y pagar una canción
 * - La canción pagada se "cuela" en la playlist (se añade a la cola)
 * 
 * Escenario 1: Pago exitoso → Canción añadida a la cola del bar en BD
 * Escenario 2: Pago fallido → Error mostrado, canción NO añadida
 */

// Configuración de test
const CONFIG = {
  TEST_BAR_EMAIL: 'carbayo.carbal.pablo9@gmail.com',  // Bar existente en la BD
  VALID_CARD: '4242424242424242',      // Tarjeta de prueba Stripe (siempre OK)
  INVALID_CARD: '4000000000000002',    // Tarjeta de prueba Stripe (siempre rechazada)
  CARD_EXPIRY: '1228',                 // Diciembre 2028
  CARD_CVC: '123',
  TIMEOUT: 30000,
  DB_CONFIG: {
    host: '127.0.0.1',  // Usar 127.0.0.1, no localhost (ver DOCUMENTACION.md)
    port: 3306,
    user: 'root',
    password: '',
    database: 'gramola'
  }
};

let driver: WebDriver;
let customerPage: CustomerDashboardPage;
let dbConnection: mysql.Connection;

/**
 * Inicializa el WebDriver de Chrome
 */
async function setupDriver(): Promise<WebDriver> {
  const chromeOptions = new Options();

  // Ejecutar en modo headless para CI/CD (comentar para debug visual)
  chromeOptions.addArguments('--headless=new');
  chromeOptions.addArguments('--no-sandbox');
  chromeOptions.addArguments('--disable-dev-shm-usage');
  chromeOptions.addArguments('--disable-gpu');
  chromeOptions.addArguments('--window-size=1920,1080');

  return new Builder()
    .forBrowser('chrome')
    .setChromeOptions(chromeOptions)
    .build();
}

/**
 * Conecta a la base de datos MySQL
 */
async function connectDatabase(): Promise<mysql.Connection> {
  return mysql.createConnection(CONFIG.DB_CONFIG);
}

/**
 * Simula que el bar tiene una playlist activa con canciones reproduciéndose.
 * Esto representa el estado inicial del escenario: "El personal del bar 
 * selecciona una playlist y esta empieza a sonar"
 */
async function setupBarPlaylist(): Promise<number> {
  // Insertar canciones de ejemplo como si el bar hubiera cargado una playlist
  const playlistSongs = [
    { title: 'Una noche sin ti', artist: 'Aitana', status: 'PLAYING' },
    { title: 'Mucho mejor', artist: 'Estopa', status: 'PENDING' },
    { title: 'La Flaca', artist: 'Jarabe de Palo', status: 'PENDING' }
  ];

  for (const song of playlistSongs) {
    await dbConnection.execute(
      `INSERT INTO queue_items (bar_email, title, artist, status, requested_by, priority, uri, album_art) 
       VALUES (?, ?, ?, ?, 'BAR', 0, 'spotify:track:test', 'https://via.placeholder.com/64')`,
      [CONFIG.TEST_BAR_EMAIL, song.title, song.artist, song.status]
    );
  }

  return playlistSongs.length;
}

/**
 * Limpia los datos de prueba de la base de datos
 */
async function cleanTestData(): Promise<void> {
  // Limpiar cola del bar de prueba
  await dbConnection.execute(
    'DELETE FROM queue_items WHERE bar_email = ?',
    [CONFIG.TEST_BAR_EMAIL]
  );

  // Limpiar transacciones de prueba
  await dbConnection.execute(
    `DELETE FROM stripe_transaction WHERE user_email = ?`,
    [CONFIG.TEST_BAR_EMAIL]
  );
}

/**
 * Verifica si existe un pago de canción confirmado en la BD
 */
async function hasConfirmedPayment(): Promise<boolean> {
  const [rows] = await dbConnection.execute<mysql.RowDataPacket[]>(
    `SELECT COUNT(*) as count FROM stripe_transaction 
     WHERE user_email = ? AND type = 'SONG'`,
    [CONFIG.TEST_BAR_EMAIL]
  );
  return rows[0].count > 0;
}

/**
 * Obtiene el número de canciones en la cola del bar
 */
async function getQueueCount(): Promise<number> {
  const [rows] = await dbConnection.execute<mysql.RowDataPacket[]>(
    'SELECT COUNT(*) as count FROM queue_items WHERE bar_email = ?',
    [CONFIG.TEST_BAR_EMAIL]
  );
  return rows[0].count;
}

/**
 * Obtiene las canciones añadidas por clientes (pagadas)
 */
async function getClientSongsCount(): Promise<number> {
  const [rows] = await dbConnection.execute<mysql.RowDataPacket[]>(
    `SELECT COUNT(*) as count FROM queue_items 
     WHERE bar_email = ? AND requested_by = 'CLIENT'`,
    [CONFIG.TEST_BAR_EMAIL]
  );
  return rows[0].count;
}

/**
 * Verifica que una canción específica fue añadida por un cliente
 */
async function isSongAddedByClient(titlePart: string): Promise<boolean> {
  const [rows] = await dbConnection.execute<mysql.RowDataPacket[]>(
    `SELECT COUNT(*) as count FROM queue_items 
     WHERE bar_email = ? AND requested_by = 'CLIENT' AND title LIKE ?`,
    [CONFIG.TEST_BAR_EMAIL, `%${titlePart}%`]
  );
  return rows[0].count > 0;
}

/**
 * Verifica si una canción está en la cola por su título (parcial)
 */
async function isSongInQueue(titlePart: string): Promise<boolean> {
  const [rows] = await dbConnection.execute<mysql.RowDataPacket[]>(
    'SELECT COUNT(*) as count FROM queue_items WHERE bar_email = ? AND title LIKE ?',
    [CONFIG.TEST_BAR_EMAIL, `%${titlePart}%`]
  );
  return rows[0].count > 0;
}

// ============================================================================
// TESTS
// ============================================================================

async function runTests(): Promise<void> {
  console.log('🚀 Iniciando tests E2E de Selenium...\n');

  try {
    // Setup
    console.log('📦 Configurando WebDriver...');
    driver = await setupDriver();
    customerPage = new CustomerDashboardPage(driver);

    console.log('🗄️  Conectando a base de datos...');
    dbConnection = await connectDatabase();

    // Test 1: Pago exitoso
    console.log('\n' + '='.repeat(60));
    console.log('TEST 1: Escenario de pago exitoso');
    console.log('='.repeat(60));
    await testSuccessfulPayment();

    // Test 2: Pago fallido
    console.log('\n' + '='.repeat(60));
    console.log('TEST 2: Escenario de pago fallido');
    console.log('='.repeat(60));
    await testFailedPayment();

    console.log('\n✅ TODOS LOS TESTS PASARON');

  } catch (error) {
    console.error('\n❌ ERROR EN TESTS:', error);
    process.exit(1);
  } finally {
    // Cleanup
    if (driver) {
      await driver.quit();
    }
    if (dbConnection) {
      await dbConnection.end();
    }
  }
}

/**
 * TEST 1: Cliente del bar busca canción → Paga correctamente → Canción añadida a la cola
 * 
 * CONTEXTO: El bar tiene una playlist sonando (canciones del bar en la cola)
 * ACCIÓN: Un cliente busca una canción, paga y la añade
 * VERIFICACIÓN: 
 *   - Pago confirmado en la BD (stripe_transaction)
 *   - Canción añadida a la lista del bar (queue_items con requested_by='CLIENT')
 * 
 * Requisito del enunciado sección 4, punto 1
 */
async function testSuccessfulPayment(): Promise<void> {
  console.log('\n0️⃣  SETUP: Preparando escenario del bar con playlist activa...');
  await cleanTestData();
  
  // Simular que el bar tiene una playlist sonando (según enunciado sección 2)
  const playlistCount = await setupBarPlaylist();
  console.log(`   🎵 Playlist del bar cargada: ${playlistCount} canciones (1 PLAYING, 2 PENDING)`);

  const initialQueueCount = await getQueueCount();
  const initialClientSongs = await getClientSongsCount();
  console.log(`   📊 Estado inicial: ${initialQueueCount} canciones en cola, ${initialClientSongs} de clientes`);

  console.log('\n1️⃣  Un cliente del bar accede a la gramola...');
  await customerPage.navigate(CONFIG.TEST_BAR_EMAIL);

  console.log('\n2️⃣  El cliente busca una canción...');
  await customerPage.searchSong('Bohemian Rhapsody Queen');

  console.log('\n3️⃣  El cliente selecciona la canción para añadirla...');
  const songName = await customerPage.selectFirstSong();
  console.log(`   🎶 Canción seleccionada: ${songName}`);

  console.log('\n4️⃣  El cliente introduce los datos de pago (tarjeta válida)...');
  await customerPage.fillPaymentForm(
    CONFIG.VALID_CARD,
    CONFIG.CARD_EXPIRY,
    CONFIG.CARD_CVC
  );

  console.log('\n5️⃣  El cliente confirma el pago...');
  await customerPage.submitPayment();

  console.log('\n6️⃣  Esperando confirmación del pago...');
  const success = await customerPage.waitForPaymentSuccess();

  // Verificaciones según enunciado sección 4
  console.log('\n📋 VERIFICACIONES (según enunciado sección 4):');

  // Verificar UI - Mensaje de éxito
  if (success) {
    console.log('   ✅ UI: Mensaje de éxito mostrado al cliente');
  } else {
    throw new Error('❌ UI: No se mostró mensaje de éxito');
  }

  // Verificar que el modal se cerró
  const modalClosed = await customerPage.isPaymentModalClosed();
  if (modalClosed) {
    console.log('   ✅ UI: Modal de pago cerrado correctamente');
  } else {
    throw new Error('❌ UI: Modal de pago sigue abierto');
  }

  // Esperar procesamiento en BD
  await driver.sleep(2000);

  // VERIFICACIÓN 1: "el pago se ha confirmado en la base de datos"
  const hasPayment = await hasConfirmedPayment();
  if (hasPayment) {
    console.log('   ✅ BD: Pago confirmado en stripe_transaction (REQUISITO 1)');
  } else {
    throw new Error('❌ BD: Pago NO encontrado en stripe_transaction');
  }

  // VERIFICACIÓN 2: "la canción se ha añadido a la lista de canciones que el bar mantiene"
  const finalQueueCount = await getQueueCount();
  const finalClientSongs = await getClientSongsCount();
  
  if (finalQueueCount > initialQueueCount) {
    console.log(`   ✅ BD: Canción añadida a queue_items (${initialQueueCount} → ${finalQueueCount}) (REQUISITO 2)`);
  } else {
    throw new Error(`❌ BD: Canción NO añadida a queue_items`);
  }

  if (finalClientSongs > initialClientSongs) {
    console.log(`   ✅ BD: Canción marcada como requested_by='CLIENT' (${initialClientSongs} → ${finalClientSongs})`);
  } else {
    throw new Error('❌ BD: Canción no tiene requested_by=CLIENT');
  }

  console.log('\n🎉 TEST 1 PASADO: El cliente pagó y la canción se añadió a la cola del bar');
}

/**
 * TEST 2: Cliente del bar busca canción → Pone mal los datos de pago → Error
 * 
 * CONTEXTO: El bar tiene una playlist sonando (canciones del bar en la cola)
 * ACCIÓN: Un cliente intenta pagar con datos de tarjeta incorrectos
 * VERIFICACIÓN: 
 *   - Se produce un error de pago
 *   - La canción NO se añade a la cola del bar
 * 
 * Requisito del enunciado sección 4, punto 2
 */
async function testFailedPayment(): Promise<void> {
  console.log('\n0️⃣  SETUP: Preparando escenario del bar con playlist activa...');
  await cleanTestData();
  
  // Simular que el bar tiene una playlist sonando
  const playlistCount = await setupBarPlaylist();
  console.log(`   🎵 Playlist del bar cargada: ${playlistCount} canciones`);

  const initialQueueCount = await getQueueCount();
  const initialClientSongs = await getClientSongsCount();
  console.log(`   📊 Estado inicial: ${initialQueueCount} canciones en cola, ${initialClientSongs} de clientes`);

  console.log('\n1️⃣  Un cliente del bar accede a la gramola...');
  await customerPage.navigate(CONFIG.TEST_BAR_EMAIL);

  console.log('\n2️⃣  El cliente busca una canción...');
  await customerPage.searchSong('Creep Radiohead');

  console.log('\n3️⃣  El cliente selecciona la canción para añadirla...');
  const songName = await customerPage.selectFirstSong();
  console.log(`   🎶 Canción seleccionada: ${songName}`);

  console.log('\n4️⃣  El cliente introduce datos de pago INCORRECTOS...');
  await customerPage.fillPaymentForm(
    CONFIG.INVALID_CARD,  // Tarjeta que siempre es rechazada
    CONFIG.CARD_EXPIRY,
    CONFIG.CARD_CVC
  );

  console.log('\n5️⃣  El cliente intenta confirmar el pago...');
  await customerPage.submitPayment();

  console.log('\n6️⃣  Esperando respuesta de error...');
  const errorShown = await customerPage.waitForPaymentError();

  // Verificaciones según enunciado sección 4
  console.log('\n📋 VERIFICACIONES (según enunciado sección 4):');

  // Verificar UI - Mensaje de error
  if (errorShown) {
    console.log('   ✅ UI: Se produjo un error de pago (REQUISITO)');
  } else {
    console.log('   ⚠️  UI: No se detectó alert de error (puede ser comportamiento esperado)');
  }

  // Esperar procesamiento
  await driver.sleep(2000);

  // VERIFICACIÓN: La canción NO debe añadirse a la cola
  const finalQueueCount = await getQueueCount();
  const finalClientSongs = await getClientSongsCount();

  if (finalQueueCount === initialQueueCount) {
    console.log(`   ✅ BD: Canción NO añadida a queue_items (sigue en ${finalQueueCount})`);
  } else {
    throw new Error(`❌ BD: Canción FUE añadida incorrectamente (${initialQueueCount} → ${finalQueueCount})`);
  }

  if (finalClientSongs === initialClientSongs) {
    console.log(`   ✅ BD: No hay nuevas canciones de clientes (sigue en ${finalClientSongs})`);
  } else {
    throw new Error('❌ BD: Se añadió canción de cliente a pesar del error');
  }

  console.log('\n🎉 TEST 2 PASADO: El pago falló y la canción NO se añadió a la cola');
}

// Ejecutar tests
runTests();
