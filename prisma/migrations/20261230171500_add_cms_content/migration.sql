CREATE TYPE "CmsAction" AS ENUM ('DRAFT_SAVED', 'PUBLISHED');

CREATE TABLE "CmsDocument" (
    "key" TEXT NOT NULL,
    "draftContent" JSONB NOT NULL,
    "publishedContent" JSONB NOT NULL,
    "updatedById" TEXT,
    "publishedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CmsDocument_pkey" PRIMARY KEY ("key")
);

CREATE TABLE "CmsAuditEntry" (
    "id" TEXT NOT NULL,
    "documentKey" TEXT NOT NULL,
    "actorId" TEXT NOT NULL,
    "actorEmail" TEXT NOT NULL,
    "action" "CmsAction" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CmsAuditEntry_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "CmsAuditEntry_documentKey_createdAt_idx" ON "CmsAuditEntry"("documentKey", "createdAt");
CREATE INDEX "CmsAuditEntry_actorId_createdAt_idx" ON "CmsAuditEntry"("actorId", "createdAt");

ALTER TABLE "CmsAuditEntry"
ADD CONSTRAINT "CmsAuditEntry_documentKey_fkey"
FOREIGN KEY ("documentKey") REFERENCES "CmsDocument"("key")
ON DELETE CASCADE ON UPDATE CASCADE;
