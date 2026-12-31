export const CMS_DOCUMENT_KEYS = [
  "resource-hub",
  "whitepaper",
  "product-updates",
] as const;

export type CmsDocumentKey = (typeof CMS_DOCUMENT_KEYS)[number];

export const PRODUCT_AREAS = [
  "Marketplace",
  "Workspace",
  "AI Co-Creator",
  "Connectors",
  "Project Builder",
  "White Label Studio",
] as const;

export type ProductArea = (typeof PRODUCT_AREAS)[number];

export interface ResourceArticleTableRow {
  col1: string;
  col2: string;
  col3: string;
  highlight?: boolean;
}

export interface ResourceArticleSection {
  id: string;
  title: string;
  paragraphs: string[];
  bulletsTitle?: string;
  bullets?: string[];
  closing?: string;
  ctaLabel?: string;
  ctaUrl?: string;
}

export interface ResourceArticleCalloutItem {
  label: string;
  text: string;
}

export interface ResourceArticleCallout {
  title: string;
  intro: string;
  listTitle?: string;
  items: ResourceArticleCalloutItem[];
  closing?: string;
}

export interface ResourceArticleCtaBanner {
  title: string;
  description: string;
  buttonLabel: string;
  buttonUrl: string;
}

export interface ResourceArticleFaq {
  question: string;
  answer: string;
}

export interface ResourceArticleSidebarCard {
  title: string;
  imageUrl?: string;
  caption: string;
  buttonLabel: string;
  buttonUrl: string;
}

export interface ResourceHubResource {
  id: string;
  slug: string;
  title: string;
  summary: string;
  category: string;
  imageUrl: string;
  imageAlt: string;
  accentColor: string;
  body: string;
  externalUrl: string;
  featured: boolean;
  // Full-page article fields (optional for backward compatibility with older records).
  heroTitle?: string;
  subtitle?: string;
  readingTime?: string;
  author?: string;
  audience?: string;
  introduction?: string;
  tableTitle?: string;
  tableColumns?: [string, string, string];
  tableRows?: ResourceArticleTableRow[];
  sections?: ResourceArticleSection[];
  callout?: ResourceArticleCallout;
  conclusion?: string;
  ctaBanner?: ResourceArticleCtaBanner;
  faqs?: ResourceArticleFaq[];
  faqHeading?: string;
  sidebarCard?: ResourceArticleSidebarCard;
}

export interface ResourceHubContent {
  title: string;
  description: string;
  categories: string[];
  spotlightHeading: string;
  resources: ResourceHubResource[];
}

export interface RelatedWhitepaper {
  id: string;
  date: string;
  title: string;
  subtitle: string;
  pages: string;
  updated: string;
  bullets: string[];
  backgroundColor: string;
  imageUrl: string;
  downloadUrl: string;
}

export interface WhitepaperContent {
  eyebrow: string;
  title: string;
  description: string;
  badges: string[];
  bullets: string[];
  previewImageUrl: string;
  downloadUrl: string;
  formHeading: string;
  formDescription: string;
  buttonLabel: string;
  relatedWhitepapers: RelatedWhitepaper[];
}

export interface CmsProductUpdate {
  id: string;
  date: string;
  title: string;
  description: string;
  tag: string;
  product: ProductArea;
  imageTitle: string;
  imageUrl: string;
}

export interface FeaturedProductUpdate {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  updateId: string;
}

export interface ProductUpdatesContent {
  eyebrow: string;
  title: string;
  description: string;
  featuredHeading: string;
  featured: FeaturedProductUpdate[];
  updates: CmsProductUpdate[];
}

export interface CmsContentByKey {
  "resource-hub": ResourceHubContent;
  whitepaper: WhitepaperContent;
  "product-updates": ProductUpdatesContent;
}

export interface CmsEditorDocument<K extends CmsDocumentKey = CmsDocumentKey> {
  key: K;
  draftContent: CmsContentByKey[K];
  publishedContent: CmsContentByKey[K];
  publishedAt: string | null;
  updatedAt: string | null;
}
