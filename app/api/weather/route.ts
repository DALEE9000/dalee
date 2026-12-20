import { NextResponse } from "next/server";
import { geolocation } from "@vercel/functions";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const zip = searchParams.get("zip");
  const lat = searchParams.get("lat");
  const lon = searchParams.get("lon");

  // Use the visitor's calendar day, even when the server is already on tomorrow.
  const date = searchParams.get("date") ?? "";
  const midnight = Date.parse(date + "T00:00:00Z");
  const day = /^\d{4}-\d{2}-\d{2}$/.test(date) && Math.abs(midnight - Date.now()) < 2 * 86400000
    ? `&dt=${date}` : "";
  const apiKey = process.env.WEATHER_API_KEY;

  // Priority: zip > lat/lon > Vercel geolocation headers > auto:ip
  let q = "auto:ip";
  if (zip) {
    q = zip;
  } else if (lat && lon) {
    q = `${lat},${lon}`;
  } else {
    // Geolocate right here from the request headers — saves the client a
    // round-trip to /api/geolocate before it can ask for weather
    const geo = geolocation(request);
    if ((geo.country === "US" || geo.country === "CA") && geo.postalCode) {
      q = geo.postalCode;
    } else if (geo.latitude && geo.longitude) {
      q = `${geo.latitude},${geo.longitude}`;
    }
    // No headers (local dev) — auto:ip lets weatherapi geolocate the caller
  }

  if (!apiKey) return NextResponse.json(null);
  const options = { signal: AbortSignal.timeout(3500) };
  try {
    const [responseCurrent, responseAstro] = await Promise.all([
      fetch(
        `https://api.weatherapi.com/v1/current.json?key=${apiKey}&q=${encodeURIComponent(q)}`, options
      ),
      fetch(
        `https://api.weatherapi.com/v1/astronomy.json?key=${apiKey}&q=${encodeURIComponent(q)}${day}`, options
      ),
    ]);

    if (!responseCurrent.ok || !responseAstro.ok) {
      throw new Error(`HTTP error: ${responseCurrent.status}, ${responseAstro.status}`);
    }

    const [dataCurrent, dataAstro] = await Promise.all([
      responseCurrent.json(),
      responseAstro.json(),
    ]);

    const { sunrise, sunset, moonrise, moonset, moon_phase, moon_illumination } = dataAstro.astronomy.astro;
    return NextResponse.json({
      current: {current: {precip_mm: dataCurrent.current.precip_mm, cloud: dataCurrent.current.cloud}},
      astronomy: {astronomy: {astro: {
        sunrise, sunset, moonrise, moonset, moon_phase, moon_illumination,
        southern: dataAstro.location?.lat < 0
      }}}
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}
