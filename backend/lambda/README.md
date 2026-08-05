# Buscador y comparador — guía de despliegue

## 1. Desplegar la función (AWS Lambda)

1. Consola de AWS → Lambda → **Crear función**
2. Runtime: **Node.js 20.x**
3. Sube `buscador-mercadolibre-lambda.js` como `index.js`
4. En **Configuración → Variables de entorno**, agrega:
   - `ML_SITE` = `MLA` (o el código de tu país)
5. Guarda.

## 2. Exponerla como URL (API Gateway)

1. Lambda → tu función → **Agregar disparador** → **API Gateway**
2. Tipo: **HTTP API** (más barata que REST API)
3. Seguridad: abierta por ahora (la afinamos después)
4. Copia la URL que te da, algo como:
   `https://abc123.execute-api.us-east-1.amazonaws.com/default/buscador-mercadolibre`

## 3. Probarla

Desde el navegador o Postman:
```
https://TU-URL-AQUI/default/buscador-mercadolibre?q=audifonos
```
Deberías recibir un JSON con la lista de productos ya ordenados por precio.

## 4. Conectar con el frontend (tucompara-mockup.html)

Ya está hecho en el código — el mockup tiene `buscarProductos()` y `renderTicket()`
conectadas al botón "COMPARAR" y a la tecla Enter, con estado de "BUSCANDO…" y
manejo de error. Lo único que falta es pegar la URL real una vez desplegado el
Lambda: en `frontend/tucompara-mockup.html`, buscá la constante

```javascript
const API_URL = ""; // pegar acá la URL de API Gateway
```

y completala con la URL del paso 2. Mientras esté vacía, la búsqueda muestra un
aviso en el ticket en vez de fallar en silencio.

## 5. Siguiente API a sumar

Una vez esto funcione con MercadoLibre, se agrega Amazon como una segunda fuente:
mismo patrón, otra función Lambda, y el frontend simplemente junta ambos arrays
de resultados antes de ordenarlos por precio. Amazon Product Advertising API
requiere que tu cuenta de afiliado ya tenga ventas registradas para darte acceso,
así que MercadoLibre es el punto de partida correcto.
