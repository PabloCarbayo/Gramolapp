import { By, WebDriver, until, WebElement } from 'selenium-webdriver';

/**
 * Page Object para el Customer Dashboard.
 * Encapsula la interacción con elementos de la página siguiendo el patrón Page Object.
 */
export class CustomerDashboardPage {
  private readonly TIMEOUT = 30000;  // 30 segundos para operaciones de Stripe

  constructor(private driver: WebDriver) {}

  /**
   * Navega al dashboard del cliente para un bar específico
   * @param barEmail - Email del bar
   */
  async navigate(barEmail: string): Promise<void> {
    // IMPORTANTE: Usar 127.0.0.1, no localhost (ver DOCUMENTACION.md para detalles sobre Spotify OAuth)
    await this.driver.get(`http://127.0.0.1:4200/customer-dashboard/${encodeURIComponent(barEmail)}`);
    await this.driver.wait(
      until.elementLocated(By.css('.customer-dashboard')),
      this.TIMEOUT,
      'Customer dashboard no cargó a tiempo'
    );
  }

  /**
   * Busca una canción en Spotify
   * @param query - Término de búsqueda
   */
  async searchSong(query: string): Promise<void> {
    const searchInput = await this.driver.wait(
      until.elementLocated(By.css('.search-section input[type="text"]')),
      this.TIMEOUT
    );
    await searchInput.clear();
    await searchInput.sendKeys(query);

    const searchButton = await this.driver.findElement(
      By.css('.search-section button')
    );
    await searchButton.click();

    // Esperar a que aparezcan resultados
    await this.driver.wait(
      until.elementLocated(By.css('.search-results .track-item')),
      this.TIMEOUT,
      'No se encontraron resultados de búsqueda'
    );
  }

  /**
   * Selecciona la primera canción de los resultados y abre el modal de pago
   */
  async selectFirstSong(): Promise<string> {
    const firstTrack = await this.driver.findElement(
      By.css('.search-results .track-item:first-child')
    );

    // Obtener nombre de la canción para verificación
    const songName = await firstTrack.findElement(By.css('h3')).getText();

    // Click en el botón "Añadir"
    const addButton = await firstTrack.findElement(By.css('button'));
    await addButton.click();

    // Esperar a que aparezca el modal de pago
    await this.driver.wait(
      until.elementLocated(By.css('.modal-overlay')),
      this.TIMEOUT,
      'Modal de pago no apareció'
    );

    return songName;
  }

  /**
   * Rellena el formulario de pago con Stripe
   * @param cardNumber - Número de tarjeta
   * @param expiry - Fecha de expiración (MMYY)
   * @param cvc - Código CVC
   * @param postalCode - Código postal (opcional, por defecto 28001)
   */
  async fillPaymentForm(cardNumber: string, expiry: string, cvc: string, postalCode: string = '28001'): Promise<void> {
    // Esperar a que Stripe monte el elemento
    await this.driver.sleep(2000);

    // Stripe usa iframes, necesitamos cambiar al contexto del iframe
    const stripeFrame = await this.driver.wait(
      until.elementLocated(By.css('#card-element iframe')),
      this.TIMEOUT,
      'Iframe de Stripe no encontrado'
    );

    await this.driver.switchTo().frame(stripeFrame);

    // Rellenar número de tarjeta
    const cardInput = await this.driver.wait(
      until.elementLocated(By.css('input[name="cardnumber"]')),
      this.TIMEOUT
    );
    await cardInput.sendKeys(cardNumber);

    // Rellenar fecha de expiración
    const expiryInput = await this.driver.findElement(By.css('input[name="exp-date"]'));
    await expiryInput.sendKeys(expiry);

    // Rellenar CVC
    const cvcInput = await this.driver.findElement(By.css('input[name="cvc"]'));
    await cvcInput.sendKeys(cvc);

    // Rellenar código postal (Stripe lo requiere en algunos casos)
    try {
      const postalInput = await this.driver.findElement(By.css('input[name="postal"]'));
      await postalInput.sendKeys(postalCode);
    } catch {
      // Algunos elementos de Stripe no tienen campo postal separado
      console.log('   ℹ️  Campo postal no encontrado (puede estar integrado)');
    }

    // Volver al contexto principal
    await this.driver.switchTo().defaultContent();
  }

  /**
   * Hace clic en el botón de pagar
   */
  async submitPayment(): Promise<void> {
    const payButton = await this.driver.findElement(By.css('.modal-content .pay-btn'));
    await payButton.click();
  }

  /**
   * Espera a que aparezca cualquier alert y devuelve su contenido
   * @returns objeto con success (boolean) y message (string)
   */
  async waitForAlert(): Promise<{ success: boolean; message: string }> {
    try {
      await this.driver.wait(until.alertIsPresent(), this.TIMEOUT);
      const alert = await this.driver.switchTo().alert();
      const alertText = await alert.getText();
      console.log(`   📢 Alert recibido: "${alertText}"`);
      await alert.accept();

      const success = alertText.toLowerCase().includes('exitoso') || 
                      alertText.toLowerCase().includes('éxito') ||
                      alertText.toLowerCase().includes('añadida');
      return { success, message: alertText };
    } catch (e) {
      console.log('   ⚠️  No se detectó ningún alert');
      return { success: false, message: 'No alert detected' };
    }
  }

  /**
   * Espera a que aparezca el mensaje de éxito (alert)
   * @returns true si el pago fue exitoso
   */
  async waitForPaymentSuccess(): Promise<boolean> {
    const result = await this.waitForAlert();
    return result.success;
  }

  /**
   * Espera a que aparezca un mensaje de error
   * @returns true si hubo error en el pago
   */
  async waitForPaymentError(): Promise<boolean> {
    const result = await this.waitForAlert();
    return !result.success && result.message !== 'No alert detected';
  }

  /**
   * Verifica si el modal de pago está cerrado
   */
  async isPaymentModalClosed(): Promise<boolean> {
    const modals = await this.driver.findElements(By.css('.modal-overlay'));
    return modals.length === 0;
  }

  /**
   * Obtiene el número de items en la cola
   */
  async getQueueItemCount(): Promise<number> {
    const items = await this.driver.findElements(By.css('.queue-list .queue-item'));
    return items.length;
  }

  /**
   * Obtiene los títulos de las canciones en la cola
   */
  async getQueueSongTitles(): Promise<string[]> {
    const items = await this.driver.findElements(By.css('.queue-list .queue-item'));
    const titles: string[] = [];

    for (const item of items) {
      try {
        const title = await item.findElement(By.css('.song-info h3')).getText();
        titles.push(title);
      } catch {
        // Item sin título, ignorar
      }
    }

    return titles;
  }

  /**
   * Espera a que la cola se actualice con una nueva canción
   * @param expectedCount - Número esperado de items
   */
  async waitForQueueUpdate(expectedCount: number): Promise<boolean> {
    try {
      await this.driver.wait(async () => {
        const count = await this.getQueueItemCount();
        return count >= expectedCount;
      }, this.TIMEOUT);
      return true;
    } catch {
      return false;
    }
  }
}
