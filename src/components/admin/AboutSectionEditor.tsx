"use client";

import * as React from "react";
import {
  Building2,
  Check,
  Compass,
  Pencil,
  Plus,
  Save,
  Trash2,
  Users,
} from "lucide-react";
import {
  deleteOfficeBearer,
  upsertOfficeBearer,
} from "@/actions/office-bearers";
import { updateAboutSettings } from "@/actions/settings";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Toast, useToast } from "@/components/ui/Toast";
import { createClient } from "@/lib/supabase/client";
import type {
  AffiliationItem,
  OfficeBearer,
  SiteSettings,
} from "@/types/database";

interface OfficerFormState {
  id?: string;
  role_title: string;
  full_name: string;
  display_order: number;
  is_active: boolean;
}

const EMPTY_OFFICER: OfficerFormState = {
  role_title: "",
  full_name: "",
  display_order: 10,
  is_active: true,
};

export function AboutSectionEditor({
  initialSettings,
  initialOfficers,
}: {
  initialSettings: SiteSettings;
  initialOfficers: OfficeBearer[];
}) {
  const { toast, showToast, dismissToast } = useToast();
  const [savingAbout, setSavingAbout] = React.useState(false);
  const [savedRecently, setSavedRecently] = React.useState(false);

  const rawParts = initialSettings.about_content
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  const [aboutForm, setAboutForm] = React.useState({
    about_heading:
      initialSettings.about_heading &&
      initialSettings.about_heading !== "About BSTTA"
        ? initialSettings.about_heading
        : "Official State Governing Body",
    affiliation_text: initialSettings.affiliation_text,
    who_we_are: rawParts[0] ?? "",
    our_mission: rawParts[1] ?? "",
    mission_pillars_text: (
      initialSettings.mission_pillars ?? [
        "District Access",
        "Grassroots Talent",
        "Fair Competition",
      ]
    ).join(", "),
  });

  const [affiliations, setAffiliations] = React.useState<AffiliationItem[]>(
    Array.isArray(initialSettings.affiliations) &&
      initialSettings.affiliations.length > 0
      ? initialSettings.affiliations
      : [
          { short_name: "TTFI", subtitle: "National Affiliate" },
          { short_name: "BOA", subtitle: "State Olympic Body" },
        ]
  );

  // Office Bearers state
  const [officers, setOfficers] =
    React.useState<OfficeBearer[]>(initialOfficers);
  const [officerModalOpen, setOfficerModalOpen] = React.useState(false);
  const [officerForm, setOfficerForm] =
    React.useState<OfficerFormState>(EMPTY_OFFICER);
  const [savingOfficer, setSavingOfficer] = React.useState(false);

  const refreshOfficers = React.useCallback(async () => {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("office_bearers")
      .select("*")
      .order("display_order", { ascending: true })
      .order("created_at", { ascending: true });
    if (!error && data) {
      setOfficers(data as OfficeBearer[]);
    }
  }, []);

  const handleSaveAbout = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingAbout(true);
    setSavedRecently(false);

    const pillars = aboutForm.mission_pillars_text
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const validAffiliations = affiliations
      .map((a) => ({
        short_name: a.short_name.trim(),
        subtitle: a.subtitle.trim(),
      }))
      .filter((a) => a.short_name.length > 0 && a.subtitle.length > 0);

    const res = await updateAboutSettings({
      about_heading: aboutForm.about_heading,
      affiliation_text: aboutForm.affiliation_text,
      who_we_are: aboutForm.who_we_are,
      our_mission: aboutForm.our_mission,
      mission_pillars: pillars,
      affiliations: validAffiliations,
    });

    setSavingAbout(false);

    if (!res.success) {
      showToast(res.error ?? "Could not save About section.", "error");
      return;
    }

    setSavedRecently(true);
    showToast(res.message ?? "About section updated!", "success");
    window.setTimeout(() => setSavedRecently(false), 3000);
  };

  const openAddOfficer = () => {
    setOfficerForm({
      ...EMPTY_OFFICER,
      display_order: officers.length + 1,
    });
    setOfficerModalOpen(true);
  };

  const openEditOfficer = (o: OfficeBearer) => {
    // Fallback IDs like "ob-1" are not UUIDs yet — treat as a fresh insert if table wasn't seeded
    const isUuid =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
        o.id
      );
    setOfficerForm({
      id: isUuid ? o.id : undefined,
      role_title: o.role_title,
      full_name: o.full_name,
      display_order: o.display_order,
      is_active: o.is_active,
    });
    setOfficerModalOpen(true);
  };

  const handleSaveOfficer = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingOfficer(true);
    const res = await upsertOfficeBearer(officerForm);
    setSavingOfficer(false);

    if (!res.success) {
      showToast(res.error ?? "Could not save office bearer.", "error");
      return;
    }

    showToast(res.message ?? "Office bearer saved.", "success");
    setOfficerModalOpen(false);
    await refreshOfficers();
  };

  const handleDeleteOfficer = async (o: OfficeBearer) => {
    if (!window.confirm(`Remove ${o.full_name} (${o.role_title})?`)) return;
    const res = await deleteOfficeBearer(o.id);
    if (!res.success) {
      showToast(res.error ?? "Could not remove office bearer.", "error");
      return;
    }
    showToast("Office bearer removed.", "success");
    await refreshOfficers();
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-[11px] font-semibold text-slate-600">
            <span className="h-1.5 w-1.5 rounded-full bg-[#3B82F6]" />
            Section 2 · About BSTTA
          </span>
          <h1 className="mt-2.5 text-xl font-semibold tracking-tight text-[#0D1526] sm:text-3xl sm:font-medium">
            About Us &amp; Office Bearers
          </h1>
          <p className="mt-1 text-[13px] leading-relaxed text-slate-500 sm:text-sm">
            Edit Who We Are, Our Mission, Affiliations, and the official Office
            Bearers list.
          </p>
        </div>
      </div>

      {/* Form 1: Who We Are, Our Mission & Affiliations */}
      <form
        onSubmit={handleSaveAbout}
        className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs sm:rounded-3xl sm:p-7"
      >
        <div className="flex flex-col justify-between gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-[#F5F7FA] text-[#3B82F6]">
              <Compass className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-sm font-semibold text-[#0D1526] sm:text-base">
                Who We Are &amp; Mission
              </h2>
              <p className="text-xs text-slate-500">
                Main description cards in the About BSTTA section
              </p>
            </div>
          </div>

          <Button
            type="submit"
            variant="primary"
            loading={savingAbout}
            className="w-full sm:w-auto"
          >
            {savedRecently ? (
              <>
                <Check className="h-4 w-4 text-[#38BDF8]" />
                Published!
              </>
            ) : (
              <>
                <Save className="h-4 w-4 text-[#38BDF8]" />
                Save About Section
              </>
            )}
          </Button>
        </div>

        <div className="mt-5 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#0D1526]">
                Section Heading *
              </label>
              <input
                required
                value={aboutForm.about_heading}
                onChange={(e) =>
                  setAboutForm((f) => ({ ...f, about_heading: e.target.value }))
                }
                placeholder="Official State Governing Body"
                className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-base text-[#0D1526] focus:border-[#3B82F6] focus:outline-none sm:text-sm"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#0D1526]">
                Official Affiliation Line *
              </label>
              <input
                required
                value={aboutForm.affiliation_text}
                onChange={(e) =>
                  setAboutForm((f) => ({
                    ...f,
                    affiliation_text: e.target.value,
                  }))
                }
                className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-base text-[#0D1526] focus:border-[#3B82F6] focus:outline-none sm:text-sm"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#0D1526]">
              Who We Are *
            </label>
            <textarea
              rows={3}
              required
              value={aboutForm.who_we_are}
              onChange={(e) =>
                setAboutForm((f) => ({ ...f, who_we_are: e.target.value }))
              }
              className="w-full rounded-2xl border border-slate-200 bg-white p-3.5 text-sm leading-relaxed text-[#0D1526] focus:border-[#3B82F6] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#0D1526]">
              Our Mission *
            </label>
            <textarea
              rows={3}
              required
              value={aboutForm.our_mission}
              onChange={(e) =>
                setAboutForm((f) => ({ ...f, our_mission: e.target.value }))
              }
              className="w-full rounded-2xl border border-slate-200 bg-white p-3.5 text-sm leading-relaxed text-[#0D1526] focus:border-[#3B82F6] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#0D1526]">
              Mission Highlight Tags (separate with commas)
            </label>
            <input
              value={aboutForm.mission_pillars_text}
              onChange={(e) =>
                setAboutForm((f) => ({
                  ...f,
                  mission_pillars_text: e.target.value,
                }))
              }
              placeholder="District Access, Grassroots Talent, Fair Competition"
              className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm text-[#0D1526] focus:border-[#3B82F6] focus:outline-none"
            />
          </div>

          {/* Affiliation Mini Cards */}
          <div className="rounded-2xl bg-[#F5F7FA] p-4">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Building2 className="h-4 w-4 text-[#3B82F6]" />
                <p className="text-xs font-semibold text-[#0D1526]">
                  Affiliation Badges (e.g. TTFI, BOA)
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setAffiliations((prev) => [
                    ...prev,
                    { short_name: "", subtitle: "" },
                  ])
                }
                className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-medium text-[#0D1526] shadow-2xs transition hover:bg-[#0D1526] hover:text-white cursor-pointer"
              >
                <Plus className="h-3 w-3" />
                Add Badge
              </button>
            </div>

            <div className="space-y-2.5">
              {affiliations.map((aff, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-1 gap-2 sm:grid-cols-12"
                >
                  <input
                    value={aff.short_name}
                    onChange={(e) =>
                      setAffiliations((prev) =>
                        prev.map((a, i) =>
                          i === idx ? { ...a, short_name: e.target.value } : a
                        )
                      )
                    }
                    placeholder="Short Name (e.g. TTFI)"
                    className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-[#0D1526] sm:col-span-4"
                  />
                  <div className="flex items-center gap-2 sm:col-span-8">
                    <input
                      value={aff.subtitle}
                      onChange={(e) =>
                        setAffiliations((prev) =>
                          prev.map((a, i) =>
                            i === idx ? { ...a, subtitle: e.target.value } : a
                          )
                        )
                      }
                      placeholder="Description (e.g. National Affiliate)"
                      className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-[#0D1526]"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setAffiliations((prev) =>
                          prev.filter((_, i) => i !== idx)
                        )
                      }
                      aria-label="Remove affiliation"
                      className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-slate-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </form>

      {/* Card 2: Office Bearers Management */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs sm:rounded-3xl sm:p-7">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-[#F5F7FA] text-[#3B82F6]">
              <Users className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-sm font-semibold text-[#0D1526] sm:text-base">
                Official Registry: Office Bearers
              </h2>
              <p className="text-xs text-slate-500">
                Add, update, or reorder President, Secretary, and Secretariat
                office bearers
              </p>
            </div>
          </div>

          <Button
            type="button"
            variant="primary"
            onClick={openAddOfficer}
            className="w-full sm:w-auto"
          >
            <Plus className="h-4 w-4 text-[#38BDF8]" />
            Add Office Bearer
          </Button>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {officers.map((officer) => (
            <div
              key={officer.id}
              className="flex items-center justify-between gap-3 rounded-2xl bg-[#F5F7FA] p-4"
            >
              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-500">
                  {officer.role_title}
                  <span className="ml-2 text-[10px] text-slate-400">
                    #{officer.display_order}
                  </span>
                </p>
                <p className="mt-0.5 truncate text-sm font-semibold text-[#0D1526]">
                  {officer.full_name}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => openEditOfficer(officer)}
                  className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1.5 text-xs font-medium text-[#0D1526] shadow-2xs transition hover:bg-[#0D1526] hover:text-white cursor-pointer"
                >
                  <Pencil className="h-3 w-3" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteOfficer(officer)}
                  aria-label="Delete office bearer"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white text-slate-400 shadow-2xs transition hover:bg-red-50 hover:text-red-600 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Add / Edit Office Bearer Modal */}
      <Modal
        open={officerModalOpen}
        onClose={() => setOfficerModalOpen(false)}
        title={officerForm.id ? "Edit Office Bearer" : "Add Office Bearer"}
        size="md"
      >
        <form onSubmit={handleSaveOfficer} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#0D1526]">
              Position / Designation *
            </label>
            <input
              required
              value={officerForm.role_title}
              onChange={(e) =>
                setOfficerForm((f) => ({ ...f, role_title: e.target.value }))
              }
              placeholder="e.g. President, Hony. Secretary, Treasurer"
              className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm text-[#0D1526] focus:border-[#3B82F6] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#0D1526]">
              Full Name *
            </label>
            <input
              required
              value={officerForm.full_name}
              onChange={(e) =>
                setOfficerForm((f) => ({ ...f, full_name: e.target.value }))
              }
              placeholder="e.g. Sri Swapan Banerjee"
              className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm text-[#0D1526] focus:border-[#3B82F6] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#0D1526]">
                Display Order
              </label>
              <input
                type="number"
                min={1}
                value={officerForm.display_order}
                onChange={(e) =>
                  setOfficerForm((f) => ({
                    ...f,
                    display_order: Number(e.target.value),
                  }))
                }
                className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm tabular-nums text-[#0D1526] focus:border-[#3B82F6] focus:outline-none"
              />
            </div>

            <div className="flex items-end pb-2">
              <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={officerForm.is_active}
                  onChange={(e) =>
                    setOfficerForm((f) => ({
                      ...f,
                      is_active: e.target.checked,
                    }))
                  }
                  className="h-4 w-4 rounded"
                />
                Show on live website
              </label>
            </div>
          </div>

          <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOfficerModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={savingOfficer}>
              Save Office Bearer
            </Button>
          </div>
        </form>
      </Modal>

      <Toast toast={toast} onDismiss={dismissToast} />
    </div>
  );
}
