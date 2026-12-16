# Hannover Bebidas · Neon Commerce

Web app mobile-first con Next.js, React, Zustand y Motion. Catálogo y pedidos de demostración.

```sh
npm ci
npm run dev
```

Abrir http://localhost:3000. Requiere Node.js 20.9 o superior. Se utiliza npm y `package-lock.json` para reproducir la instalación. Las fuentes están servidas localmente mediante Fontsource y next/font/local.

```sh
npm run typecheck
npm run build
npm start
```

La auditoría, dirección creativa y alcance están en [docs/HANNOVER-V2.md](docs/HANNOVER-V2.md). Capturas originales en `docs/v1/`; capturas de la nueva experiencia en `docs/v2/`. El estado del carrito se guarda en localStorage; no existe integración de pagos ni envío de pedidos reales.
