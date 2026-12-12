"use client";

import * as React from "react";
import {
  ArrowDown,
  ArrowUp,
  Check,
  Image as ImageIcon,
  Plus,
  Save,
  Share2,
  Sparkles,
  Trash2,
} from "lucide-react";
import { updateHeroBrandingSettings } from "@/actions/settings";
import { FileUploader } from "@/components/admin/FileUploader";
import { Button } from "@/components/ui/Button";
import { Toast, useToast } from "@/components/ui/Toast";
import type { HeroSlide, SiteSettings } from "@/types/database";

export function HeroBrandingEditor({ initial }: { initial: SiteSettings }) {
  const { toast, showToast, dismissToast } = useToast();
  const [saving, setSaving] = React.useState(false);
  const [savedRecently, setSavedRecently] = React.useState(false);

  const [form, setForm] = React.useState({
    association_name: initial.association_name,
    short_name: initial.short_name,
    heritage_year: initial.heritage_year,
    logo_url: initial.logo_url ?? "/images/bstta-logo.png",
    hero_badge: initial.hero_badge,
    hero_title: initial.hero_title,
    hero_subtitle: initial.hero_subtitle,
    instagram_url: initial.instagram_url ?? "",
    facebook_url: initial.facebook_url ?? "",
    youtube_url: initial.youtube_url ?? "",
  });

  const [slides, setSlides] = React.useState<HeroSlide[]>(
    Array.isArray(initial.hero_slides) && initial.hero_slides.length > 0
      ? initial.hero_slides
      : [
          {
            src: initial.hero_banner_url || "/images/hero-action.jpg",
            title: initial.association_name,
            tag: "State Championships",
          },
        ]
  );

  const addSlide = () => {
    setSlides((prev) => [
      ...prev,
      {
        src: "",
        title: "Bengal Table Tennis Highlight",
        tag: "State Championships",
      },
    ]);
  };

  const updateSlide = (
    idx: number,
    field: keyof HeroSlide,
    value: string
  ) => {
    setSlides((prev) =>
      prev.map((s, i) => (i === idx ? { ...s, [field]: value } : s))
    );
  };

  const moveSlide = (idx: number, dir: -1 | 1) => {
    setSlides((prev) => {
      const nextIdx = idx + dir;
      if (nextIdx < 0 || nextIdx >= prev.length) return prev;
      const copy = [...prev];
      const [item] = copy.splice(idx, 1);
      copy.splice(nextIdx, 0, item);
      return copy;
    });
  };

  const removeSlide = (idx: number) => {
    setSlides((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedRecently(false);

    const validSlides = slides
      .map((s) => ({
        src: s.src.trim(),
        title: s.title.trim() || form.association_name,
        tag: s.tag.trim() || "BSTTA",
      }))
      .filter((s) => s.src.length > 0);

    const res = await updateHeroBrandingSettings({
      association_name: form.association_name,
      short_name: form.short_name,
      heritage_year: Number(form.heritage_year),
      logo_url: form.logo_url || "/images/bstta-logo.png",
      hero_badge: form.hero_badge,
      hero_title: form.hero_title,
      hero_subtitle: form.hero_subtitle,
      hero_slides: validSlides,
      instagram_url: form.instagram_url || null,
      facebook_url: form.facebook_url || null,
      youtube_url: form.youtube_url || null,
    });

    setSaving(false);

    if (!res.success) {
      showToast(res.error ?? "Could not save changes.", "error");
      return;
    }

    setSavedRecently(true);
    showToast(res.message ?? "Hero & branding saved!", "success");
    window.setTimeout(() => setSavedRecently(false), 3000);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
      {/* Top Action Header */}
      <div className="flex flex-col justify-between gap-3.5 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-[11px] font-semibold text-slate-600">
            <span className="h-1.5 w-1.5 rounded-full bg-[#3B82F6]" />
            Section 1 · Top of Website
          </span>
          <h1 className="mt-2.5 text-xl font-semibold tracking-tight text-[#0D1526] sm:text-3xl sm:font-medium">
            Hero Banner, Logo &amp; Branding
          </h1>
          <p className="mt-1 text-[13px] leading-relaxed text-slate-500 sm:text-sm">
            Change the association logo, navbar name, top headline, sliding hero
            photos, and social links.
          </p>
        </div>

        <Button
          type="submit"
          variant="primary"
          loading={saving}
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
              Save Hero &amp; Branding
            </>
          )}
        </Button>
      </div>

      {/* Card 1: Navbar Logo & Association Name */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs sm:rounded-3xl sm:p-7">
        <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
          <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-[#F5F7FA] text-[#3B82F6]">
            <Sparkles className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-base font-semibold text-[#0D1526]">
              Logo &amp; Association Name
            </h2>
            <p className="text-xs text-slate-500">
              Appears in the top navigation bar, About card, and website footer
            </p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="flex flex-col items-center justify-center rounded-2xl bg-[#F5F7FA] p-5 text-center lg:col-span-4">
            <img
              src={form.logo_url || "/images/bstta-logo.png"}
              alt="Association Logo Preview"
              className="h-20 w-20 rounded-full bg-white object-contain p-2 shadow-xs"
            />
            <p className="mt-3 text-xs font-semibold text-[#0D1526]">
              {form.association_name}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500">
              Est. {form.heritage_year}
            </p>
          </div>

          <div className="space-y-4 lg:col-span-8">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-6">
              <div className="sm:col-span-4">
                <label className="mb-1.5 block text-xs font-medium text-[#0D1526]">
                  Full Association Name *
                </label>
                <input
                  required
                  value={form.association_name}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, association_name: e.target.value }))
                  }
                  className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-base text-[#0D1526] focus:border-[#3B82F6] focus:outline-none sm:text-sm"
                />
              </div>

              <div className="sm:col-span-1">
                <label className="mb-1.5 block text-xs font-medium text-[#0D1526]">
                  Short Name *
                </label>
                <input
                  required
                  value={form.short_name}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, short_name: e.target.value }))
                  }
                  className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-3 text-sm text-[#0D1526] focus:border-[#3B82F6] focus:outline-none"
                />
              </div>

              <div className="sm:col-span-1">
                <label className="mb-1.5 block text-xs font-medium text-[#0D1526]">
                  Est. Year *
                </label>
                <input
                  type="number"
                  required
                  value={form.heritage_year}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      heritage_year: Number(e.target.value),
                    }))
                  }
                  className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-3 text-sm tabular-nums text-[#0D1526] focus:border-[#3B82F6] focus:outline-none"
                />
              </div>
            </div>

            <FileUploader
              label="Association Logo Image (PNG / WebP)"
              bucket="banners"
              accept="image/*"
              folder="branding"
              value={form.logo_url}
              onChange={(url) => setForm((f) => ({ ...f, logo_url: url }))}
              helperText="Upload a square transparent PNG logo for best sharpness."
            />
          </div>
        </div>
      </div>

      {/* Card 2: Hero Left-Side Headline & Description */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs sm:rounded-3xl sm:p-7">
        <h2 className="text-base font-semibold text-[#0D1526]">
          Hero Welcome Text (Left Side)
        </h2>
        <p className="mt-0.5 text-xs text-slate-500">
          The first text visitors read when opening the website
        </p>

        <div className="mt-5 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#0D1526]">
              Small Top Pill Badge *
            </label>
            <input
              required
              value={form.hero_badge}
              onChange={(e) =>
                setForm((f) => ({ ...f, hero_badge: e.target.value }))
              }
              placeholder="Est. 2020 · Affiliated to TTFI & BOA"
              className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm text-[#0D1526] focus:border-[#3B82F6] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#0D1526]">
              Main Headline *
            </label>
            <input
              required
              value={form.hero_title}
              onChange={(e) =>
                setForm((f) => ({ ...f, hero_title: e.target.value }))
              }
              placeholder="Advancing Table Tennis Across West Bengal"
              className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm text-[#0D1526] focus:border-[#3B82F6] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#0D1526]">
              Short Description (1 to 2 sentences) *
            </label>
            <textarea
              rows={2}
              required
              value={form.hero_subtitle}
              onChange={(e) =>
                setForm((f) => ({ ...f, hero_subtitle: e.target.value }))
              }
              className="w-full rounded-2xl border border-slate-200 bg-white p-3.5 text-sm text-[#0D1526] focus:border-[#3B82F6] focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Card 3: Auto-Scrolling Hero Photos (Right Side) */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs sm:rounded-3xl sm:p-7">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-[#F5F7FA] text-[#3B82F6]">
              <ImageIcon className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-base font-semibold text-[#0D1526]">
                Auto-Scrolling Hero Photos (Right Side)
              </h2>
              <p className="text-xs text-slate-500">
                These photos slide one by one automatically on the right side of
                the top banner
              </p>
            </div>
          </div>

          <Button type="button" variant="outline" size="sm" onClick={addSlide}>
            <Plus className="h-3.5 w-3.5" />
            Add Slide Photo
          </Button>
        </div>

        <div className="mt-5 space-y-4">
          {slides.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-[#F5F7FA] p-6 text-center text-xs text-slate-500">
              No custom hero slides added. Click &quot;Add Slide Photo&quot; to
              upload your own, or leave empty to show Photos from your Gallery.
            </div>
          ) : (
            slides.map((slide, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-slate-200/80 bg-[#F5F7FA]/70 p-4"
              >
                <div className="mb-3 flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#0D1526]">
                    Slide {idx + 1}
                  </span>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => moveSlide(idx, -1)}
                      disabled={idx === 0}
                      title="Move up"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white text-slate-500 transition hover:text-[#0D1526] disabled:opacity-35 cursor-pointer"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveSlide(idx, 1)}
                      disabled={idx === slides.length - 1}
                      title="Move down"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white text-slate-500 transition hover:text-[#0D1526] disabled:opacity-35 cursor-pointer"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeSlide(idx)}
                      title="Remove slide"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white text-slate-400 transition hover:bg-red-50 hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                  <div className="lg:col-span-4">
                    <div className="aspect-[16/10] w-full overflow-hidden rounded-2xl bg-[#0D1526]">
                      {slide.src ? (
                        <img
                          src={slide.src}
                          alt={slide.title || `Slide ${idx + 1}`}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-xs text-slate-400">
                          No photo selected yet
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="space-y-3 lg:col-span-8">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-medium text-[#0D1526]">
                          Photo Caption
                        </label>
                        <input
                          value={slide.title}
                          onChange={(e) =>
                            updateSlide(idx, "title", e.target.value)
                          }
                          placeholder="e.g. West Bengal State Championship Rally"
                          className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-[#0D1526] focus:border-[#3B82F6] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="mb-1 block text-xs font-medium text-[#0D1526]">
                          Top Tag Pill
                        </label>
                        <input
                          value={slide.tag}
                          onChange={(e) =>
                            updateSlide(idx, "tag", e.target.value)
                          }
                          placeholder="e.g. State Championships"
                          className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-[#0D1526] focus:border-[#3B82F6] focus:outline-none"
                        />
                      </div>
                    </div>

                    <FileUploader
                      label="Slide Image"
                      bucket="banners"
                      accept="image/*"
                      folder="hero"
                      value={slide.src}
                      onChange={(url) => updateSlide(idx, "src", url)}
                    />
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Card 4: Social Media Links */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs sm:rounded-3xl sm:p-7">
        <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
          <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-[#F5F7FA] text-[#3B82F6]">
            <Share2 className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-base font-semibold text-[#0D1526]">
              Social Media Links (Optional)
            </h2>
            <p className="text-xs text-slate-500">
              Leave blank to jump visitors to the Contact section instead
            </p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#0D1526]">
              Instagram URL
            </label>
            <input
              type="url"
              value={form.instagram_url}
              onChange={(e) =>
                setForm((f) => ({ ...f, instagram_url: e.target.value }))
              }
              placeholder="https://instagram.com/..."
              className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm text-[#0D1526] focus:border-[#3B82F6] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#0D1526]">
              Facebook URL
            </label>
            <input
              type="url"
              value={form.facebook_url}
              onChange={(e) =>
                setForm((f) => ({ ...f, facebook_url: e.target.value }))
              }
              placeholder="https://facebook.com/..."
              className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm text-[#0D1526] focus:border-[#3B82F6] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#0D1526]">
              YouTube URL
            </label>
            <input
              type="url"
              value={form.youtube_url}
              onChange={(e) =>
                setForm((f) => ({ ...f, youtube_url: e.target.value }))
              }
              placeholder="https://youtube.com/..."
              className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm text-[#0D1526] focus:border-[#3B82F6] focus:outline-none"
            />
          </div>
        </div>
      </div>

      <Toast toast={toast} onDismiss={dismissToast} />
    </form>
  );
}
