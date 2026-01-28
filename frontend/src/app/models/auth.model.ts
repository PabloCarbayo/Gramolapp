/**
 * Respuesta del endpoint de login.
 * Contiene los datos del bar autenticado para almacenar en sesión.
 */
export interface LoginResponse {
    /** Email del bar (identificador único) */
    email: string;
    /** Nombre comercial del bar */
    barName: string;
    /** Client ID de Spotify para autenticación OAuth */
    clientId: string;
    /** Mensaje de confirmación del servidor */
    message: string;
    /** Firma del propietario en formato Base64 (opcional) */
    signature?: string;
}

/**
 * Usuario actual almacenado en localStorage.
 * Subconjunto de LoginResponse para uso en la aplicación.
 */
export interface CurrentUser {
    /** Email del bar (identificador único) */
    email: string;
    /** Nombre comercial del bar */
    barName?: string;
    /** Client ID de Spotify */
    clientId?: string;
    /** Firma del propietario en Base64 */
    signature?: string;
}

/**
 * Estructura de error de autenticación.
 * Devuelto por el backend cuando falla login/registro.
 */
export interface AuthError {
    /** Código o tipo de error */
    error: string;
    /** Mensaje descriptivo del error */
    message?: string;
}
