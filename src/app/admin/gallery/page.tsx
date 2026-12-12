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
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col justify-between gap-3.5 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-[11px] font-semibold text-slate-600">
            <span className="h-1.5 w-1.5 rounded-full bg-[#3B82F6]" />
            Section 6 · Gallery
          </span>
          <h1 className="mt-2.5 text-xl font-semibold tracking-tight text-[#0D1526] sm:text-3xl sm:font-medium">
            Photo Gallery
          </h1>
          <p className="mt-1 text-[13px] leading-relaxed text-slate-500 sm:text-sm">
            Upload and organize event photographs shown in the Gallery section.
          </p>
        </div>
        <Button
          variant="primary"
          onClick={() => {
            setForm(createEmptyPhoto());
            setModalOpen(true);
          }}
          className="w-full sm:w-auto"
        >
          <Plus className="h-4 w-4 text-[#38BDF8]" />
          Add Photo
        </Button>
      </div>

      {loading ? (
        <div className="py-12 text-center text-sm text-slate-500">
          Loading gallery photos...
        </div>
      ) : photos.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center text-sm text-slate-500">
          No gallery photos yet. Tap &ldquo;Add Photo&rdquo; to upload your
          first championship image.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
          {photos.map((photo) => (
            <div
              key={photo.id}
              className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-2xs"
            >
              <div className="relative aspect-[16/10] bg-slate-100">
                <img
                  src={photo.image_url}
                  alt={photo.title}
                  className="h-full w-full object-cover"
                />
                <div className="absolute left-3 top-3 flex items-center gap-1.5">
                  <Badge tone="navy" className="bg-[#0D1526]/80 text-white ring-0">
                    {photo.album_tag}
                  </Badge>
                  {!photo.is_published && <Badge tone="amber">Draft</Badge>}
                </div>
              </div>
              <div className="p-4">
                <h3 className="line-clamp-1 text-sm font-semibold text-[#0D1526]">
                  {photo.title}
                </h3>
                <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
                  {formatIndianDate(photo.event_date)}
                  {photo.location ? ` · ${photo.location}` : ""} · #
                  {photo.display_order}
                </p>
                {photo.caption && (
                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-600">
                    {photo.caption}
                  </p>
                )}

                <div className="mt-3.5 flex items-center justify-end gap-2 border-t border-slate-100 pt-3">
                  <button
                    type="button"
                    onClick={() => openEdit(photo)}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 text-xs font-semibold text-[#0D1526] transition active:scale-95 hover:border-[#0D1526] hover:bg-[#F5F7FA] cursor-pointer"
                  >
                    <Pencil className="h-3.5 w-3.5 text-[#3B82F6]" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(photo)}
                    aria-label="Delete photo"
                    className="inline-flex min-h-[36px] items-center gap-1 rounded-full border border-red-200/80 bg-red-50/70 px-3 text-xs font-semibold text-red-600 transition active:scale-95 hover:bg-red-100 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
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

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#0D1526]">
                Photo Title *
              </label>
              <input
                required
                value={form.title}
                onChange={(e) =>
                  setForm((f) => ({ ...f, title: e.target.value }))
                }
                className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-base text-[#0D1526] focus:border-[#3B82F6] focus:outline-none sm:text-sm"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#0D1526]">
                Album / Event Tag *
              </label>
              <input
                required
                value={form.album_tag}
                onChange={(e) =>
                  setForm((f) => ({ ...f, album_tag: e.target.value }))
                }
                placeholder="e.g. State Championships"
                className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-base text-[#0D1526] focus:border-[#3B82F6] focus:outline-none sm:text-sm"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#0D1526]">
                Event Date *
              </label>
              <input
                type="date"
                required
                value={form.event_date}
                onChange={(e) =>
                  setForm((f) => ({ ...f, event_date: e.target.value }))
                }
                className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-base tabular-nums text-[#0D1526] focus:border-[#3B82F6] focus:outline-none sm:text-sm"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#0D1526]">
                Location
              </label>
              <input
                value={form.location}
                onChange={(e) =>
                  setForm((f) => ({ ...f, location: e.target.value }))
                }
                className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-base text-[#0D1526] focus:border-[#3B82F6] focus:outline-none sm:text-sm"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#0D1526]">
                Photographer / Credit
              </label>
              <input
                value={form.photographer}
                onChange={(e) =>
                  setForm((f) => ({ ...f, photographer: e.target.value }))
                }
                className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-base text-[#0D1526] focus:border-[#3B82F6] focus:outline-none sm:text-sm"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#0D1526]">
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
                className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-base tabular-nums text-[#0D1526] focus:border-[#3B82F6] focus:outline-none sm:text-sm"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#0D1526]">
              Caption
            </label>
            <textarea
              rows={2}
              value={form.caption}
              onChange={(e) =>
                setForm((f) => ({ ...f, caption: e.target.value }))
              }
              className="w-full rounded-2xl border border-slate-200 bg-white p-3.5 text-base text-[#0D1526] focus:border-[#3B82F6] focus:outline-none sm:text-sm"
            />
          </div>

          <label className="flex items-center gap-2.5 rounded-2xl bg-[#F5F7FA] p-3.5 text-sm font-medium text-[#0D1526] cursor-pointer">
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

          <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
            <Button
              variant="outline"
              onClick={() => setModalOpen(false)}
              className="w-full sm:w-auto"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              loading={saving}
              className="w-full sm:w-auto"
            >
              Save Photo
            </Button>
          </div>
        </form>
      </Modal>

      <Toast toast={toast} onDismiss={dismissToast} />
    </div>
  );
}
