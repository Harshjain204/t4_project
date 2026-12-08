import type { SupabaseClient } from "@supabase/supabase-js";
import { MEDIA_BUCKET } from "./supabase";

/** Uploads a file to the public media bucket and returns its public URL. */
export async function uploadMedia(sb: SupabaseClient, file: File, folder: "payouts" | "videos" | "ideas" | "avatar"): Promise<string> {
  const ext = file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "bin";
  const path = `${folder}/${crypto.randomUUID()}.${ext}`;
  const { error } = await sb.storage.from(MEDIA_BUCKET).upload(path, file, { cacheControl: "31536000", upsert: false, contentType: file.type });
  if (error) throw error;
  return sb.storage.from(MEDIA_BUCKET).getPublicUrl(path).data.publicUrl;
}

/** Deletes a file previously uploaded to the media bucket (ignores external URLs). */
export async function deleteMedia(sb: SupabaseClient, publicUrl: string | null) {
  if (!publicUrl) return;
  const marker = `/storage/v1/object/public/${MEDIA_BUCKET}/`;
  const i = publicUrl.indexOf(marker);
  if (i === -1) return;
  await sb.storage.from(MEDIA_BUCKET).remove([publicUrl.slice(i + marker.length)]);
}
