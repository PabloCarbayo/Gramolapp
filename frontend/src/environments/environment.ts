export const environment = {
  production: false,

  // API URLs
  apiUrl: 'http://127.0.0.1:8080',
  spotifyApiUrl: 'https://api.spotify.com/v1',

  // Spotify OAuth
  spotifyRedirectUri: 'http://127.0.0.1:4200/callback',

  // Stripe
  stripePublicKey: 'pk_test_51SIV1j0Op3tHBSoLMp0bkfCdzgrL8EJ5BN0p5uygmGd6wPylMTRM3jCdV5YnafbHKj3BX7uBngFie8oNQMAJdjyW00P0gQ9vWO',

  // App Config
  queueRefreshIntervalMs: 10000
};
