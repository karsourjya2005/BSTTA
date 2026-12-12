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
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col justify-between gap-3.5 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-[11px] font-semibold text-slate-600">
            <span className="h-1.5 w-1.5 rounded-full bg-[#3B82F6]" />
            Section 3 · Notices
          </span>
          <h1 className="mt-2.5 text-xl font-semibold tracking-tight text-[#0D1526] sm:text-3xl sm:font-medium">
            Official Notices &amp; Circulars
          </h1>
          <p className="mt-1 text-[13px] leading-relaxed text-slate-500 sm:text-sm">
            Post a circular or attach a PDF. The newest notice appears first on
            the website.
          </p>
        </div>
        <Button
          variant="primary"
          onClick={openNew}
          className="w-full sm:w-auto"
        >
          <Plus className="h-4 w-4 text-[#38BDF8]" />
          Add Notice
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
              className={`inline-flex min-h-[38px] items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold transition active:scale-95 md:min-h-0 md:p-1.5 cursor-pointer ${
                n.is_pinned
                  ? "bg-sky-50 text-[#3B82F6]"
                  : "bg-[#F5F7FA] text-slate-500 hover:bg-slate-100 hover:text-[#0D1526] md:bg-transparent"
              }`}
            >
              <Pin className="h-3.5 w-3.5" />
              <span className="md:hidden">{n.is_pinned ? "Pinned" : "Pin"}</span>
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
                        className="text-[#3B82F6] hover:text-[#0D1526]"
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
                  {n.is_pinned && <Badge tone="sky">Pinned</Badge>}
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
            <label className="mb-1.5 block text-xs font-semibold text-[#0D1526]">
              Notice Title *
            </label>
            <input
              required
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-base text-[#0D1526] focus:border-[#3B82F6] focus:outline-none sm:text-sm"
            />
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#0D1526]">
                Reference No.
              </label>
              <input
                value={form.reference_no}
                onChange={(e) =>
                  setForm((f) => ({ ...f, reference_no: e.target.value }))
                }
                placeholder="BSTTA/CIR/2026/050"
                className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-base text-[#0D1526] focus:border-[#3B82F6] focus:outline-none sm:text-sm"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#0D1526]">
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
                className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-base text-[#0D1526] focus:border-[#3B82F6] focus:outline-none sm:text-sm"
              >
                {NOTICE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#0D1526]">
                Publish Date *
              </label>
              <input
                type="date"
                required
                value={form.published_date}
                onChange={(e) =>
                  setForm((f) => ({ ...f, published_date: e.target.value }))
                }
                className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-base tabular-nums text-[#0D1526] focus:border-[#3B82F6] focus:outline-none sm:text-sm"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#0D1526]">
              Short Summary *
            </label>
            <textarea
              required
              rows={2}
              value={form.summary}
              onChange={(e) =>
                setForm((f) => ({ ...f, summary: e.target.value }))
              }
              className="w-full rounded-2xl border border-slate-200 bg-white p-3.5 text-base text-[#0D1526] focus:border-[#3B82F6] focus:outline-none sm:text-sm"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#0D1526]">
              Full Notice Text (Optional)
            </label>
            <textarea
              rows={4}
              value={form.body}
              onChange={(e) => setForm((f) => ({ ...f, body: e.target.value }))}
              className="w-full rounded-2xl border border-slate-200 bg-white p-3.5 text-base text-[#0D1526] focus:border-[#3B82F6] focus:outline-none sm:text-sm"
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

          <div className="flex flex-col gap-3 rounded-2xl bg-[#F5F7FA] p-3.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-6">
            <label className="inline-flex items-center gap-2.5 text-sm font-medium text-[#0D1526] cursor-pointer">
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
            <label className="inline-flex items-center gap-2.5 text-sm font-medium text-[#0D1526] cursor-pointer">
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
              Save Notice
            </Button>
          </div>
        </form>
      </Modal>

      <Toast toast={toast} onDismiss={dismissToast} />
    </div>
  );
}
