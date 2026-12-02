/*
OBJETIVO:
Centralizar la configuración de los servicios externos.

URL BASE DEL MÓDULO 1:
*/

export const AUTH_BASE_URL = '';

/*
MODO SIMULADO (temporal, mientras no haya servidor del Módulo 1):
- true  -> auth-simulado.js responde dentro del navegador como lo haría M1.
           Usuario de prueba: demo@wallet.local / demo1234
- false -> se conecta de verdad a AUTH_BASE_URL.
Cambiar a false en cuanto M1 confirme la URL y habilite CORS.
*/
export const AUTH_SIMULADO = true;