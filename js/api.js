const API_KEY = "58|LmdLOrSyprVtGgmQR1KWyMMAmaniX9HcJqRYUy6nd617981b";
const BASE_URL = "https://openwebcamdb.com/api/v1";

export async function fetchWebcams({ countryCode = "FI", perPage = 3 } = {}) {
  const url = `${BASE_URL}/webcams?country_code=${encodeURIComponent(
    countryCode
  )}&per_page=${perPage}`;

  const res = await fetch(url, {
    method: "GET",
    headers: {
      Authorization: "Bearer " + API_KEY,
      Accept: "application/json"
    }
  });

  const text = await res.text();

  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    // leave json as null
  }

  if (!res.ok) {
    const error = new Error("Request failed with status " + res.status);
    error.status = res.status;
    error.raw = text;
    throw error;
  }

  return {
    status: res.status,
    raw: text,
    data: json
  };
}