"use client";

import * as React from "react";
import { FileDown, Pin, Plus } from "lucide-react";
import { deleteNotice, saveNotice, togglePinNotice } from "@/actions/notices";
import { FileUploader } from "@/components/admin/FileUploader";
import { RichDataTable } from "@/components/admin/RichDataTable";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Toast, useToast } from "@/components/ui/Toast";
import { createClient } from "@/lib/supabase/client";
import { formatIndianDate } from "@/lib/utils";
import {
  NOTICE_CATEGORIES,
  type Notice,
  type NoticeCategory,
} from "@/types/database";

const createEmptyNotice = () => ({
  id: undefined as string | undefined,
  title: "",
  reference_no: "",
  category: "Circular" as NoticeCategory,
  summary: "",
  body: "",
  pdf_url: "",
  is_pinned: false,
  is_published: true,
  published_date: new Date().toISOString().slice(0, 10),
});

export default function AdminNoticesPage() {
  const { toast, showToast, dismissToast } = useToast();
  const [notices, setNotices] = React.useState<Notice[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [modalOpen, setModalOpen] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const [form, setForm] = React.useState(createEmptyNotice);

  const loadNotices = React.useCallback(async () => {
    setLoading(true);
    try {
      const supabase = createClient();
      const { data } = await supabase
        .from("notices")
        .select("*")
        .order("is_pinned", { ascending: false })
        .order("published_date", { ascending: false });
      setNotices((data ?? []) as Notice[]);
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    loadNotices();
  }, [loadNotices]);

  const openNew = () => {
    setForm(createEmptyNotice());
    setModalOpen(true);
  };

  const openEdit = (n: Notice) => {
    setForm({
      id: n.id,
      title: n.title,
      reference_no: n.reference_no ?? "",
      category: n.category,
      summary: n.summary,
      body: n.body ?? "",
      pdf_url: n.pdf_url ?? "",
      is_pinned: n.is_pinned,
      is_published: n.is_published,
      published_date: n.published_date,
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const res = await saveNotice(form);
    setSaving(false);
    if (!res.success) {
      showToast(res.error ?? "Could not save notice.", "error");
      return;
    }
    showToast(res.message ?? "Notice saved.", "success");
    setModalOpen(false);
    await loadNotices();
  };

  const handlePin = async (n: Notice) => {
    const res = await togglePinNotice(n.id, !n.is_pinned);
    if (!res.success) {
      showToast(res.error ?? "Action failed.", "error");
      return;
    }
    showToast(res.message ?? "Updated pin status.", "success");
    await loadNotices();
  };

  const handleDelete = async (n: Notice) => {
    if (!window.confirm(`Delete notice "${n.title}"?`)) return;
    const res = await deleteNotice(n.id);
    if (!res.success) {
      showToast(res.error ?? "Delete failed.", "error");
      return;
    }
    showToast("Notice deleted.", "success");
    await loadNotices();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-editorial text-3xl font-bold text-navy-900">
            Notices & Circulars
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Publish official Secretariat notices, selection trials, and PDF
            circulars.
          </p>
        </div>
        <Button variant="crimson" onClick={openNew}>
          <Plus className="h-4 w-4" />
          New Notice
        </Button>
      </div>

      {loading ? (
        <div className="py-12 text-center text-sm text-slate-500">
          Loading notices…
        </div>
      ) : (
        <RichDataTable
          rows={notices}
          searchPlaceholder="Search notice title or reference number…"
          searchFilter={(n, q) =>
            n.title.toLowerCase().includes(q) ||
            (n.reference_no?.toLowerCase().includes(q) ?? false) ||
            n.category.toLowerCase().includes(q)
          }
          onEdit={openEdit}
          onDelete={handleDelete}
          extraActions={(n) => (
            <button
              type="button"
              onClick={() => handlePin(n)}
              title={n.is_pinned ? "Unpin" : "Pin to top"}
              className={`rounded-lg p-1.5 transition cursor-pointer ${
                n.is_pinned
                  ? "bg-gold-100 text-gold-600"
                  : "text-slate-400 hover:bg-slate-100 hover:text-navy-900"
              }`}
            >
              <Pin className="h-4 w-4" />
            </button>
          )}
          columns={[
            {
              key: "title",
              header: "Notice",
              render: (n) => (
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-navy-900">
                      {n.title}
                    </span>
                    {n.pdf_url && (
                      <a
                        href={n.pdf_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-crimson-600"
                        title="Open PDF"
                      >
                        <FileDown className="h-4 w-4" />
                      </a>
                    )}
                  </div>
                  <p className="text-xs text-slate-500">
                    {n.reference_no || "No Ref No."}
                  </p>
                </div>
              ),
            },
            {
              key: "category",
              header: "Category",
              render: (n) => <Badge tone="navy">{n.category}</Badge>,
            },
            {
              key: "date",
              header: "Date",
              className: "tabular-nums whitespace-nowrap text-xs text-slate-600",
              render: (n) => formatIndianDate(n.published_date),
            },
            {
              key: "status",
              header: "Status",
              render: (n) => (
                <div className="flex items-center gap-1.5">
                  <Badge tone={n.is_published ? "emerald" : "slate"}>
                    {n.is_published ? "Published" : "Draft"}
                  </Badge>
                  {n.is_pinned && <Badge tone="gold">Pinned</Badge>}
                </div>
              ),
            },
          ]}
        />
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={form.id ? "Edit Notice" : "Publish New Notice"}
        size="lg"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-600">
              Title *
            </label>
            <input
              required
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              className="h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-600">
                Reference No.
              </label>
              <input
                value={form.reference_no}
                onChange={(e) =>
                  setForm((f) => ({ ...f, reference_no: e.target.value }))
                }
                placeholder="BSTTA/CIR/2026/050"
                className="h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-600">
                Category *
              </label>
              <select
                value={form.category}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    category: e.target.value as NoticeCategory,
                  }))
                }
                className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
              >
                {NOTICE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-600">
                Publish Date *
              </label>
              <input
                type="date"
                required
                value={form.published_date}
                onChange={(e) =>
                  setForm((f) => ({ ...f, published_date: e.target.value }))
                }
                className="h-10 w-full rounded-lg border border-slate-300 px-3 text-sm tabular-nums"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-600">
              Summary *
            </label>
            <textarea
              required
              rows={2}
              value={form.summary}
              onChange={(e) =>
                setForm((f) => ({ ...f, summary: e.target.value }))
              }
              className="w-full rounded-lg border border-slate-300 p-3 text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-600">
              Full Notice Text (Optional)
            </label>
            <textarea
              rows={4}
              value={form.body}
              onChange={(e) => setForm((f) => ({ ...f, body: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 p-3 text-sm"
            />
          </div>

          <FileUploader
            label="Circular PDF Attachment"
            bucket="documents"
            accept="application/pdf"
            folder="notices"
            value={form.pdf_url}
            onChange={(url) => setForm((f) => ({ ...f, pdf_url: url }))}
          />

          <div className="flex flex-wrap items-center gap-6 pt-1">
            <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700">
              <input
                type="checkbox"
                checked={form.is_pinned}
                onChange={(e) =>
                  setForm((f) => ({ ...f, is_pinned: e.target.checked }))
                }
                className="h-4 w-4 rounded"
              />
              Pin to top of Notice Board
            </label>
            <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700">
              <input
                type="checkbox"
                checked={form.is_published}
                onChange={(e) =>
                  setForm((f) => ({ ...f, is_published: e.target.checked }))
                }
                className="h-4 w-4 rounded"
              />
              Visible publicly
            </label>
          </div>

          <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="crimson" loading={saving}>
              Save Notice
            </Button>
          </div>
        </form>
      </Modal>

      <Toast toast={toast} onDismiss={dismissToast} />
    </div>
  );
}
