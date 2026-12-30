import {
  CMS_DOCUMENT_KEYS,
  PRODUCT_AREAS,
  type CmsContentByKey,
  type CmsDocumentKey,
  type ProductArea,
  type ResourceHubContent,
  type ResourceHubResource,
  type WhitepaperContent,
  type RelatedWhitepaper,
  type ProductUpdatesContent,
  type CmsProductUpdate,
  type FeaturedProductUpdate,
} from "@/lib/cms/types";

type RecordValue = Record<string, unknown>;

function isRecord(value: unknown): value is RecordValue {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function getString(
  value: unknown,
  field: string,
  maxLength = 10000,
): string {
  if (typeof value !== "string" || value.length > maxLength) {
    throw new Error(`${field} must be a string no longer than ${maxLength} characters.`);
  }
  return value.trim();
}

function getStringArray(
  value: unknown,
  field: string,
  maxItems = 100,
  maxLength = 500,
): string[] {
  if (!Array.isArray(value) || value.length > maxItems) {
    throw new Error(`${field} must be a list with no more than ${maxItems} items.`);
  }
  return value.map((item, index) => getString(item, `${field}[${index}]`, maxLength));
}

function getBoolean(value: unknown, field: string): boolean {
  if (typeof value !== "boolean") {
    throw new Error(`${field} must be true or false.`);
  }
  return value;
}

function getUrl(value: unknown, field: string): string {
  const url = getString(value, field, 2048);
  if (!url || url.startsWith("/") && !url.startsWith("//")) return url;

  try {
    const parsed = new URL(url);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") return url;
  } catch {
    // Invalid URLs are reported below.
  }

  throw new Error(`${field} must be a local path or an HTTP(S) URL.`);
}

function getSlug(value: unknown, field: string): string {
  const slug = getString(value, field, 80);
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    throw new Error(`${field} must contain lowercase letters, numbers, and hyphens only.`);
  }
  return slug;
}

function getColor(value: unknown, field: string): string {
  const color = getString(value, field, 32);
  if (!/^#[0-9a-f]{6}$/i.test(color)) {
    throw new Error(`${field} must be a six-digit hex color.`);
  }
  return color;
}

function getResource(value: unknown, index: number): ResourceHubResource {
  if (!isRecord(value)) throw new Error(`resources[${index}] must be an object.`);
  return {
    id: getSlug(value.id, `resources[${index}].id`),
    slug: getSlug(value.slug, `resources[${index}].slug`),
    title: getString(value.title, `resources[${index}].title`, 180),
    summary: getString(value.summary, `resources[${index}].summary`, 500),
    category: getString(value.category, `resources[${index}].category`, 60),
    imageUrl: getUrl(value.imageUrl, `resources[${index}].imageUrl`),
    imageAlt: getString(value.imageAlt, `resources[${index}].imageAlt`, 250),
    accentColor: getColor(value.accentColor, `resources[${index}].accentColor`),
    body: getString(value.body, `resources[${index}].body`, 20000),
    externalUrl: getUrl(value.externalUrl, `resources[${index}].externalUrl`),
    featured: getBoolean(value.featured, `resources[${index}].featured`),
  };
}

function getResourceHubContent(value: unknown): ResourceHubContent {
  if (!isRecord(value)) throw new Error("Resource Hub content must be an object.");
  if (!Array.isArray(value.resources) || value.resources.length > 100) {
    throw new Error("Resource Hub can contain at most 100 resources.");
  }
  const resources = value.resources.map(getResource);
  const ids = new Set<string>();
  const slugs = new Set<string>();
  for (const resource of resources) {
    if (ids.has(resource.id) || slugs.has(resource.slug)) {
      throw new Error("Resource IDs and slugs must be unique.");
    }
    ids.add(resource.id);
    slugs.add(resource.slug);
  }

  return {
    title: getString(value.title, "title", 120),
    description: getString(value.description, "description", 1000),
    categories: getStringArray(value.categories, "categories", 30, 60),
    spotlightHeading: getString(value.spotlightHeading, "spotlightHeading", 120),
    resources,
  };
}

function getRelatedWhitepaper(value: unknown, index: number): RelatedWhitepaper {
  if (!isRecord(value)) throw new Error(`relatedWhitepapers[${index}] must be an object.`);
  return {
    id: getSlug(value.id, `relatedWhitepapers[${index}].id`),
    date: getString(value.date, `relatedWhitepapers[${index}].date`, 80),
    title: getString(value.title, `relatedWhitepapers[${index}].title`, 180),
    subtitle: getString(value.subtitle, `relatedWhitepapers[${index}].subtitle`, 500),
    pages: getString(value.pages, `relatedWhitepapers[${index}].pages`, 80),
    updated: getString(value.updated, `relatedWhitepapers[${index}].updated`, 80),
    bullets: getStringArray(value.bullets, `relatedWhitepapers[${index}].bullets`, 20, 300),
    backgroundColor: getColor(value.backgroundColor, `relatedWhitepapers[${index}].backgroundColor`),
    imageUrl: getUrl(value.imageUrl, `relatedWhitepapers[${index}].imageUrl`),
    downloadUrl: getUrl(value.downloadUrl, `relatedWhitepapers[${index}].downloadUrl`),
  };
}

function getWhitepaperContent(value: unknown): WhitepaperContent {
  if (!isRecord(value) || !Array.isArray(value.relatedWhitepapers) || value.relatedWhitepapers.length > 30) {
    throw new Error("Whitepaper content must contain a relatedWhitepapers list of at most 30 items.");
  }
  return {
    eyebrow: getString(value.eyebrow, "eyebrow", 100),
    title: getString(value.title, "title", 180),
    description: getString(value.description, "description", 2000),
    badges: getStringArray(value.badges, "badges", 20, 100),
    bullets: getStringArray(value.bullets, "bullets", 30, 500),
    previewImageUrl: getUrl(value.previewImageUrl, "previewImageUrl"),
    downloadUrl: getUrl(value.downloadUrl, "downloadUrl"),
    formHeading: getString(value.formHeading, "formHeading", 120),
    formDescription: getString(value.formDescription, "formDescription", 1000),
    buttonLabel: getString(value.buttonLabel, "buttonLabel", 80),
    relatedWhitepapers: value.relatedWhitepapers.map(getRelatedWhitepaper),
  };
}

function getProductArea(value: unknown, field: string): ProductArea {
  if (typeof value !== "string" || !PRODUCT_AREAS.includes(value as ProductArea)) {
    throw new Error(`${field} must be a supported product area.`);
  }
  return value as ProductArea;
}

function getProductUpdate(value: unknown, index: number): CmsProductUpdate {
  if (!isRecord(value)) throw new Error(`updates[${index}] must be an object.`);
  return {
    id: getSlug(value.id, `updates[${index}].id`),
    date: getString(value.date, `updates[${index}].date`, 40),
    title: getString(value.title, `updates[${index}].title`, 180),
    description: getString(value.description, `updates[${index}].description`, 3000),
    tag: getString(value.tag, `updates[${index}].tag`, 80),
    product: getProductArea(value.product, `updates[${index}].product`),
    imageTitle: getString(value.imageTitle, `updates[${index}].imageTitle`, 120),
    imageUrl: getUrl(value.imageUrl, `updates[${index}].imageUrl`),
  };
}

function getFeaturedUpdate(value: unknown, index: number): FeaturedProductUpdate {
  if (!isRecord(value)) throw new Error(`featured[${index}] must be an object.`);
  return {
    id: getSlug(value.id, `featured[${index}].id`),
    title: getString(value.title, `featured[${index}].title`, 180),
    description: getString(value.description, `featured[${index}].description`, 1000),
    imageUrl: getUrl(value.imageUrl, `featured[${index}].imageUrl`),
    updateId: value.updateId === "" ? "" : getSlug(value.updateId, `featured[${index}].updateId`),
  };
}

function getProductUpdatesContent(value: unknown): ProductUpdatesContent {
  if (
    !isRecord(value) ||
    !Array.isArray(value.featured) ||
    value.featured.length > 30 ||
    !Array.isArray(value.updates) ||
    value.updates.length > 100
  ) {
    throw new Error("Product Updates content must have valid featured and updates lists.");
  }
  const updates = value.updates.map(getProductUpdate);
  const updateIds = new Set(updates.map((item) => item.id));
  const featured = value.featured.map(getFeaturedUpdate);
  const featuredIds = new Set<string>();
  for (const item of featured) {
    if (featuredIds.has(item.id)) throw new Error("Featured update IDs must be unique.");
    featuredIds.add(item.id);
    if (item.updateId && !updateIds.has(item.updateId)) {
      throw new Error(`Featured item "${item.title}" refers to an update that does not exist.`);
    }
  }

  return {
    eyebrow: getString(value.eyebrow, "eyebrow", 100),
    title: getString(value.title, "title", 180),
    description: getString(value.description, "description", 1000),
    featuredHeading: getString(value.featuredHeading, "featuredHeading", 120),
    featured,
    updates,
  };
}

export function isCmsDocumentKey(value: unknown): value is CmsDocumentKey {
  return typeof value === "string" && CMS_DOCUMENT_KEYS.includes(value as CmsDocumentKey);
}

export function parseCmsContent<K extends CmsDocumentKey>(
  key: K,
  value: unknown,
): CmsContentByKey[K] {
  switch (key) {
    case "resource-hub":
      return getResourceHubContent(value) as CmsContentByKey[K];
    case "whitepaper":
      return getWhitepaperContent(value) as CmsContentByKey[K];
    case "product-updates":
      return getProductUpdatesContent(value) as CmsContentByKey[K];
  }
}
