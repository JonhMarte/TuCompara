/**
 * Lambda: buscador-mercadolibre
 * ------------------------------------------------------------
 * Recibe una búsqueda del frontend (ej. "audifonos inalambricos"),
 * consulta la API pública de MercadoLibre, normaliza los resultados
 * al formato que usa el ticket de comparación de TúCompara, y los
 * devuelve ordenados de menor a mayor precio.
 *
 * Deploy sugerido: AWS Lambda + API Gateway (HTTP API, más barato
 * que REST API). Runtime: Node.js 20.x
 *
 * Variables de entorno que vas a necesitar:
 *   ML_SITE        -> código de país, ej: "MLA" (Argentina), "MLM" (México),
 *                      "MCO" (Colombia), "MLC" (Chile)
 *   ML_AFFILIATE_ID -> tu ID de afiliado de MercadoLibre (cuando lo tengas
 *                      aprobado; mientras tanto puede ir vacío)
 * ------------------------------------------------------------
 */

const ML_SITE = process.env.ML_SITE || "MLA";
const ML_AFFILIATE_ID = process.env.ML_AFFILIATE_ID || "";
const RESULT_LIMIT = 12;

exports.handler = async (event) => {
  try {
    const query = getQueryParam(event, "q");

    if (!query || query.trim().length < 2) {
      return respond(400, { error: "Falta el parámetro 'q' o es muy corto." });
    }

    const category = getQueryParam(event, "category"); // opcional: filtra por categoría de ML

    const products = await searchMercadoLibre(query, category);

    return respond(200, {
      query,
      count: products.length,
      updatedAt: new Date().toISOString(),
      results: products,
    });
  } catch (err) {
    console.error("Error en buscador-mercadolibre:", err);
    return respond(500, { error: "No se pudo completar la búsqueda." });
  }
};

async function searchMercadoLibre(query, category) {
  const url = new URL(`https://api.mercadolibre.com/sites/${ML_SITE}/search`);
  url.searchParams.set("q", query);
  url.searchParams.set("limit", String(RESULT_LIMIT));
  if (category) url.searchParams.set("category", category);

  const res = await fetch(url.toString());
  if (!res.ok) {
    throw new Error(`MercadoLibre respondió ${res.status}`);
  }
  const data = await res.json();

  const normalized = (data.results || []).map(normalizeProduct);

  // orden por precio ascendente, y se marca el más barato
  normalized.sort((a, b) => a.price - b.price);
  if (normalized.length > 0) normalized[0].isBestPrice = true;

  return normalized;
}

function normalizeProduct(item) {
  return {
    id: item.id,
    store: "mercadolibre",
    storeName: "MercadoLibre",
    title: item.title,
    price: item.price,
    currency: item.currency_id,
    rating: item.seller?.seller_reputation?.transactions?.ratio ?? null,
    freeShipping: item.shipping?.free_shipping ?? false,
    image: item.thumbnail?.replace("http://", "https://"),
    category: item.category_id,
    // el link ya trae el afiliado si tienes el ID configurado
    url: buildAffiliateLink(item.permalink),
    isBestPrice: false,
  };
}

function buildAffiliateLink(permalink) {
  if (!ML_AFFILIATE_ID) return permalink;
  const separator = permalink.includes("?") ? "&" : "?";
  return `${permalink}${separator}matt_tool=${ML_AFFILIATE_ID}`;
}

function getQueryParam(event, name) {
  // soporta tanto API Gateway HTTP API (v2) como REST API (v1)
  return (
    event.queryStringParameters?.[name] ||
    event.rawQueryString?.split(`${name}=`)[1]?.split("&")[0]
  );
}

function respond(statusCode, bodyObj) {
  return {
    statusCode,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*", // ajusta esto a tu dominio real en producción
    },
    body: JSON.stringify(bodyObj),
  };
}
