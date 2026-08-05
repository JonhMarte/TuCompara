# TúCompara

Web de comparación de precios (Amazon, MercadoLibre, AliExpress) con
modelo de afiliados, para compra minorista y mayorista.

## Estructura del repo

```
tucompara/
├── frontend/           mockup HTML del sitio (buscador, comparador, ring animado)
├── backend/lambda/      función que consulta la API de MercadoLibre
├── automation/n8n/      workflows de aprobación por Telegram antes de publicar
└── docs/                notas y decisiones de producto
```

## Estado actual

- [x] Mockup del frontend con buscador, comparador y sección mayoreo
- [x] Función Lambda: búsqueda en MercadoLibre, normalización de resultados
- [x] Workflows n8n: aprobación de contenido por Telegram antes de publicar
- [x] Frontend listo para consumir el Lambda real (falta desplegar y pegar la URL — ver `backend/lambda/README.md`)
- [ ] Generador de imagen-anuncio automático
- [ ] Generador de video-anuncio por plantilla
- [ ] Estructura de categorías y subcategorías
- [ ] Aprobación de acceso: Amazon PA-API, Meta Business API, TikTok for Business

## Cómo correr cada parte

Ver el `README.md` dentro de cada carpeta (`backend/lambda/README.md`,
`automation/n8n/README.md`) para instrucciones de despliegue paso a paso.

## Contexto para Claude Code

Este repo tiene un `CLAUDE.md` en la raíz — Claude Code lo lee automáticamente
al arrancar una sesión, así que no hace falta explicarle el proyecto de nuevo
cada vez.
