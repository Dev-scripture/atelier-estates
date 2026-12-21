export function formatPrice(price, listingType = 'buy', currency = 'USD') {
  const value = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(price || 0);
  return listingType === 'rent' ? `${value} / month` : value;
}

export function formatNumber(value) {
  return new Intl.NumberFormat('en-US').format(value || 0);
}

export function formatArea(value) {
  return `${formatNumber(value)} m²`;
}

export function formatDate(value, options = {}) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    ...options,
  });
}

export function formatDateLong(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function timeLabel(value) {
  if (!value) return '';
  const [hour, minute] = value.split(':');
  const date = new Date();
  date.setHours(Number(hour), Number(minute || 0));
  return date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
}

const baseUrl = import.meta.env.BASE_URL || '/';

export function assetUrl(url) {
  if (!url) return url;
  if (/^(https?:)?\/\//.test(url) || url.startsWith('data:') || url.startsWith('blob:')) return url;
  if (url.startsWith(baseUrl)) return url;
  return `${baseUrl.replace(/\/$/, '')}${url.startsWith('/') ? url : `/${url}`}`;
}

function hasThumbnailVariant(url) {
  return Boolean(url && url.startsWith('/images/properties/') && url.endsWith('.webp'));
}

export function imageSrcSet(url) {
  if (!hasThumbnailVariant(url)) return undefined;
  return `${assetUrl(url.replace('.webp', '-900.webp'))} 900w, ${assetUrl(url)} 1600w`;
}

export function thumb(url) {
  if (!hasThumbnailVariant(url)) return assetUrl(url);
  return assetUrl(url.replace('.webp', '-900.webp'));
}

export function plural(value, singular, pluralForm = `${singular}s`) {
  return Number(value) === 1 ? singular : pluralForm;
}

export function agentImage(agent) {
  return assetUrl(agent?.avatarUrl || '/images/agents/placeholder.svg');
}

export function initials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();
}

export function statusLabel(status) {
  return (
    {
      approved: 'Live',
      pending: 'In review',
      rejected: 'Declined',
      archived: 'Archived',
      new: 'New',
      contacted: 'Contacted',
      closed: 'Closed',
      confirmed: 'Confirmed',
      cancelled: 'Cancelled',
    }[status] || status
  );
}
