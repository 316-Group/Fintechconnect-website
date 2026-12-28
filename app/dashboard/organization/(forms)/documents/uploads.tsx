"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { AlertCircle, CheckCircle2, Eye, FileText, Trash2, X } from "lucide-react";

/*
 * The files chosen on the Document Upload step.
 *
 * Each file is kept in this browser (IndexedDB) under a key for the document it is for, so it is
 * still there after moving between onboarding steps or reloading. A short list of document
 * metadata is also written to localStorage and included in the server-side final submission.
 * File contents stay in browser storage.
 */

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

/** Where the Review step looks for the list of uploaded documents. */
const REVIEW_STORAGE_KEY = "uploaded_documents_form";
const DB_NAME = "fintec-organization-documents";
const STORE = "uploads";

export type UploadedDocument = {
  /** Which document this is, e.g. "Certificate of Incorporation". */
  key: string;
  /** How the document is described to people. */
  label: string;
  file: File;
  addedAt: number;
};

type UploadsContextValue = {
  uploads: Record<string, UploadedDocument>;
  errors: Record<string, string>;
  /** Checks the file and keeps it as the document for this key, replacing any earlier one. */
  addUpload: (key: string, file: File, label?: string) => void;
  removeUpload: (key: string) => void;
  openPreview: (key: string) => void;
};

const UploadsContext = createContext<UploadsContextValue | null>(null);

export function useDocumentUploads() {
  const value = useContext(UploadsContext);
  if (!value) throw new Error("useDocumentUploads must be used inside <DocumentUploadsProvider>");
  return value;
}

/* ───────── Browser storage (IndexedDB holds the files themselves) ───────── */

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE, { keyPath: "key" });
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function withStore<T>(mode: IDBTransactionMode, run: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await openDb();
  try {
    return await new Promise<T>((resolve, reject) => {
      const request = run(db.transaction(STORE, mode).objectStore(STORE));
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  } finally {
    db.close();
  }
}

const loadStoredUploads = () => withStore<UploadedDocument[]>("readonly", (store) => store.getAll());
const storeUpload = (upload: UploadedDocument) => withStore("readwrite", (store) => store.put(upload));
const deleteStoredUpload = (key: string) => withStore("readwrite", (store) => store.delete(key));

/* ───────── Helpers ───────── */

export function formatFileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

const isImage = (file: File) => file.type.startsWith("image/");
const isPdf = (file: File) => file.type === "application/pdf" || /\.pdf$/i.test(file.name);

function checkFile(file: File) {
  if (file.size > MAX_UPLOAD_BYTES) return `“${file.name}” is ${formatFileSize(file.size)}. Files must be 10 MB or smaller.`;
  if (!isImage(file) && !isPdf(file) && file.type !== "text/plain") return `“${file.name}” isn’t a PDF or image. Please choose a PDF, JPG or PNG.`;
  return null;
}

/** A temporary address for showing a file in the page, released when no longer needed. */
function useObjectUrl(file: File | null | undefined) {
  const [entry, setEntry] = useState<{ file: File; url: string } | null>(null);
  useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    // The address is a browser resource tied to this file, so it's made and released here.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setEntry({ file, url });
    return () => URL.revokeObjectURL(url);
  }, [file]);
  return entry && entry.file === file ? entry.url : null;
}

/** A copy of record without key. */
function without<T>(record: Record<string, T>, key: string) {
  const copy = { ...record };
  delete copy[key];
  return copy;
}

/* ───────── Provider ───────── */

export function DocumentUploadsProvider({ children }: { children: React.ReactNode }) {
  const [uploads, setUploads] = useState<Record<string, UploadedDocument>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loaded, setLoaded] = useState(false);
  const [previewKey, setPreviewKey] = useState<string | null>(null);

  // Bring back files added earlier in this browser.
  useEffect(() => {
    let cancelled = false;
    loadStoredUploads()
      .then((stored) => {
        if (cancelled) return;
        setUploads((current) => {
          const restored: Record<string, UploadedDocument> = {};
          for (const upload of stored) restored[upload.key] = upload;
          return { ...restored, ...current };
        });
      })
      .catch((error) => console.error("Couldn't load saved documents:", error))
      .finally(() => !cancelled && setLoaded(true));
    return () => {
      cancelled = true;
    };
  }, []);

  // Keep the Review step's list in step with what has been added.
  useEffect(() => {
    if (!loaded) return;
    try {
      const documents = Object.values(uploads)
        .sort((a, b) => a.addedAt - b.addedAt)
        .map((upload) => ({ name: upload.file.name, category: upload.label, status: "uploaded" }));
      localStorage.setItem(REVIEW_STORAGE_KEY, JSON.stringify({ documents }));
    } catch (error) {
      console.error("Couldn't save the document list:", error);
    }
  }, [uploads, loaded]);

  const addUpload = useCallback((key: string, file: File, label = key) => {
    const problem = checkFile(file);
    if (problem) {
      setErrors((current) => ({ ...current, [key]: problem }));
      return;
    }
    const upload: UploadedDocument = { key, label, file, addedAt: Date.now() };
    setErrors((current) => without(current, key));
    setUploads((current) => ({ ...current, [key]: upload }));
    storeUpload(upload).catch((error) => console.error("Couldn't save the document in this browser:", error));
  }, []);

  const removeUpload = useCallback((key: string) => {
    setUploads((current) => without(current, key));
    setErrors((current) => without(current, key));
    deleteStoredUpload(key).catch((error) => console.error("Couldn't remove the saved document:", error));
  }, []);

  const value = useMemo(
    () => ({ uploads, errors, addUpload, removeUpload, openPreview: setPreviewKey }),
    [uploads, errors, addUpload, removeUpload]
  );

  const previewing = previewKey ? uploads[previewKey] : undefined;

  return (
    <UploadsContext.Provider value={value}>
      {children}
      {previewing && <PreviewModal upload={previewing} onClose={() => setPreviewKey(null)} />}
    </UploadsContext.Provider>
  );
}

/* ───────── The card shown under an upload button once a file is added ───────── */

export function UploadedFileCard({ docKey }: { docKey: string }) {
  const { uploads, errors, removeUpload, openPreview } = useDocumentUploads();
  const upload = uploads[docKey];
  const error = errors[docKey];
  const thumbnail = useObjectUrl(upload && isImage(upload.file) ? upload.file : null);

  if (!upload && !error) return null;

  return (
    <div className="mt-3 space-y-2">
      {error && (
        <p role="alert" className="flex items-start gap-1.5 text-[11px] font-medium text-red-600">
          <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-px" />
          {error}
        </p>
      )}

      {upload && (
        <div className="flex items-center gap-3 rounded-lg border border-emerald-200 bg-emerald-50/60 p-2.5">
          <button
            type="button"
            onClick={() => openPreview(docKey)}
            className="w-12 h-12 shrink-0 overflow-hidden rounded-md border border-slate-200 bg-white flex items-center justify-center cursor-pointer hover:border-blue-400 transition"
            aria-label={`Preview ${upload.file.name}`}
          >
            {thumbnail ? (
              <img src={thumbnail} alt="" className="w-full h-full object-cover" />
            ) : (
              <span className="flex flex-col items-center text-red-500">
                <FileText className="w-5 h-5" />
                <span className="text-[8px] font-bold leading-none mt-0.5">{isPdf(upload.file) ? "PDF" : "FILE"}</span>
              </span>
            )}
          </button>

          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-slate-800" title={upload.file.name}>
              {upload.file.name}
            </p>
            <p className="mt-0.5 flex items-center gap-1 text-[11px] font-medium text-emerald-700">
              <CheckCircle2 className="w-3 h-3" />
              Uploaded · {formatFileSize(upload.file.size)}
            </p>
          </div>

          <button
            type="button"
            onClick={() => openPreview(docKey)}
            className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold text-blue-700 hover:bg-blue-100/70 cursor-pointer transition"
          >
            <Eye className="w-3.5 h-3.5" />
            Preview
          </button>
          <button
            type="button"
            onClick={() => removeUpload(docKey)}
            className="rounded-md p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 cursor-pointer transition"
            aria-label={`Remove ${upload.file.name}`}
            title="Remove file"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}

/* ───────── Full-size preview ───────── */

function PreviewModal({ upload, onClose }: { upload: UploadedDocument; onClose: () => void }) {
  const url = useObjectUrl(upload.file);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && onClose();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm"
      onClick={onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Preview of ${upload.file.name}`}
        onClick={(event) => event.stopPropagation()}
        className="flex h-[85vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-4 py-3">
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-slate-800">{upload.label}</p>
            <p className="truncate text-xs text-slate-500">
              {upload.file.name} · {formatFileSize(upload.file.size)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            autoFocus
            className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800 cursor-pointer transition"
            aria-label="Close preview"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex flex-1 items-center justify-center overflow-auto bg-slate-100">
          {!url ? null : isImage(upload.file) ? (
            <img src={url} alt={upload.label} className="max-h-full max-w-full object-contain" />
          ) : (
            <iframe src={url} title={`Preview of ${upload.file.name}`} className="h-full w-full bg-white" />
          )}
        </div>
      </div>
    </div>
  );
}
