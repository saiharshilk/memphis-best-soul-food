import type { Business, Weekday } from '../content/business';
import { hoursComplete } from './hours';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

const dayNames: Record<Weekday, string> = {
  sun: 'Sunday',
  mon: 'Monday',
  tue: 'Tuesday',
  wed: 'Wednesday',
  thu: 'Thursday',
  fri: 'Friday',
  sat: 'Saturday',
};

export function jsonLd(b: Business) {
  const data: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Restaurant',
    name: b.name,
    url: b.siteUrl,
    image: b.siteUrl + 'og.jpg',
    telephone: b.phone.schema,
    servesCuisine: b.servesCuisine,
    priceRange: b.priceRange,
    hasMap: b.mapsUrl,
    address: {
      '@type': 'PostalAddress',
      streetAddress: b.address.street,
      addressLocality: b.address.city,
      addressRegion: b.address.region,
      postalCode: b.address.postalCode,
      addressCountry: b.address.country,
    },
    geo: { '@type': 'GeoCoordinates', latitude: b.geo.lat, longitude: b.geo.lng },
    aggregateRating: { '@type': 'AggregateRating', ratingValue: b.rating.value, reviewCount: b.rating.count },
  };
  if (b.menuLinkConfirmed || b.menuLinkLive) data.menu = b.menuUrl;
  if (hoursComplete(b)) {
    data.openingHoursSpecification = (Object.keys(b.hours) as Weekday[])
      .filter((d) => b.hours[d])
      .map((d) => ({
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: dayNames[d],
        opens: b.hours[d]!.open,
        closes: b.hours[d]!.close,
      }));
  }
  return data;
}

export function buildHead(b: Business) {
  const title = 'Memphis Best Soul Food | Soul Food on S Third St, Memphis, TN';
  const desc =
    'Soul food at 1499 S Third St, Memphis — neck bones, ham hocks, turkey legs, collard greens, candied yams, banana pudding and peach cobbler. Dine-in, takeout & delivery. Rated 4.1 on Google.';
  const og = b.siteUrl + 'og.jpg';
  return [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(desc)}" />`,
    b.isApprovedByOwner ? '' : '<meta name="robots" content="noindex" />',
    `<link rel="canonical" href="${b.siteUrl}" />`,
    `<meta property="og:type" content="restaurant" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(desc)}" />`,
    `<meta property="og:url" content="${b.siteUrl}" />`,
    `<meta property="og:image" content="${og}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="A steam table of collard greens, candied yams and black-eyed peas with the Memphis Best Soul Food badge" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:image" content="${og}" />`,
    `<script type="application/ld+json">${JSON.stringify(jsonLd(b)).replace(/</g, '\\u003c')}</script>`,
  ]
    .filter(Boolean)
    .join('\n    ');
}
