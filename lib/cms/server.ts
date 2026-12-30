import "server-only";

import type { Prisma } from "@/lib/generated/prisma/client";
import { db } from "@/lib/db";
import { CMS_DEFAULTS } from "@/lib/cms/default-content";
import {
  CMS_DOCUMENT_KEYS,
  type CmsContentByKey,
  type CmsDocumentKey,
  type CmsEditorDocument,
} from "@/lib/cms/types";
import { parseCmsContent } from "@/lib/cms/validation";

function toPrismaJson(value: CmsContentByKey[CmsDocumentKey]): Prisma.InputJsonValue {
  return JSON.parse(JSON.stringify(value)) as Prisma.InputJsonValue;
}

export async function getPublishedCmsContent<K extends CmsDocumentKey>(
  key: K,
): Promise<CmsContentByKey[K]> {
  if (process.env.DEPLOY_TARGET === "github-pages") return CMS_DEFAULTS[key];

  const document = await db.cmsDocument.findUnique({ where: { key } });
  if (!document) return CMS_DEFAULTS[key];
  return parseCmsContent(key, document.publishedContent);
}

export type CmsEditorDocuments = {
  [K in CmsDocumentKey]: CmsEditorDocument<K>;
};

export async function getCmsEditorDocuments(): Promise<CmsEditorDocuments> {
  const documents = await db.cmsDocument.findMany({
    where: { key: { in: [...CMS_DOCUMENT_KEYS] } },
  });
  const documentsByKey = new Map(documents.map((document) => [document.key, document]));

  function getDocument<K extends CmsDocumentKey>(key: K): CmsEditorDocument<K> {
    const document = documentsByKey.get(key);
    return {
      key,
      draftContent: document
        ? parseCmsContent(key, document.draftContent)
        : CMS_DEFAULTS[key],
      publishedContent: document
        ? parseCmsContent(key, document.publishedContent)
        : CMS_DEFAULTS[key],
      publishedAt: document?.publishedAt?.toISOString() ?? null,
      updatedAt: document?.updatedAt.toISOString() ?? null,
    };
  }

  return {
    "resource-hub": getDocument("resource-hub"),
    whitepaper: getDocument("whitepaper"),
    "product-updates": getDocument("product-updates"),
  };
}

export async function saveCmsDocument(
  key: CmsDocumentKey,
  content: CmsContentByKey[CmsDocumentKey],
  action: "save-draft" | "publish",
  actor: { id: string; email: string },
) {
  const contentJson = toPrismaJson(content);
  const defaultJson = toPrismaJson(CMS_DEFAULTS[key]);
  const publishedAt = action === "publish" ? new Date() : null;

  return db.$transaction(async (transaction) => {
    const document = await transaction.cmsDocument.upsert({
      where: { key },
      create: {
        key,
        draftContent: contentJson,
        publishedContent: action === "publish" ? contentJson : defaultJson,
        updatedById: actor.id,
        publishedAt,
      },
      update: {
        draftContent: contentJson,
        updatedById: actor.id,
        ...(action === "publish"
          ? { publishedContent: contentJson, publishedAt: new Date() }
          : {}),
      },
    });

    await transaction.cmsAuditEntry.create({
      data: {
        documentKey: key,
        actorId: actor.id,
        actorEmail: actor.email,
        action: action === "publish" ? "PUBLISHED" : "DRAFT_SAVED",
      },
    });

    return {
      key,
      draftContent: parseCmsContent(key, document.draftContent),
      publishedContent: parseCmsContent(key, document.publishedContent),
      publishedAt: document.publishedAt?.toISOString() ?? null,
      updatedAt: document.updatedAt.toISOString(),
    } as CmsEditorDocument;
  });
}
