import React from 'react';
import { Helmet } from 'react-helmet-async';

const LOCAL_BUSINESS_JSONLD = {
  '@context': 'https://schema.org',
  '@type': 'LocalBusiness',
  '@id': 'https://capeweb.co.za/#business',
  name: 'CapeWeb Digital Solutions',
  url: 'https://capeweb.co.za',
  telephone: '+27716145061',
  email: 'info@capeweb.co.za',
  image: 'https://capeweb.co.za/social-share.jpg',
  priceRange: 'R',
  address: {
    '@type': 'PostalAddress',
    streetAddress: '301 Long Street',
    addressLocality: 'Cape Town',
    addressRegion: 'Western Cape',
    postalCode: '8001',
    addressCountry: 'ZA'
  },
  geo: {
    '@type': 'GeoCoordinates',
    latitude: -33.9249,
    longitude: 18.4241
  },
  areaServed: [
    { '@type': 'City', name: 'Cape Town' },
    { '@type': 'AdministrativeArea', name: 'Western Cape' },
    { '@type': 'Country', name: 'South Africa' }
  ],
  openingHoursSpecification: [{
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
    opens: '09:00',
    closes: '17:00'
  }],
  sameAs: [
    'https://wa.me/27716145061'
  ],
  hasOfferCatalog: {
    '@type': 'OfferCatalog',
    name: 'CapeWeb Services',
    itemListElement: [
      { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Custom Web Development' } },
      { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Local SEO Cape Town' } },
      { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Google & Meta Ads Management' } },
      { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Shopify Conversion Optimisation' } },
      { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'AI Agent & Chat Automation' } },
      { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Website Care Plans' } }
    ]
  }
};

export default function SEO({ title, description, path = "", schema }) {
  const domain = "https://capeweb.co.za";
  const fullTitle = `${title} | Web Design Cape Town`;
  const url = `${domain}${path}`;

  return (
    <Helmet>
      {/* Standard SEO */}
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <meta name="robots" content="index, follow" />
      <link rel="canonical" href={url} />

      {/* Hreflang */}
      <link rel="alternate" hrefLang="en-za" href={url} />
      <link rel="alternate" hrefLang="en" href={url} />
      <link rel="alternate" hrefLang="x-default" href={url} />

      {/* Social Media (WhatsApp/Facebook) */}
      <meta property="og:type" content="business.business" />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={`${domain}/social-share.jpg`} />
      <meta property="og:locale" content="en_ZA" />

      {/* Twitter Card */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />

      {/* Location Tags for Local SEO */}
      <meta name="geo.region" content="ZA-WC" />
      <meta name="geo.placename" content="Cape Town" />
      <meta name="geo.position" content="-33.9249;18.4241" />
      <meta name="ICBM" content="-33.9249, 18.4241" />

      {/* LocalBusiness JSON-LD */}
      <script type="application/ld+json">{JSON.stringify(LOCAL_BUSINESS_JSONLD)}</script>
      {schema && (
        <script type="application/ld+json">{JSON.stringify(schema)}</script>
      )}
    </Helmet>
  );
}
