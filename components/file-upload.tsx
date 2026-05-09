"use client";

import { FileImage, Loader2, X } from "lucide-react";
import Image from "next/image";
import { useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";

interface FileUploadProps {
  value: string;
  onChange: (url: string) => void;
  endpoint: "serverImage" | "messageFile";
}

export function FileUpload({ value, onChange, endpoint }: FileUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const supabase = createClient();

  const bucket = endpoint === "serverImage" ? "server-images" : "message-files";
  const accept = endpoint === "serverImage" ? "image/*" : "image/*,application/pdf";

  async function handleUpload(file: File) {
    setUploading(true);
    setError(null);
    try {
      const ext = file.name.split(".").pop();
      const filename = `${crypto.randomUUID()}.${ext}`;
      const { error: uploadError } = await supabase.storage
        .from(bucket)
        .upload(filename, file, { upsert: false });
      if (uploadError) throw uploadError;

      const { data } = supabase.storage.from(bucket).getPublicUrl(filename);
      onChange(data.publicUrl);
    } catch {
      setError("Upload failed. Try again.");
    } finally {
      setUploading(false);
    }
  }

  if (value) {
    return (
      <div className="relative h-20 w-20">
        <Image src={value} alt="Upload" fill sizes="80px" className="rounded-full object-cover" />
        <button
          type="button"
          onClick={() => onChange("")}
          className="absolute -right-1 -top-1 rounded-full bg-rose-500 p-1 text-white shadow-sm"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    );
  }

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) void handleUpload(file);
        }}
      />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={uploading}
        className="flex h-20 w-20 cursor-pointer flex-col items-center justify-center rounded-full border-2 border-dashed border-zinc-300 bg-zinc-100 dark:border-zinc-600 dark:bg-zinc-800"
      >
        {uploading ? (
          <Loader2 className="h-6 w-6 animate-spin text-zinc-500" />
        ) : (
          <FileImage className="h-6 w-6 text-zinc-500" />
        )}
      </button>
      {error && <p className="mt-1 text-xs text-rose-500">{error}</p>}
    </div>
  );
}
