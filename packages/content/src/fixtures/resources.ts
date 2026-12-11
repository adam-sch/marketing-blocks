import type { TaxonomyTerm } from '../schemas/primitives.js';
import type { Resource } from '../schemas/site.js';
import { resourceThumbnail } from './assets.js';

export const resourceTypes = {
  caseStudy: { slug: 'case-study', label: 'Case study' },
  ebook: { slug: 'ebook', label: 'E-book' },
  guide: { slug: 'guide', label: 'Guide' },
  report: { slug: 'report', label: 'Report' },
  webinar: { slug: 'webinar', label: 'Webinar' },
} as const satisfies Record<string, TaxonomyTerm>;

export const resourceTopics = {
  compliance: { slug: 'compliance', label: 'Compliance' },
  cost: { slug: 'cost-optimization', label: 'Cost optimization' },
  observability: { slug: 'observability', label: 'Observability' },
  platform: { slug: 'platform-engineering', label: 'Platform engineering' },
  security: { slug: 'security', label: 'Security' },
} as const satisfies Record<string, TaxonomyTerm>;

const t = resourceTypes;
const topic = resourceTopics;

type ResourceSeed = Omit<Resource, 'id' | 'href' | 'image'>;

const seeds: ResourceSeed[] = [
  {
    slug: 'platform-engineering-playbook',
    title: 'The platform engineering playbook',
    summary: 'How to plan, staff, and measure an internal platform that teams actually adopt.',
    type: t.ebook,
    topics: [topic.platform],
    publishedAt: '2026-10-28',
    gated: true,
  },
  {
    slug: 'cut-cloud-spend-webinar',
    title: 'Cutting cloud spend without slowing teams down',
    summary: 'A live walkthrough of budgets, alerts, and right-sizing in Acme Cloud.',
    type: t.webinar,
    topics: [topic.cost],
    publishedAt: '2026-10-14',
    gated: true,
  },
  {
    slug: 'retail-platform-migration',
    title: 'Sample case study: moving a retail platform to Acme Cloud',
    summary: 'A fictional retailer consolidates three hosting providers into one platform.',
    type: t.caseStudy,
    topics: [topic.platform, topic.cost],
    publishedAt: '2026-09-30',
    gated: false,
  },
  {
    slug: 'zero-trust-networking-guide',
    title: 'Zero-trust networking, step by step',
    summary: 'Replace flat networks with identity-aware access, one service at a time.',
    type: t.guide,
    topics: [topic.security],
    publishedAt: '2026-09-16',
    gated: false,
  },
  {
    slug: 'state-of-cloud-operations',
    title: 'State of cloud operations (sample report)',
    summary: 'Sample survey data on how operations teams handle deploys, incidents, and cost.',
    type: t.report,
    topics: [topic.observability, topic.cost],
    publishedAt: '2026-09-02',
    gated: true,
  },
  {
    slug: 'soc-2-readiness-checklist',
    title: 'SOC 2 readiness checklist',
    summary: 'The controls auditors ask about first, and where Acme Cloud covers them.',
    type: t.guide,
    topics: [topic.compliance, topic.security],
    publishedAt: '2026-08-19',
    gated: false,
  },
  {
    slug: 'observability-without-noise',
    title: 'Observability without the noise',
    summary: 'Set alerts on symptoms users feel, and route everything else to dashboards.',
    type: t.webinar,
    topics: [topic.observability],
    publishedAt: '2026-08-05',
    gated: false,
  },
  {
    slug: 'fintech-audit-ready-deploys',
    title: 'Sample case study: audit-ready deploys for a fintech team',
    summary: 'A fictional payments team adds approvals and audit trails without slowing releases.',
    type: t.caseStudy,
    topics: [topic.compliance, topic.security],
    publishedAt: '2026-07-22',
    gated: false,
  },
  {
    slug: 'golden-paths-ebook',
    title: 'Golden paths for internal developer platforms',
    summary: 'Templates, defaults, and guardrails that make the right way the easy way.',
    type: t.ebook,
    topics: [topic.platform],
    publishedAt: '2026-07-08',
    gated: true,
  },
  {
    slug: 'right-sizing-workloads',
    title: 'Right-sizing workloads with usage data',
    summary: 'Use real utilization to pick instance sizes and autoscaling limits.',
    type: t.guide,
    topics: [topic.cost],
    publishedAt: '2026-06-24',
    gated: false,
  },
  {
    slug: 'incident-response-small-teams',
    title: 'Incident response for small SRE teams',
    summary: 'On-call rotations, runbooks, and postmortems that fit a team of five.',
    type: t.webinar,
    topics: [topic.observability, topic.security],
    publishedAt: '2026-06-10',
    gated: false,
  },
  {
    slug: 'policy-as-code-in-practice',
    title: 'Policy as code in practice',
    summary: 'Write deploy policies once and enforce them in every pipeline.',
    type: t.guide,
    topics: [topic.compliance, topic.platform],
    publishedAt: '2026-05-27',
    gated: false,
  },
  {
    slug: 'health-api-scaling',
    title: 'Sample case study: scaling a health-tech API',
    summary: 'A fictional health-tech team handles seasonal traffic spikes with autoscaling.',
    type: t.caseStudy,
    topics: [topic.observability],
    publishedAt: '2026-05-13',
    gated: false,
  },
  {
    slug: 'cloud-cost-allocation-report',
    title: 'Cloud cost allocation (sample report)',
    summary: 'Sample data on how teams split shared cloud costs across products.',
    type: t.report,
    topics: [topic.cost],
    publishedAt: '2026-04-29',
    gated: true,
  },
];

export const resources: Resource[] = seeds.map((seed, index) => ({
  ...seed,
  id: `resource-${String(index + 1).padStart(2, '0')}`,
  href: `/resources/${seed.slug}`,
  image: resourceThumbnail(seed.type.slug),
}));
