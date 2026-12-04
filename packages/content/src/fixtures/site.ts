import type { Redirect, SiteSettings } from '../schemas/site.js';

export const siteSettings: SiteSettings = {
  siteName: 'Acme Cloud',
  siteUrl: 'https://acme-cloud.example',
  defaultSeo: {
    title: 'Acme Cloud',
    description: 'Deploys, observability, and access control for platform teams. Sample site.',
  },
  navigation: {
    primary: [
      {
        label: 'Platform',
        href: '/platform',
        children: [
          { label: 'Deploys', href: '/platform/deploys', description: 'Golden-path releases' },
          {
            label: 'Observability',
            href: '/platform/observability',
            description: 'Logs, metrics, and traces',
          },
          { label: 'Security', href: '/security', description: 'Access you can audit' },
        ],
      },
      { label: 'Pricing', href: '/pricing' },
      { label: 'Resources', href: '/resources' },
    ],
    cta: { label: 'Start free trial', href: '/signup' },
  },
  footer: {
    columns: [
      {
        heading: 'Product',
        links: [
          { label: 'Platform', href: '/platform' },
          { label: 'Pricing', href: '/pricing' },
          { label: 'Security', href: '/security' },
        ],
      },
      {
        heading: 'Learn',
        links: [
          { label: 'Resources', href: '/resources' },
          { label: 'Docs', href: '/docs' },
        ],
      },
    ],
    legal: '© 2026 Acme Cloud. Acme Cloud is a fictional company used for sample content.',
  },
};

export const redirects: Redirect[] = [
  { source: '/plans', destination: '/pricing', permanent: true },
  { source: '/learn', destination: '/resources', permanent: true },
  {
    source: '/blog/platform-playbook',
    destination: '/resources/platform-engineering-playbook',
    permanent: true,
  },
  { source: '/spring-webinar', destination: '/resources?type=webinar', permanent: false },
];
