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

En el `<script>` del mockup, reemplaza el botón "COMPARAR" fijo por esta llamada real:

```javascript
const API_URL = "https://TU-URL-AQUI/default/buscador-mercadolibre";

async function buscarProductos(query) {
  const res = await fetch(`${API_URL}?q=${encodeURIComponent(query)}`);
  const data = await res.json();
  return data.results;
}

document.querySelector('.search-row button').addEventListener('click', async () => {
  const query = document.querySelector('.search-row input').value;
  const productos = await buscarProductos(query);
  renderTicket(productos); // función que pinta los resultados en el .ticket
});
```

La función `renderTicket` es la que arma dinámicamente las filas de la tarjeta —
te la escribo apenas confirmes que el endpoint ya te está devolviendo datos reales,
para que la conectemos directo a la estructura HTML que ya existe en el mockup.

## 5. Siguiente API a sumar

Una vez esto funcione con MercadoLibre, se agrega Amazon como una segunda fuente:
mismo patrón, otra función Lambda, y el frontend simplemente junta ambos arrays
de resultados antes de ordenarlos por precio. Amazon Product Advertising API
requiere que tu cuenta de afiliado ya tenga ventas registradas para darte acceso,
así que MercadoLibre es el punto de partida correcto.
