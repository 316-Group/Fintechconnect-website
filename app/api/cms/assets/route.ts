import { randomUUID } from "node:crypto";
import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { NextResponse } from "next/server";
import {
  CmsAuthorizationError,
  requireCmsEditor,
} from "@/lib/cms/authorization";

export const runtime = "nodejs";

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const FILE_TYPES = {
  "image/jpeg": { extension: "jpg", signature: (bytes: Buffer) => bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff },
  "image/png": { extension: "png", signature: (bytes: Buffer) => bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])) },
  "image/webp": { extension: "webp", signature: (bytes: Buffer) => bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP" },
  "application/pdf": { extension: "pdf", signature: (bytes: Buffer) => bytes.toString("ascii", 0, 5) === "%PDF-" },
} as const;

export async function POST(request: Request) {
  try {
    await requireCmsEditor();
  } catch (error) {
    if (error instanceof CmsAuthorizationError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    throw error;
  }

  const bucket = process.env.CMS_S3_BUCKET;
  const region = process.env.CMS_S3_REGION;
  const baseUrl = process.env.CMS_ASSET_BASE_URL?.replace(/\/+$/, "");
  if (!bucket || !region || !baseUrl) {
    return NextResponse.json(
      { error: "Asset uploads are not configured. Set CMS_S3_BUCKET, CMS_S3_REGION, and CMS_ASSET_BASE_URL." },
      { status: 503 },
    );
  }

  try {
    const base = new URL(baseUrl);
    if (base.protocol !== "https:" && base.protocol !== "http:") {
      return NextResponse.json({ error: "CMS_ASSET_BASE_URL must use HTTP or HTTPS." }, { status: 503 });
    }
  } catch {
    return NextResponse.json({ error: "CMS_ASSET_BASE_URL must be a valid HTTP(S) URL." }, { status: 503 });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Request must contain a file upload." }, { status: 400 });
  }

  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0 || file.size > MAX_FILE_SIZE) {
    return NextResponse.json({ error: "Choose a file smaller than 10 MB." }, { status: 400 });
  }

  const fileType = FILE_TYPES[file.type as keyof typeof FILE_TYPES];
  if (!fileType) {
    return NextResponse.json({ error: "Only JPEG, PNG, WebP images, and PDF files are supported." }, { status: 400 });
  }

  const bytes = Buffer.from(await file.arrayBuffer());
  if (!fileType.signature(bytes)) {
    return NextResponse.json({ error: "The file contents do not match the selected file type." }, { status: 400 });
  }

  const key = `cms-assets/${randomUUID()}.${fileType.extension}`;
  const client = new S3Client({ region });
  try {
    await client.send(new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: bytes,
      ContentLength: bytes.byteLength,
      ContentType: file.type,
      CacheControl: "public, max-age=31536000, immutable",
    }));
  } catch (error) {
    console.error("[cms:asset-upload] S3 upload failed", error);
    return NextResponse.json(
      { error: "The asset could not be uploaded. Check the bucket policy and application IAM permissions." },
      { status: 502 },
    );
  }

  return NextResponse.json({ url: `${baseUrl}/${key}` });
}
