"use client";

import * as React from "react";
import { Check, Eye, Inbox, Mail, Phone, PhoneCall, Save } from "lucide-react";
import { deleteInquiry, updateInquiryStatus } from "@/actions/inquiries";
import { updateContactSettings } from "@/actions/settings";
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
  New: "sky",
  "In Review": "amber",
  Resolved: "emerald",
  Archived: "slate",
};

type ContactAdminTab = "inbox" | "office";

export default function AdminInquiriesPage() {
  const { toast, showToast, dismissToast } = useToast();
  const [activeTab, setActiveTab] = React.useState<ContactAdminTab>("inbox");

  // Inbox state
  const [inquiries, setInquiries] = React.useState<Inquiry[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [statusFilter, setStatusFilter] = React.useState<string>("All");
  const [selected, setSelected] = React.useState<Inquiry | null>(null);
  const [statusInput, setStatusInput] = React.useState<InquiryStatus>("New");
  const [notesInput, setNotesInput] = React.useState("");
  const [saving, setSaving] = React.useState(false);

  // Office Contact Info state
  const [contactForm, setContactForm] = React.useState({
    secretariat_address:
      "131/A, Kankulia Road, Ballygunge, Kolkata 700029, West Bengal, India",
    contact_email: "bstta.2020@gmail.com",
    contact_phone: "+91 33 2248 4192",
    office_hours: "Mon to Sat, 11:00 AM to 6:00 PM IST",
  });
  const [savingContact, setSavingContact] = React.useState(false);
  const [contactSaved, setContactSaved] = React.useState(false);

  const loadData = React.useCallback(async () => {
    setLoading(true);
    try {
      const supabase = createClient();
      const [inqRes, settingsRes] = await Promise.all([
        supabase
          .from("inquiries")
          .select("*")
          .order("created_at", { ascending: false }),
        supabase
          .from("site_settings")
          .select(
            "secretariat_address, contact_email, contact_phone, office_hours"
          )
          .eq("id", 1)
          .maybeSingle(),
      ]);

      setInquiries((inqRes.data ?? []) as Inquiry[]);

      if (settingsRes.data) {
        setContactForm({
          secretariat_address:
            settingsRes.data.secretariat_address ||
            contactForm.secretariat_address,
          contact_email:
            settingsRes.data.contact_email || contactForm.contact_email,
          contact_phone:
            settingsRes.data.contact_phone || contactForm.contact_phone,
          office_hours:
            settingsRes.data.office_hours || contactForm.office_hours,
        });
      }
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  React.useEffect(() => {
    loadData();
  }, [loadData]);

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
    showToast(res.message ?? "Message updated.", "success");
    setSelected(null);
    await loadData();
  };

  const handleDelete = async (inq: Inquiry) => {
    if (!window.confirm(`Delete message from ${inq.sender_name}?`)) return;
    const res = await deleteInquiry(inq.id);
    if (!res.success) {
      showToast(res.error ?? "Delete failed.", "error");
      return;
    }
    showToast("Message deleted.", "success");
    await loadData();
  };

  const handleSaveContact = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingContact(true);
    setContactSaved(false);

    const res = await updateContactSettings(contactForm);
    setSavingContact(false);

    if (!res.success) {
      showToast(res.error ?? "Could not save contact details.", "error");
      return;
    }

    setContactSaved(true);
    showToast(res.message ?? "Office contact details updated.", "success");
    window.setTimeout(() => setContactSaved(false), 3000);
  };

  const unreadCount = inquiries.filter((i) => i.status === "New").length;

  return (
    <div className="space-y-4 sm:space-y-6">
      <div>
        <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1 text-[11px] font-semibold text-slate-600">
          <span className="h-1.5 w-1.5 rounded-full bg-[#3B82F6]" />
          Section 7 · Contact &amp; Inbox
        </div>
        <h1 className="mt-2.5 text-xl font-semibold tracking-tight text-[#0D1526] sm:text-3xl sm:font-medium">
          Contact Details &amp; Messages
        </h1>
        <p className="mt-1 text-[13px] leading-relaxed text-slate-500 sm:text-sm">
          Read visitor messages or update the Secretariat address, email, phone,
          and office hours.
        </p>
      </div>

      {/* Simple 2-Tab Switcher (Full-Width Segmented Control on Mobile) */}
      <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
        <button
          type="button"
          onClick={() => setActiveTab("inbox")}
          className={`inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition active:scale-[0.98] cursor-pointer sm:px-4 ${
            activeTab === "inbox"
              ? "bg-[#0D1526] text-white shadow-xs"
              : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-[#0D1526]"
          }`}
        >
          <Inbox
            className={`h-3.5 w-3.5 shrink-0 ${
              activeTab === "inbox" ? "text-[#38BDF8]" : "text-[#3B82F6]"
            }`}
          />
          <span className="truncate">Inbox</span>
          {unreadCount > 0 && (
            <span className="rounded-full bg-[#3B82F6] px-1.5 py-0.5 text-[10px] font-bold text-white">
              {unreadCount}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("office")}
          className={`inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition active:scale-[0.98] cursor-pointer sm:px-4 ${
            activeTab === "office"
              ? "bg-[#0D1526] text-white shadow-xs"
              : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-[#0D1526]"
          }`}
        >
          <PhoneCall
            className={`h-3.5 w-3.5 shrink-0 ${
              activeTab === "office" ? "text-[#38BDF8]" : "text-[#3B82F6]"
            }`}
          />
          <span className="truncate">Office Info</span>
        </button>
      </div>

      {/* Tab 1: Inbox Messages */}
      {activeTab === "inbox" && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {["All", ...INQUIRY_STATUSES].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  statusFilter === st
                    ? "bg-[#0D1526] text-white shadow-xs"
                    : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-[#0D1526]"
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="py-12 text-center text-sm text-slate-500">
              Loading messages...
            </div>
          ) : (
            <RichDataTable
              rows={displayed}
              searchPlaceholder="Search by name, email, subject, or district..."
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
                  title="Read & Update Message"
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-[#F5F7FA] px-3.5 py-1.5 text-xs font-semibold text-[#0D1526] transition active:scale-95 hover:bg-[#0D1526] hover:text-white md:min-h-0 cursor-pointer"
                >
                  <Eye className="h-3.5 w-3.5 text-[#3B82F6]" />
                  Read
                </button>
              )}
              columns={[
                {
                  key: "sender",
                  header: "Sender",
                  render: (i) => (
                    <div>
                      <p className="font-semibold text-[#0D1526]">
                        {i.sender_name}
                      </p>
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
                  className:
                    "text-xs text-slate-500 tabular-nums whitespace-nowrap",
                  render: (i) =>
                    formatIndianDate(i.created_at, { includeTime: true }),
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
        </div>
      )}

      {/* Tab 2: Office Contact Details Editor */}
      {activeTab === "office" && (
        <form
          onSubmit={handleSaveContact}
          className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-2xs sm:p-7"
        >
          <div className="flex flex-col justify-between gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-base font-semibold text-[#0D1526]">
                Secretariat Office Details
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Shown in the About BSTTA office card and the Contact section
              </p>
            </div>

            <Button
              type="submit"
              variant="primary"
              loading={savingContact}
              className="w-full sm:w-auto"
            >
              {contactSaved ? (
                <>
                  <Check className="h-4 w-4 text-[#38BDF8]" />
                  Saved!
                </>
              ) : (
                <>
                  <Save className="h-4 w-4 text-[#38BDF8]" />
                  Save Contact Info
                </>
              )}
            </Button>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-medium text-[#0D1526]">
                Secretariat Address *
              </label>
              <input
                required
                value={contactForm.secretariat_address}
                onChange={(e) =>
                  setContactForm((f) => ({
                    ...f,
                    secretariat_address: e.target.value,
                  }))
                }
                className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-base text-[#0D1526] focus:border-[#3B82F6] focus:outline-none sm:text-sm"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#0D1526]">
                Official Email *
              </label>
              <input
                type="email"
                required
                value={contactForm.contact_email}
                onChange={(e) =>
                  setContactForm((f) => ({
                    ...f,
                    contact_email: e.target.value,
                  }))
                }
                className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-base text-[#0D1526] focus:border-[#3B82F6] focus:outline-none sm:text-sm"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#0D1526]">
                Official Phone Number *
              </label>
              <input
                required
                value={contactForm.contact_phone}
                onChange={(e) =>
                  setContactForm((f) => ({
                    ...f,
                    contact_phone: e.target.value,
                  }))
                }
                className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm tabular-nums text-[#0D1526] focus:border-[#3B82F6] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-medium text-[#0D1526]">
                Office Hours *
              </label>
              <input
                required
                value={contactForm.office_hours}
                onChange={(e) =>
                  setContactForm((f) => ({
                    ...f,
                    office_hours: e.target.value,
                  }))
                }
                className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-base text-[#0D1526] focus:border-[#3B82F6] focus:outline-none sm:text-sm"
              />
            </div>
          </div>
        </form>
      )}

      {/* Read & Update Message Modal */}
      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.subject ?? "Message Details"}
        description={
          selected
            ? `Sent by ${selected.sender_name} on ${formatIndianDate(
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
                className="inline-flex items-center gap-1 font-semibold text-[#0D1526] underline"
              >
                <Mail className="h-3.5 w-3.5 text-[#3B82F6]" />
                {selected.email}
              </a>
              {selected.phone && (
                <a
                  href={`tel:${selected.phone}`}
                  className="inline-flex items-center gap-1 font-semibold tabular-nums text-[#0D1526]"
                >
                  <Phone className="h-3.5 w-3.5 text-[#3B82F6]" />
                  {selected.phone}
                </a>
              )}
            </div>

            <div className="rounded-2xl border border-slate-200/80 bg-[#F5F7FA] p-4 text-sm leading-relaxed text-slate-800 whitespace-pre-line">
              {selected.message}
            </div>

            <div className="grid grid-cols-1 gap-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                  Message Status
                </label>
                <select
                  value={statusInput}
                  onChange={(e) =>
                    setStatusInput(e.target.value as InquiryStatus)
                  }
                  className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm text-[#0D1526] outline-none transition focus:border-[#3B82F6]"
                >
                  {INQUIRY_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                  Internal Notes (Only visible to admins)
                </label>
                <textarea
                  rows={3}
                  value={notesInput}
                  onChange={(e) => setNotesInput(e.target.value)}
                  placeholder="Write any reply details or follow-up notes here..."
                  className="w-full rounded-2xl border border-slate-200 bg-white p-3.5 text-sm text-[#0D1526] outline-none transition focus:border-[#3B82F6]"
                />
              </div>
            </div>

            <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
              <Button
                variant="outline"
                onClick={() => setSelected(null)}
                className="w-full sm:w-auto"
              >
                Close
              </Button>
              <Button
                type="submit"
                variant="primary"
                loading={saving}
                className="w-full sm:w-auto"
              >
                Save Changes
              </Button>
            </div>
          </form>
        )}
      </Modal>

      <Toast toast={toast} onDismiss={dismissToast} />
    </div>
  );
}
