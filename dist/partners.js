function webUrl(value) {
  if (typeof value !== 'string' || !value.trim()) return null;
  try {
    const url = new URL(value, location.origin);
    return ['https:', 'http:'].includes(url.protocol) && !url.username && !url.password ? url.href : null;
  } catch { return null; }
}

function label(tag, className, value) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  node.textContent = value;
  return node;
}

function slot(partner, index, sponsor) {
  const url = webUrl(partner?.url);
  const card = document.createElement(url ? 'a' : 'div');
  card.className = sponsor ? 'partner-slot clan-banner' : 'community-slot';
  if (url) {
    card.href = url;
    card.target = '_blank';
    card.rel = 'noopener noreferrer';
  }
  if (sponsor) {
    const number = ['I', 'II', 'III', 'IV', 'V', 'VI'][index] || String(index + 1);
    card.append(label('span', 'banner-kicker', 'ELEVATE ’27 · ' + number));
    const src = webUrl(partner.logo);
    if (src) {
      const logo = document.createElement('img');
      Object.assign(logo, {className: 'banner-partner-logo', src, alt: '', width: 150, height: 76, loading: 'lazy', decoding: 'async'});
      card.append(logo);
    } else {
      card.append(label('span', 'banner-number', number));
    }
    card.append(label('strong', '', partner.name), label('span', 'banner-status', partner.role || 'Partner'));
  } else {
    const number = label('span', 'community-number', String(index + 1).padStart(2, '0'));
    number.setAttribute('aria-hidden', 'true');
    card.append(number, label('strong', '', partner?.name || 'Community partner'),
      label('span', '', partner ? (partner.role || 'Community partner') : 'To be announced'));
  }
  return card;
}

export async function loadPartners() {
  try {
    const response = await fetch('/content/partners.json');
    if (!response.ok) return;
    const data = await response.json();
    for (const [key, id] of [['sponsors', 'sponsor-grid'], ['communityPartners', 'community-grid']]) {
      const grid = document.getElementById(id);
      if (!grid || !Array.isArray(data[key])) continue;
      const partners = data[key].filter(p => typeof p?.name === 'string' && p.name.trim());
      if (!partners.length) continue;
      const sponsor = key === 'sponsors';
      const count = sponsor ? partners.length : Math.max(4, partners.length);
      grid.replaceChildren(...Array.from({length: count}, (_, index) => slot(partners[index], index, sponsor)));
    }
  } catch { /* The server-rendered banners and community slots stay visible. */ }
}
