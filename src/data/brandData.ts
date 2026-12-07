export interface ServiceItem {
  id: string;
  number: string;
  slug: string;
  title: string;
  shortDesc: string;
  fullDesc: string;
  deliverables: string[];
  idealFor: string;
  timeline: string;
}

export interface PortfolioProject {
  id: string;
  slug: string;
  title: string;
  category: 'Branding' | 'Web Design' | 'Performance' | 'SEO';
  label: string;
  summary: string;
  challenge: string;
  approach: string;
  deliverables: string[];
  image: string;
}

export interface PricingPackage {
  id: 'foundation' | 'accelerator' | 'enterprise';
  name: string;
  audience: string;
  priceInr: number;
  priceUsd: number;
  cadence: string;
  description: string;
  features: string[];
  highlighted?: boolean;
}

export const BRAND_INFO = {
  name: 'EGrothix',
  tagline: 'Your Growth Engine.',
  email: 'egrothix@gmail.com',
  phoneDisplay: '+91 9413254777',
  phoneRaw: '919413254777',
  whatsappBase: 'https://wa.me/919413254777',
  instagramHandle: '@egrothix',
  instagramUrl: 'https://www.instagram.com/egrothix/',
};

export const HERO_IMAGE = '/src/assets/images/hero_atelier_subtle.jpg';
export const ABOUT_IMAGE = '/src/assets/images/about_strategy_subtle.jpg';

export const SERVICES: ServiceItem[] = [
  {
    id: 'seo',
    number: '01',
    slug: 'seo',
    title: 'Search Engine Optimization (SEO)',
    shortDesc: 'Technical site architecture, search intent mapping, and authority content built for compounding organic visibility.',
    fullDesc:
      'We engineer search foundations that capture high-intent demand. From crawlability audits and Core Web Vitals optimization to editorial topic clusters, every page is structured to rank sustainably.',
    deliverables: [
      'Technical SEO & Core Web Vitals Audit',
      'Commercial Keyword & Search Intent Architecture',
      'On-Page Semantic & Schema.org Markup',
      'Editorial Content Briefs & Authority Link Strategy',
    ],
    idealFor: 'Brands seeking sustainable, compounding inbound acquisition without perpetual ad spend.',
    timeline: '3–6 Months Compounding Horizon',
  },
  {
    id: 'social-media',
    number: '02',
    slug: 'social-media',
    title: 'Social Media Management',
    shortDesc: 'Cohesive editorial calendars, visual storytelling, and community stewardship across modern social channels.',
    fullDesc:
      'We shape how your brand speaks and looks in daily culture. Our team manages content calendars, short-form video direction, and audience engagement with disciplined brand consistency.',
    deliverables: [
      'Channel Positioning & Editorial Voice Guide',
      'Monthly Content Calendar & Art Direction',
      'Short-Form Video & Carousel Production',
      'Community Management & Monthly Performance Reporting',
    ],
    idealFor: 'Consumer and B2B brands building daily relevance, trust, and cultural authority.',
    timeline: 'Ongoing Monthly Retainer',
  },
  {
    id: 'advertising',
    number: '03',
    slug: 'advertising',
    title: 'Paid Advertising & Performance Marketing',
    shortDesc: 'Precision media buying across Meta, Google, and LinkedIn engineered for measurable return on ad spend.',
    fullDesc:
      'Every rupee and dollar of ad spend is tracked against real pipeline and revenue. We pair disciplined audience segmentation with high-converting creative testing.',
    deliverables: [
      'Full-Funnel Campaign Architecture (Search, Social, Display)',
      'Conversion Tracking & Server-Side Attribution Setup',
      'Ad Copywriting & Creative Variant Testing',
      'Weekly Bid, Budget & ROAS Optimization',
    ],
    idealFor: 'Growth-stage businesses ready to scale customer acquisition predictably.',
    timeline: '2-Week Launch · Weekly Optimization',
  },
  {
    id: 'web-design',
    number: '04',
    slug: 'web-design',
    title: 'Website Design & Development',
    shortDesc: 'Fast, responsive, conversion-focused web flagships crafted with modern engineering and editorial restraint.',
    fullDesc:
      'Your website is your primary growth engine. We design and build custom, accessible, high-speed web applications tailored to convert visitors into qualified enquiries and customers.',
    deliverables: [
      'UX Architecture, Wireframing & Interactive Prototyping',
      'Custom Responsive UI Design (Desktop, Tablet, Mobile)',
      'Full-Stack Web Engineering & CMS Integration',
      'Speed, Accessibility & Technical SEO Optimization',
    ],
    idealFor: 'Businesses launching a new digital flagship or replacing a slow, outdated site.',
    timeline: '4–8 Weeks End-to-End',
  },
  {
    id: 'branding',
    number: '05',
    slug: 'branding',
    title: 'Branding & Identity',
    shortDesc: 'Distinctive visual systems, typography, and brand positioning that command immediate recognition.',
    fullDesc:
      'We craft timeless brand identities rooted in strategic clarity. From logo systems and color architecture to comprehensive brand guidelines, we give your business an unmistakable presence.',
    deliverables: [
      'Brand Positioning & Messaging Framework',
      'Logo Suite, Monogram & Visual Identity System',
      'Typography, Color Palette & Art Direction Rules',
      'Comprehensive Brand Guidelines Dossier',
    ],
    idealFor: 'New ventures and established companies undergoing a strategic repositioning.',
    timeline: '3–5 Weeks',
  },
  {
    id: 'content-creation',
    number: '06',
    slug: 'content-creation',
    title: 'Content Creation',
    shortDesc: 'Editorial copywriting, campaign photography direction, and brand narratives that educate and persuade.',
    fullDesc:
      'Compelling content bridges the gap between attention and action. We produce long-form editorial articles, landing page copy, video scripts, and visual assets aligned with your brand.',
    deliverables: [
      'Website & Landing Page Conversion Copywriting',
      'Long-Form Articles, Case Studies & Whitepapers',
      'Campaign Video Scripts & Storyboards',
      'Visual Asset Direction & Brand Photography Briefs',
    ],
    idealFor: 'Teams needing authoritative storytelling across web, email, and social touchpoints.',
    timeline: 'Project-Based or Monthly Retainer',
  },
  {
    id: 'digital-strategy',
    number: '07',
    slug: 'digital-strategy',
    title: 'Digital Strategy & Consulting',
    shortDesc: 'Clear roadmaps, funnel diagnostics, and channel prioritization aligned with your commercial objectives.',
    fullDesc:
      'Before spending on tactics, we establish the right plan. Our strategy engagements audit your current digital footprint, identify bottlenecks, and map a prioritized 90-day growth roadmap.',
    deliverables: [
      'Comprehensive Digital Footprint & Funnel Audit',
      'Competitive Landscape & Positioning Analysis',
      '90-Day Channel & Budget Allocation Roadmap',
      'KPI Framework & Executive Advisory Sessions',
    ],
    idealFor: 'Founders and marketing leaders seeking clarity before scaling spend.',
    timeline: '2–3 Weeks Diagnostic & Roadmap',
  },
  {
    id: 'creative-campaigns',
    number: '08',
    slug: 'creative-campaigns',
    title: 'Creative Campaigns',
    shortDesc: 'Integrated launch campaigns and seasonal brand activations designed to capture market attention.',
    fullDesc:
      'When you have a major product launch, seasonal push, or brand milestone, we orchestrate multi-channel creative campaigns that unite concept, design, and media distribution.',
    deliverables: [
      'Campaign Concept & Key Visual Development',
      'Multi-Channel Asset Suite (Web, Social, Paid, Email)',
      'Dedicated Campaign Landing Page Experience',
      'Launch Execution & Post-Campaign Attribution Review',
    ],
    idealFor: 'Product launches, flagship announcements, and high-impact seasonal initiatives.',
    timeline: '4–6 Weeks Campaign Cycle',
  },
];

export const PROCESS_STEPS = [
  {
    step: '01',
    title: 'Discover',
    description: 'We audit your brand, market position, audience behavior, and existing conversion data to uncover real opportunities.',
  },
  {
    step: '02',
    title: 'Strategise',
    description: 'We define clear commercial objectives, channel priorities, messaging pillars, and a measurable execution roadmap.',
  },
  {
    step: '03',
    title: 'Create',
    description: 'Our designers, writers, and engineers craft cohesive brand assets, high-converting web experiences, and campaign creative.',
  },
  {
    step: '04',
    title: 'Execute',
    description: 'We launch across search, social, paid media, and web with clean tracking and disciplined operational rigor.',
  },
  {
    step: '05',
    title: 'Optimise',
    description: 'We monitor real performance data, refine creative and targeting, and eliminate wasted spend.',
  },
  {
    step: '06',
    title: 'Grow',
    description: 'We scale winning channels and compound your brand equity for sustained, long-term commercial momentum.',
  },
];

export const WHY_EGROTHIX = [
  {
    title: 'Strategic Thinking',
    description: 'Every visual and campaign begins with commercial clarity—never guesswork or fleeting trends.',
  },
  {
    title: 'Creative Execution',
    description: 'Understated luxury aesthetics and editorial craft that elevate how your brand is perceived.',
  },
  {
    title: 'Data-Driven Decisions',
    description: 'Clean attribution, honest reporting, and continuous refinement guided by real user behavior.',
  },
  {
    title: 'Performance-Focused Campaigns',
    description: 'Media and funnel architecture built around qualified enquiries, pipeline, and measurable return.',
  },
  {
    title: 'Transparent Communication',
    description: 'Direct collaboration, clear milestones, and straightforward reporting without agency jargon.',
  },
  {
    title: 'Long-Term Brand Development',
    description: 'We build durable digital assets—websites, search authority, and brand equity—that compound over time.',
  },
];

export const PORTFOLIO_PROJECTS: PortfolioProject[] = [
  {
    id: 'demo-aurelia-craft',
    slug: 'aurelia-home-atelier',
    title: 'Aurelia Home Atelier — Digital Flagship & Brand Identity',
    category: 'Branding',
    label: 'Demonstration Case Study',
    summary: 'Complete brand identity system and minimalist e-commerce flagship concept for an artisanal homeware studio.',
    challenge: 'Translating tactile ceramic and brass craftsmanship into a fast, editorial online shopping experience.',
    approach: 'Developed a warm neutral visual system, editorial product storytelling, and streamlined checkout architecture.',
    deliverables: ['Brand Identity & Guidelines', 'Custom Web Flagship', 'Product Art Direction', 'Technical SEO Setup'],
    image: '/src/assets/images/portfolio_brand_subtle.jpg',
  },
  {
    id: 'demo-meridian-capital',
    slug: 'meridian-wealth-advisory',
    title: 'Meridian Advisory — Lead Generation & Search Architecture',
    category: 'Performance',
    label: 'Demonstration Case Study',
    summary: 'High-trust digital presence and qualified enquiry funnel concept for a boutique financial advisory practice.',
    challenge: 'Establishing institutional credibility while simplifying complex advisory services for prospective clients.',
    approach: 'Structured a clear service hierarchy, compliant lead capture workflow, and targeted search acquisition plan.',
    deliverables: ['Digital Strategy & Positioning', 'Conversion-Focused Web Design', 'Search & LinkedIn Campaign Architecture'],
    image: '/src/assets/images/portfolio_fintech_growth_1793861736380.jpg',
  },
  {
    id: 'demo-veranda-courtyard',
    slug: 'the-veranda-courtyard',
    title: 'The Veranda Courtyard — Hospitality Brand & Campaign',
    category: 'Web Design',
    label: 'Demonstration Case Study',
    summary: 'Integrated brand storytelling, reservation-focused web experience, and seasonal campaign concept for a heritage retreat.',
    challenge: 'Unifying dining, stays, and private events under one cohesive, mobile-friendly digital roof.',
    approach: 'Paired atmospheric architectural photography with an intuitive enquiry and booking journey.',
    deliverables: ['Visual Identity Refresh', 'Responsive Website Development', 'Social Media & Launch Campaign'],
    image: '/src/assets/images/portfolio_hospitality_brand_1793861737070.jpg',
  },
];

export const PRICING_PACKAGES: PricingPackage[] = [
  {
    id: 'foundation',
    name: 'Growth Foundation',
    audience: 'For emerging brands establishing a strong digital presence',
    priceInr: 24999,
    priceUsd: 349,
    cadence: 'per month',
    description: 'Essential search, social, and conversion foundations to build consistent visibility and qualified enquiries.',
    features: [
      'Technical & On-Page SEO (Up to 15 Core Pages)',
      'Social Media Management (12 Curated Posts / Month)',
      'Google Business & Local Search Optimization',
      'Monthly Performance & Enquiry Report',
      'Direct Email & WhatsApp Strategy Support',
    ],
  },
  {
    id: 'accelerator',
    name: 'Brand Accelerator',
    audience: 'For scaling businesses ready to compound leads and revenue',
    priceInr: 54999,
    priceUsd: 749,
    cadence: 'per month',
    description: 'Full-funnel paid acquisition, content creation, and conversion optimization engineered for measurable growth.',
    highlighted: true,
    features: [
      'Comprehensive SEO & Content Cluster Strategy',
      'Paid Advertising Management (Meta + Google Ads)',
      'Social Media Management (20 Posts + 4 Reels / Month)',
      'Landing Page Conversion Rate Optimization',
      'Bi-Weekly Strategy Calls & Live Dashboard Access',
    ],
  },
  {
    id: 'enterprise',
    name: 'Scale Engine',
    audience: 'For established brands seeking a dedicated growth partner',
    priceInr: 119999,
    priceUsd: 1599,
    cadence: 'per month',
    description: 'End-to-end brand direction, custom web engineering, multi-channel media buying, and executive consulting.',
    features: [
      'Dedicated Brand & Creative Direction',
      'Custom Web Design, Development & Continuous CRO',
      'Multi-Channel Paid Media (Google, Meta, LinkedIn)',
      'Full Editorial Content & Campaign Production',
      'Weekly Executive Reviews & Custom Attribution',
    ],
  },
];
