// Llamado una vez por día por el cron de Vercel (ver vercel.json).
// Supabase pausa los proyectos gratuitos con 7 días de poca actividad: esta lectura cuenta como actividad.
// Solo lee con la anon key (pública), así que no hace falta protegerla.
export async function GET() {
  const url = process.env.VITE_SUPABASE_URL
  const key = process.env.VITE_SUPABASE_ANON_KEY
  try {
    const res = await fetch(`${url}/rest/v1/categories?select=id&limit=1`, {
      headers: { apikey: key, Authorization: `Bearer ${key}` },
    })
    if (!res.ok) throw new Error(`Supabase respondió ${res.status}: ${await res.text()}`)
    return Response.json({ ok: true })
  } catch (e) {
    console.error('keepalive', e)
    return Response.json({ ok: false, error: String(e.message ?? e) }, { status: 500 })
  }
}
