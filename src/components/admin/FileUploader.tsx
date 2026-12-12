"use client";

import * as React from "react";
import { CheckCircle2, FileUp, Loader2, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/utils";

export interface FileUploaderProps {
  label: string;
  bucket: "documents" | "gallery" | "banners";
  accept: string;
  value: string;
  onChange: (url: string) => void;
  folder?: string;
  helperText?: string;
}

export function FileUploader({
  label,
  bucket,
  accept,
  value,
  onChange,
  folder = "uploads",
  helperText,
}: FileUploaderProps) {
  const [uploading, setUploading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);

  const isPdf = accept.includes("pdf");

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);

    if (!isSupabaseConfigured()) {
      setError("Storage is not connected yet.");
      return;
    }

    setUploading(true);
    try {
      const supabase = createClient();
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
      const filePath = `${folder}/${Date.now()}-${safeName}`;

      const { error: uploadError } = await supabase.storage
        .from(bucket)
        .upload(filePath, file, {
          cacheControl: "3600",
          upsert: false,
        });

      if (uploadError) {
        setError(uploadError.message);
        return;
      }

      const { data } = supabase.storage.from(bucket).getPublicUrl(filePath);
      onChange(data.publicUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-semibold text-[#0D1526]">
        {label}
      </label>

      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          onChange={handleFileChange}
          className="hidden"
        />

        <button
          type="button"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
          className="inline-flex min-h-[44px] w-full shrink-0 items-center justify-center gap-2 rounded-2xl bg-[#0D1526] px-4 text-xs font-semibold text-white transition active:scale-[0.98] hover:bg-[#1a2845] disabled:opacity-50 sm:w-auto cursor-pointer"
        >
          {uploading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <FileUp className="h-4 w-4 text-[#38BDF8]" />
          )}
          {uploading
            ? "Uploading..."
            : isPdf
            ? "Choose PDF from Device"
            : "Choose Photo from Device"}
        </button>

        <div className="flex flex-1 items-center gap-2">
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Or paste a link (optional)"
            className="h-11 min-w-0 flex-1 rounded-2xl border border-slate-200 bg-white px-3.5 text-base text-[#0D1526] placeholder:text-slate-400 focus:border-[#3B82F6] focus:outline-none sm:text-sm"
          />

          {value && (
            <button
              type="button"
              onClick={() => onChange("")}
              aria-label={`Remove ${label}`}
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-500 transition active:scale-95 hover:bg-red-50 hover:text-red-600 cursor-pointer"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {value && !error && (
        <p className="inline-flex items-center gap-1.5 text-xs text-emerald-700">
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
          <span>File attached.</span>
          <a
            href={value}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold underline"
          >
            Open file
          </a>
        </p>
      )}

      {helperText && !error && (
        <p className="text-xs leading-relaxed text-slate-500">{helperText}</p>
      )}

      {error && <p className="text-xs font-medium text-red-600">{error}</p>}
    </div>
  );
}
