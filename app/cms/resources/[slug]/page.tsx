import Link from "next/link";
import { getCmsAccess } from "@/lib/cms/authorization";
import { getCmsEditorDocuments } from "@/lib/cms/server";
import ResourceArticlePageEditor from "./ResourceArticlePageEditor";

export const metadata = {
  title: "Edit Article | FintecConnect CMS",
  robots: { index: false, follow: false },
};

export default async function CmsResourceArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const access = await getCmsAccess();

  if (access.status === "signed-out") {
    return (
      <main className="min-h-screen bg-slate-950 px-6 py-24 text-white">
        <div className="mx-auto max-w-xl rounded-2xl border border-white/10 bg-white/5 p-8">
          <h1 className="text-3xl font-semibold">Sign in to the CMS</h1>
          <p className="mt-3 text-slate-300">
            You need an account to manage site content.
          </p>
          <Link
            className="mt-6 inline-flex rounded-lg bg-blue-600 px-5 py-3 font-medium text-white hover:bg-blue-500"
            href="/signin"
          >
            Sign in
          </Link>
        </div>
      </main>
    );
  }

  if (access.status === "forbidden") {
    return (
      <main className="min-h-screen bg-slate-950 px-6 py-24 text-white">
        <div className="mx-auto max-w-xl rounded-2xl border border-white/10 bg-white/5 p-8">
          <h1 className="text-3xl font-semibold">CMS access required</h1>
          <p className="mt-3 text-slate-300">
            This signed-in account is not authorized to edit site content.
          </p>
        </div>
      </main>
    );
  }

  const { slug } = await params;
  const documents = await getCmsEditorDocuments();

  return (
    <ResourceArticlePageEditor
      initialDocument={documents["resource-hub"]}
      slug={slug}
      editorEmail={access.user.email}
    />
  );
}
