import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import {
  CmsAuthorizationError,
  requireCmsEditor,
} from "@/lib/cms/authorization";
import { getCmsEditorDocuments, saveCmsDocument } from "@/lib/cms/server";
import { isCmsDocumentKey, parseCmsContent } from "@/lib/cms/validation";

export async function GET() {
  try {
    await requireCmsEditor();
  } catch (error) {
    if (error instanceof CmsAuthorizationError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    throw error;
  }

  const documents = await getCmsEditorDocuments();
  return NextResponse.json(documents, {
    headers: { "Cache-Control": "private, no-store" },
  });
}

export async function PUT(request: Request) {
  let user;
  try {
    user = await requireCmsEditor();
  } catch (error) {
    if (error instanceof CmsAuthorizationError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    throw error;
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  if (
    typeof body !== "object" ||
    body === null ||
    !("key" in body) ||
    !("action" in body) ||
    !("content" in body) ||
    !isCmsDocumentKey(body.key) ||
    (body.action !== "save-draft" && body.action !== "publish")
  ) {
    return NextResponse.json({ error: "A valid document key, action, and content are required." }, { status: 400 });
  }

  let content;
  try {
    content = parseCmsContent(body.key, body.content);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Content validation failed." },
      { status: 400 },
    );
  }

  const document = await saveCmsDocument(body.key, content, body.action, {
    id: user.id,
    email: user.email,
  });

  if (body.action === "publish") {
    if (body.key === "resource-hub") {
      revalidatePath("/resources", "layout");
    } else if (body.key === "whitepaper") {
      revalidatePath("/whitepaper");
    } else {
      revalidatePath("/productupdates");
    }
  }

  return NextResponse.json(document, {
    headers: { "Cache-Control": "private, no-store" },
  });
}
