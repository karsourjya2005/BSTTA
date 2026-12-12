"use client";

import * as React from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { deleteGalleryPhoto, saveGalleryPhoto } from "@/actions/gallery";
import { FileUploader } from "@/components/admin/FileUploader";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Toast, useToast } from "@/components/ui/Toast";
import { createClient } from "@/lib/supabase/client";
import { formatIndianDate } from "@/lib/utils";
import type { GalleryPhoto } from "@/types/database";

const createEmptyPhoto = () => ({
  id: undefined as string | undefined,
  title: "",
  album_tag: "State Championships",
  caption: "",
  location: "Kolkata",
  event_date: new Date().toISOString().slice(0, 10),
  photographer: "BSTTA Media Wing",
  image_url: "",
  display_order: 10,
  is_published: true,
});

export default function AdminGalleryPage() {
  const { toast, showToast, dismissToast } = useToast();
  const [photos, setPhotos] = React.useState<GalleryPhoto[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [modalOpen, setModalOpen] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const [form, setForm] = React.useState(createEmptyPhoto);

  const loadPhotos = React.useCallback(async () => {
    setLoading(true);
    try {
      const supabase = createClient();
      const { data } = await supabase
        .from("gallery_photos")
        .select("*")
        .order("display_order", { ascending: true })
        .order("event_date", { ascending: false });
      setPhotos((data ?? []) as GalleryPhoto[]);
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    loadPhotos();
  }, [loadPhotos]);

  const openEdit = (p: GalleryPhoto) => {
    setForm({
      id: p.id,
      title: p.title,
      album_tag: p.album_tag,
      caption: p.caption ?? "",
      location: p.location ?? "",
      event_date: p.event_date,
      photographer: p.photographer ?? "",
      image_url: p.image_url,
      display_order: p.display_order,
      is_published: p.is_published,
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const res = await saveGalleryPhoto({
      ...form,
      display_order: Number(form.display_order),
    });
    setSaving(false);
    if (!res.success) {
      showToast(res.error ?? "Save failed.", "error");
      return;
    }
    showToast(res.message ?? "Gallery photo saved.", "success");
    setModalOpen(false);
    await loadPhotos();
  };

  const handleDelete = async (p: GalleryPhoto) => {
    if (!window.confirm(`Delete photo "${p.title}"?`)) return;
    const res = await deleteGalleryPhoto(p.id);
    if (!res.success) {
      showToast(res.error ?? "Delete failed.", "error");
      return;
    }
    showToast("Photo deleted.", "success");
    await loadPhotos();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-editorial text-3xl font-bold text-navy-900">
            Gallery Photos
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Upload, tag, and order event photography for Section 5 (Gallery).
          </p>
        </div>
        <Button
          variant="crimson"
          onClick={() => {
            setForm(createEmptyPhoto());
            setModalOpen(true);
          }}
        >
          <Plus className="h-4 w-4" />
          Upload Photo
        </Button>
      </div>

      {loading ? (
        <div className="py-12 text-center text-sm text-slate-500">
          Loading gallery photos…
        </div>
      ) : photos.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center text-sm text-slate-500">
          No gallery photos yet. Click &ldquo;Upload Photo&rdquo; to add your
          first championship image.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {photos.map((photo) => (
            <div
              key={photo.id}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs"
            >
              <div className="relative aspect-[16/10] bg-slate-100">
                <img
                  src={photo.image_url}
                  alt={photo.title}
                  className="h-full w-full object-cover"
                />
                <div className="absolute left-3 top-3 flex items-center gap-1.5">
                  <Badge tone="navy" className="bg-navy-950/80 text-white ring-0">
                    {photo.album_tag}
                  </Badge>
                  {!photo.is_published && <Badge tone="amber">Draft</Badge>}
                </div>
              </div>
              <div className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-bold text-navy-900">
                      {photo.title}
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
                      {formatIndianDate(photo.event_date)}
                      {photo.location ? ` · ${photo.location}` : ""} · Order #
                      {photo.display_order}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEdit(photo)}
                      aria-label="Edit photo"
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-navy-900 cursor-pointer"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(photo)}
                      aria-label="Delete photo"
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                {photo.caption && (
                  <p className="mt-2 line-clamp-2 text-xs text-slate-600">
                    {photo.caption}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={form.id ? "Edit Gallery Photo" : "Upload Gallery Photo"}
        size="lg"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <FileUploader
            label="Photo File *"
            bucket="gallery"
            accept="image/*"
            folder="events"
            value={form.image_url}
            onChange={(url) => setForm((f) => ({ ...f, image_url: url }))}
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-600">
                Photo Title *
              </label>
              <input
                required
                value={form.title}
                onChange={(e) =>
                  setForm((f) => ({ ...f, title: e.target.value }))
                }
                className="h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-600">
                Album / Event Tag *
              </label>
              <input
                required
                value={form.album_tag}
                onChange={(e) =>
                  setForm((f) => ({ ...f, album_tag: e.target.value }))
                }
                placeholder="e.g. State Championships"
                className="h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-600">
                Event Date *
              </label>
              <input
                type="date"
                required
                value={form.event_date}
                onChange={(e) =>
                  setForm((f) => ({ ...f, event_date: e.target.value }))
                }
                className="h-10 w-full rounded-lg border border-slate-300 px-3 text-sm tabular-nums"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-600">
                Location
              </label>
              <input
                value={form.location}
                onChange={(e) =>
                  setForm((f) => ({ ...f, location: e.target.value }))
                }
                className="h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-600">
                Photographer / Credit
              </label>
              <input
                value={form.photographer}
                onChange={(e) =>
                  setForm((f) => ({ ...f, photographer: e.target.value }))
                }
                className="h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-600">
                Display Order
              </label>
              <input
                type="number"
                min={0}
                value={form.display_order}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    display_order: Number(e.target.value),
                  }))
                }
                className="h-10 w-full rounded-lg border border-slate-300 px-3 text-sm tabular-nums"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-600">
              Caption
            </label>
            <textarea
              rows={2}
              value={form.caption}
              onChange={(e) =>
                setForm((f) => ({ ...f, caption: e.target.value }))
              }
              className="w-full rounded-lg border border-slate-300 p-3 text-sm"
            />
          </div>

          <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700">
            <input
              type="checkbox"
              checked={form.is_published}
              onChange={(e) =>
                setForm((f) => ({ ...f, is_published: e.target.checked }))
              }
              className="h-4 w-4 rounded"
            />
            Visible publicly in Gallery section
          </label>

          <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="crimson" loading={saving}>
              Save Photo
            </Button>
          </div>
        </form>
      </Modal>

      <Toast toast={toast} onDismiss={dismissToast} />
    </div>
  );
}
