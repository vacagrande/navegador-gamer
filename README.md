# Navegador Gamer

Navegador GPS personal (PWA) con mapas en estilo videojuego: Mundo de bloques, Cyberpunk y Frontera salvaje.
Mapas © OpenStreetMap (OpenFreeMap), rutas Valhalla (FOSSGIS), búsqueda Photon (komoot).

- Abrir en Safari del iPhone → Compartir → Añadir a pantalla de inicio.
- Modo simulación para probar sin manejar: `?sim=1&speed=25`.
- Pruebas: `node --test "tests/*.test.js"`.

## App de iPhone (nativa)

La carpeta `ios/` es una app de iPhone que lleva dentro este mismo mapa, con GPS, voz y
pantalla encendida nativos: sigue guiando con la pantalla bloqueada o con otra app abierta,
y baja el volumen de la música al hablar.

Instalarla en tu iPhone (la primera vez):

1. Conecta el iPhone al Mac con el cable, desbloquéalo y toca «Confiar».
2. En el iPhone: Ajustes › Privacidad y seguridad › Modo de desarrollador → activar (se reinicia).
3. Doble clic en `abrir_app_iphone.command` (abre Xcode).
4. Arriba en Xcode elige tu iPhone como destino y pulsa ▶︎ (Run).
5. Si el iPhone dice «desarrollador no fiable»: Ajustes › General › VPN y gestión de dispositivos → confiar.

Con una cuenta de Apple gratuita la app caduca a los 7 días: repite el paso 4.
Si cambias el mapa (carpetas `js/`, `css/`), vuelve a pulsar ▶︎ para meter la versión nueva en la app.
