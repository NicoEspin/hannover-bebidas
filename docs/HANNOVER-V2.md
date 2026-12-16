# Hannover Neon Commerce

## Auditoría V1

Una ruta Next.js (`app/page.tsx`) contiene cuatro pantallas controladas por estado local: home, promociones, catálogo y carrito. `components/hannover-shop.tsx` concentra la interfaz. Tailwind 4 y CSS global; React 19, Next 16, lucide-react y Motion. El carrito usa Zustand persistido en localStorage (`hannover-demo-cart`). Ocho productos y dos promociones simulados en `lib/shop-data.ts`; `lib/order-adapter.ts` genera una referencia local sin transmitir pedidos. Fotografías externas de Unsplash; logo y campaña locales. No hay backend comercial, pagos ni stock en tiempo real. No se encontró repositorio Git en el directorio entregado.

Problemas: hero introductorio que desplaza la compra fuera de la primera pantalla; campaña sobredimensionada; logo pequeño con margen negro incorporado en el archivo; bordes de 3–7 px inconsistentes con la referencia; precios, formatos y avisos demasiado pequeños; amarillo dominante en navegación y compra; iconos de categorías hechos con caracteres; navegación desktop que convierte el producto en una web convencional; botón de ubicación sin comportamiento; búsqueda que cambia de pantalla al recibir foco; diálogos sin gestión del foco.

Se recibió una imagen adjunta, usada como referencia visual. El código y CSS originales se preservan en `docs/v1/`. Las capturas de navegador se guardan en ese directorio antes de cambiar la interfaz.

## Dirección

Home: cabecera → búsqueda → campaña compacta → categorías → selección → combos → entrega. En móvil, cuatro destinos persistentes en la base. En desktop, contenido centrado y navegación superior, conservando la misma jerarquía comercial.

Paleta: negro #09090B, superficie #16161A, elevada #222228, blanco #F7F7F8, secundario #A1A1AA; magenta #FF278A para selección; cian #24CBE5, amarillo #F9DF35 y violeta #873CF5 para categorías y campaña. Acciones principales blancas. Radios de 12, 16 y 20 px. Espaciado de 4, 8, 12, 16, 24, 32 y 48 px.

Geist para navegación, lectura, precios y el titular de campaña en peso 850; Anton para la cartelería de combos y promociones. Ambas fuentes se sirven localmente mediante Fontsource y next/font/local; la V1 recurría a fuentes de sistema por errores al descargar Google Fonts. El vidrio acanalado se construye con gradientes CSS estáticos, sin animar filtros. La campaña concentra el gesto de marca; el resto prioriza lectura y compra. En la selección de inicio se resumen las tarjetas a imagen, nombre y compra; marca y formato siguen disponibles en catálogo y detalle.

## Motion

Motion, ya presente en V1, evita sumar otro motor. Tiempos, curva y resortes centralizados en `lib/motion-tokens.ts`. Transiciones de vista breves; indicador de navegación compartido; contador con resorte; campaña por gesto horizontal y controles explícitos; tarjetas con respuesta de presión; detalle como bottom sheet con resorte y arrastre hacia abajo desde su tirador; toast de confirmación. MotionConfig y CSS respetan movimiento reducido. Los banners avanzan automáticamente cada 5 segundos en bucle (último → primero). El indicador activo se llena con el mismo reloj del avance. Elegir un banner o deslizar reinicia su tiempo. El control de pausa manual se retiró a pedido del usuario; al ocultar la pestaña se conserva el progreso y se suspende el reloj. Los diálogos contienen el foco, bloquean el fondo y el scroll y se cierran con Escape; al cerrar restauran el foco al disparador.

## Alcance comercial

Se conservan productos, precios demo, categorías, filtros por marca/formato/disponibilidad, validación 18+, cantidades, eliminación, persistencia del carrito y simulación de pedido. La app no habilita compras reales. El logo disponible es un PNG de baja resolución con fondo negro; se presenta recortando sus márgenes mediante CSS y mezcla de pantalla, sin inventar un logo nuevo.

## Verificación

- `npm run typecheck`: correcto. Se eliminó `ignoreBuildErrors` de Next para exigir el chequeo de tipos durante la compilación.
- `npm run build`: compilación de producción y prerender correctos. La revisión final se realiza contra `next start` en http://localhost:3000.
- Chrome real: Inicio, Promos, Catálogo, carrito vacío/con productos, detalle y confirmación de edad.
- Búsqueda desde Inicio conserva el foco al entrar al catálogo; búsqueda sin coincidencias y recuperación del listado.
- Filtro Monster: 1 producto; formato 473 ml: 3; disponibles: 7; listado completo: 8.
- 2 unidades de Cola Original: total $6.380; se conserva al recargar; revisión y simulación generan referencia DEMO sin enviar pedidos.
- Validación de edad: cancelar conserva el carrito; aceptar agrega el producto. Modificar IPA a 2 unidades da $4.900; eliminarla devuelve el estado vacío.
- Shift+Tab recorre el diálogo sin escapar; Escape cierra y restaura foco. Arrastrar el tirador hacia abajo cierra el detalle.
- Viewports 320×740, 390×844, 768×1024 y 1440×1000: sin desbordamiento horizontal. Capturas en `docs/v2/`.

Se estandarizó la instalación en npm con `package-lock.json`, porque el shim de pnpm configurado originalmente no arrancaba. No se agregaron motores de animación ni servicios externos. La comprobación de movimiento reducido se realizó sobre la implementación de MotionConfig y la media query; no se cambió la preferencia del sistema del usuario. No se realizaron pruebas físicas en iOS/Android.


Actualización de carrusel: verificado en Chrome el ciclo primero → segundo → primero, la pausa durante más de 5 segundos sin avance ni cambios del indicador, la reanudación y el reinicio manual del progreso a cero. Build de producción correcto. Captura: `docs/v2/campaign-autoplay.jpg`.
