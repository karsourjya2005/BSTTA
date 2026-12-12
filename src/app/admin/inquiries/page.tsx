"use client";

import * as React from "react";
import { Eye, Mail, Phone } from "lucide-react";
import { deleteInquiry, updateInquiryStatus } from "@/actions/inquiries";
import { RichDataTable } from "@/components/admin/RichDataTable";
import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Toast, useToast } from "@/components/ui/Toast";
import { createClient } from "@/lib/supabase/client";
import { formatIndianDate } from "@/lib/utils";
import {
  INQUIRY_STATUSES,
  type Inquiry,
  type InquiryStatus,
} from "@/types/database";

const STATUS_TONE: Record<InquiryStatus, BadgeTone> = {
  New: "crimson",
  "In Review": "amber",
  Resolved: "emerald",
  Archived: "slate",
};

export default function AdminInquiriesPage() {
  const { toast, showToast, dismissToast } = useToast();
  const [inquiries, setInquiries] = React.useState<Inquiry[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [statusFilter, setStatusFilter] = React.useState<string>("All");
  const [selected, setSelected] = React.useState<Inquiry | null>(null);
  const [statusInput, setStatusInput] = React.useState<InquiryStatus>("New");
  const [notesInput, setNotesInput] = React.useState("");
  const [saving, setSaving] = React.useState(false);

  const loadInquiries = React.useCallback(async () => {
    setLoading(true);
    try {
      const supabase = createClient();
      const { data } = await supabase
        .from("inquiries")
        .select("*")
        .order("created_at", { ascending: false });
      setInquiries((data ?? []) as Inquiry[]);
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    loadInquiries();
  }, [loadInquiries]);

  const displayed = React.useMemo(
    () =>
      statusFilter === "All"
        ? inquiries
        : inquiries.filter((i) => i.status === statusFilter),
    [inquiries, statusFilter]
  );

  const openInspect = (inq: Inquiry) => {
    setSelected(inq);
    setStatusInput(inq.status);
    setNotesInput(inq.admin_notes ?? "");
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);
    const res = await updateInquiryStatus(selected.id, statusInput, notesInput);
    setSaving(false);
    if (!res.success) {
      showToast(res.error ?? "Update failed.", "error");
      return;
    }
    showToast(res.message ?? "Inquiry updated.", "success");
    setSelected(null);
    await loadInquiries();
  };

  const handleDelete = async (inq: Inquiry) => {
    if (!window.confirm(`Delete inquiry from ${inq.sender_name}?`)) return;
    const res = await deleteInquiry(inq.id);
    if (!res.success) {
      showToast(res.error ?? "Delete failed.", "error");
      return;
    }
    showToast("Inquiry deleted.", "success");
    await loadInquiries();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-editorial text-3xl font-bold text-navy-900">
          Public Inquiries & Grievances
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Review incoming Secretariat inquiries, record internal resolution
          notes, and update ticket statuses.
        </p>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {["All", ...INQUIRY_STATUSES].map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatusFilter(st)}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
              statusFilter === st
                ? "bg-navy-900 text-white"
                : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="py-12 text-center text-sm text-slate-500">
          Loading inquiries…
        </div>
      ) : (
        <RichDataTable
          rows={displayed}
          searchPlaceholder="Search sender, email, subject, or district…"
          searchFilter={(i, q) =>
            i.sender_name.toLowerCase().includes(q) ||
            i.email.toLowerCase().includes(q) ||
            i.subject.toLowerCase().includes(q) ||
            (i.district?.toLowerCase().includes(q) ?? false)
          }
          onDelete={handleDelete}
          extraActions={(inq) => (
            <button
              type="button"
              onClick={() => openInspect(inq)}
              title="Inspect & Respond"
              className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-navy-900 cursor-pointer"
            >
              <Eye className="h-4 w-4" />
            </button>
          )}
          columns={[
            {
              key: "sender",
              header: "Sender",
              render: (i) => (
                <div>
                  <p className="font-semibold text-navy-900">{i.sender_name}</p>
                  <p className="text-xs text-slate-500">
                    {i.email}
                    {i.district ? ` · ${i.district}` : ""}
                  </p>
                </div>
              ),
            },
            {
              key: "subject",
              header: "Subject & Category",
              render: (i) => (
                <div>
                  <p className="font-medium text-slate-800">{i.subject}</p>
                  <Badge tone="slate" className="mt-1">
                    {i.category}
                  </Badge>
                </div>
              ),
            },
            {
              key: "received",
              header: "Received",
              className: "text-xs text-slate-500 tabular-nums whitespace-nowrap",
              render: (i) => formatIndianDate(i.created_at, { includeTime: true }),
            },
            {
              key: "status",
              header: "Status",
              render: (i) => (
                <Badge tone={STATUS_TONE[i.status]}>{i.status}</Badge>
              ),
            },
          ]}
        />
      )}

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.subject ?? "Inquiry Details"}
        description={
          selected
            ? `Submitted by ${selected.sender_name} on ${formatIndianDate(
                selected.created_at,
                { includeTime: true }
              )}`
            : undefined
        }
      >
        {selected && (
          <form onSubmit={handleUpdate} className="space-y-5">
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
              <Badge tone="navy">{selected.category}</Badge>
              {selected.district && (
                <Badge tone="slate">{selected.district}</Badge>
              )}
              <a
                href={`mailto:${selected.email}`}
                className="inline-flex items-center gap-1 font-semibold text-navy-900 underline"
              >
                <Mail className="h-3.5 w-3.5" />
                {selected.email}
              </a>
              {selected.phone && (
                <a
                  href={`tel:${selected.phone}`}
                  className="inline-flex items-center gap-1 font-semibold tabular-nums text-navy-900"
                >
                  <Phone className="h-3.5 w-3.5" />
                  {selected.phone}
                </a>
              )}
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed text-slate-800 whitespace-pre-line">
              {selected.message}
            </div>

            <div className="grid grid-cols-1 gap-4">
              <div>
                <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-600">
                  Resolution Status
                </label>
                <select
                  value={statusInput}
                  onChange={(e) =>
                    setStatusInput(e.target.value as InquiryStatus)
                  }
                  className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
                >
                  {INQUIRY_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-600">
                  Internal Secretariat Notes
                </label>
                <textarea
                  rows={3}
                  value={notesInput}
                  onChange={(e) => setNotesInput(e.target.value)}
                  placeholder="Record actions taken, email reply date, or committee referral…"
                  className="w-full rounded-lg border border-slate-300 p-3 text-sm"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
              <Button variant="outline" onClick={() => setSelected(null)}>
                Close
              </Button>
              <Button type="submit" variant="crimson" loading={saving}>
                Update Ticket
              </Button>
            </div>
          </form>
        )}
      </Modal>

      <Toast toast={toast} onDismiss={dismissToast} />
    </div>
  );
}
