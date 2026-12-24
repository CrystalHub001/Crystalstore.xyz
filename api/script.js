export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const supabaseUrl = process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceKey) {
    return res.status(500).json({ error: 'Missing server config' });
  }

  const url = `${supabaseUrl}/rest/v1/scripts?id=eq.main&select=title,code,updated_at&limit=1`;

  try {
    const response = await fetch(url, {
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
        Accept: 'application/json'
      }
    });

    if (!response.ok) {
      return res.status(502).json({ error: 'Upstream error' });
    }

    const rows = await response.json();
    const row = Array.isArray(rows) ? rows[0] : null;

    if (!row?.code) {
      return res.status(404).json({ error: 'Not found' });
    }

    res.setHeader('Cache-Control', 'public, s-maxage=30, stale-while-revalidate=60');
    return res.status(200).json({
      title: row.title || 'Get Script',
      code: row.code,
      updated_at: row.updated_at || null
    });
  } catch {
    return res.status(500).json({ error: 'Request failed' });
  }
}
