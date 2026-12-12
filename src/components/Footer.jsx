const NETWORKS = [
  ['instagram_url', 'Instagram'],
  ['facebook_url', 'Facebook'],
  ['tiktok_url', 'TikTok'],
  ['whatsapp_url', 'WhatsApp'],
]

export default function Footer({ locations, settings }) {
  const links = NETWORKS.filter(([key]) => settings?.[key])

  return (
    <footer className="footer">
      <h2>Locales</h2>
      <ul className="locations">
        {locations.map((l) => (
          <li key={l.id}>
            {l.maps_url ? (
              <a href={l.maps_url} target="_blank" rel="noreferrer">
                {l.name}
              </a>
            ) : (
              <strong>{l.name}</strong>
            )}
            {l.address && <span>{l.address}</span>}
          </li>
        ))}
      </ul>
      {links.length > 0 && (
        <p className="social">
          {links.map(([key, label]) => (
            <a key={key} href={settings[key]} target="_blank" rel="noreferrer">
              {label}
            </a>
          ))}
        </p>
      )}
      <p className="copy">© Rich Burger · Tucumán</p>
    </footer>
  )
}
