package com.carbayo.gramola;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * Clase principal de la aplicación Gramola.
 * Punto de entrada de la aplicación Spring Boot.
 */
@SpringBootApplication
public class BackendApplication {

	/**
	 * Punto de entrada de la aplicación.
	 * Inicia el contexto de Spring Boot y todos los servicios configurados.
	 * @param args Argumentos de línea de comandos
	 */
	public static void main(String[] args) {
		SpringApplication.run(BackendApplication.class, args);
	}

}
