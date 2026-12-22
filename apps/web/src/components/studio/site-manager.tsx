'use client';

import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
import { FileText, RotateCcw, Save } from 'lucide-react';
import type { Locale } from '@one/core';
import { previewNotion } from '@/app/actions/studio';
import {
  deleteLegalOverrideAction,
  saveAnnouncementAction,
  saveLegalOverrideAction,
} from '@/app/actions/studio-site';
import { privacyPolicy, termsOfUse } from '@/components/legal/legal-content';
import type { Messages } from '@/i18n';
import { legalDocToMarkdown } from '@/lib/legal-markdown';
import type { AnnouncementConfig } from '@/lib/site-content';
import { ConfirmDialog } from './dialog';
import { useToast } from './toast';
import { Field, Panel } from './ui';

const SourceEditor = dynamic(() => import('./source-editor'), {
  ssr: false,
  loading: () => <div className="h-[320px] animate-pulse rounded-xl bg-paper" />,
});

export interface LegalOverrideItem {
  kind: 'PRIVACY' | 'TERMS';
  locale: Locale;
  title: string;
  lead: string;
  body: string;
  updatedAt: string;
}

interface Props {
  uiLocale: Locale;
  initialAnnouncement: AnnouncementConfig;
  initialOverrides: LegalOverrideItem[];
  labels: Messages['studio']['site'];
  common: Messages['studio']['common'];
}

const TONE_PREVIEW: Record<AnnouncementConfig['tone'], string> = {
  info: 'border-sky/30 bg-sky-soft text-sky-strong',
  success: 'border-sprout/30 bg-sprout-soft text-sprout-strong',
  warning: 'border-warn/30 bg-warn-soft text-warn',
  promo: 'border-sun/35 bg-sun-soft text-sun-strong',
};

/** Gestión del sitio: banner global de anuncios y editor Markdown de Política de privacidad y Términos. */
export function SiteManager({
  uiLocale,
  initialAnnouncement,
  initialOverrides,
  labels: t,
  common,
}: Props) {
  const { notify } = useToast();

  // ─── Banner ────────────────────────────────────────────────────────────
  const [banner, setBanner] = useState<AnnouncementConfig>(initialAnnouncement);
  const [savingBanner, setSavingBanner] = useState(false);

  const handleSaveBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingBanner(true);
    try {
      const res = await saveAnnouncementAction(banner);
      if (res.ok) {
        setBanner((prev) => ({ ...prev, version: res.version }));
        notify(t.bannerSaved, 'ok');
      } else {
        notify(res.error, 'error');
      }
    } finally {
      setSavingBanner(false);
    }
  };

  // ─── Legales ───────────────────────────────────────────────────────────
  const [overrides, setOverrides] = useState<LegalOverrideItem[]>(initialOverrides);
  const [legalKind, setLegalKind] = useState<'PRIVACY' | 'TERMS'>('PRIVACY');
  const [legalLocale, setLegalLocale] = useState<Locale>(uiLocale);
  const [docTitle, setDocTitle] = useState('');
  const [docLead, setDocLead] = useState('');
  const [docBody, setDocBody] = useState('');
  const [editorEpoch, setEditorEpoch] = useState(0);
  const [previewHtml, setPreviewHtml] = useState<string>('');
  const [savingLegal, setSavingLegal] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);

  const activeOverride =
    overrides.find((o) => o.kind === legalKind && o.locale === legalLocale) ?? null;

  useEffect(() => {
    if (activeOverride) {
      setDocTitle(activeOverride.title);
      setDocLead(activeOverride.lead);
      setDocBody(activeOverride.body);
    } else {
      const base = legalKind === 'PRIVACY' ? privacyPolicy(legalLocale) : termsOfUse(legalLocale);
      setDocTitle(base.title);
      setDocLead(base.lead);
      setDocBody(legalDocToMarkdown(base));
    }
    setEditorEpoch((v) => v + 1);
  }, [legalKind, legalLocale, activeOverride]);

  useEffect(() => {
    if (!docBody.trim()) {
      setPreviewHtml('');
      return;
    }
    const id = setTimeout(() => {
      previewNotion(docBody, uiLocale).then((res) => setPreviewHtml(res.html));
    }, 450);
    return () => clearTimeout(id);
  }, [docBody, uiLocale]);

  const loadDefaultIntoEditor = () => {
    const base = legalKind === 'PRIVACY' ? privacyPolicy(legalLocale) : termsOfUse(legalLocale);
    setDocTitle(base.title);
    setDocLead(base.lead);
    setDocBody(legalDocToMarkdown(base));
    setEditorEpoch((v) => v + 1);
  };

  const handleSaveLegal = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingLegal(true);
    try {
      const res = await saveLegalOverrideAction({
        kind: legalKind,
        locale: legalLocale,
        title: docTitle,
        lead: docLead,
        body: docBody,
      });
      if (res.ok) {
        const next: LegalOverrideItem = {
          kind: legalKind,
          locale: legalLocale,
          title: docTitle,
          lead: docLead,
          body: docBody,
          updatedAt: new Date().toISOString(),
        };
        setOverrides((all) => [
          ...all.filter((o) => !(o.kind === legalKind && o.locale === legalLocale)),
          next,
        ]);
        notify(t.legalSaved, 'ok');
      } else {
        notify(res.error, 'error');
      }
    } finally {
      setSavingLegal(false);
    }
  };

  const handleResetLegal = async () => {
    setSavingLegal(true);
    try {
      const res = await deleteLegalOverrideAction(legalKind, legalLocale);
      if (res.ok) {
        setOverrides((all) =>
          all.filter((o) => !(o.kind === legalKind && o.locale === legalLocale)),
        );
        setResetOpen(false);
        notify(t.legalReset, 'ok');
      } else {
        notify(common.error, 'error');
      }
    } finally {
      setSavingLegal(false);
    }
  };

  const previewMsg = banner.message[uiLocale] || banner.message.es || banner.message.en;
  const previewLink = banner.linkText[uiLocale] || banner.linkText.es || banner.linkText.en;

  return (
    <div className="space-y-8">
      <Panel collapsible id="site-banner" title={t.bannerTitle} description={t.bannerDesc}>
        <form onSubmit={(e) => void handleSaveBanner(e)} className="space-y-4">
          <div className="flex flex-wrap items-center gap-5">
            <label className="flex items-center gap-2 text-sm font-semibold">
              <input
                type="checkbox"
                checked={banner.enabled}
                onChange={(e) => setBanner({ ...banner, enabled: e.target.checked })}
                className="size-4 accent-[var(--sprout)]"
              />
              {t.enabled}
            </label>
            <label className="flex items-center gap-2 text-sm font-medium">
              <input
                type="checkbox"
                checked={banner.dismissible}
                onChange={(e) => setBanner({ ...banner, dismissible: e.target.checked })}
                className="size-4 accent-[var(--sky)]"
              />
              {t.dismissible}
            </label>
            <label className="ml-auto flex items-center gap-2 text-sm font-semibold">
              {t.tone}
              <select
                value={banner.tone}
                onChange={(e) =>
                  setBanner({ ...banner, tone: e.target.value as AnnouncementConfig['tone'] })
                }
                className="input !w-auto !py-1.5 text-sm"
              >
                {(['promo', 'info', 'success', 'warning'] as const).map((tone) => (
                  <option key={tone} value={tone}>
                    {t.tones[tone]}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={t.messageEs}>
              <input
                maxLength={200}
                value={banner.message.es}
                onChange={(e) =>
                  setBanner({ ...banner, message: { ...banner.message, es: e.target.value } })
                }
                className="input"
              />
            </Field>
            <Field label={t.messageEn}>
              <input
                maxLength={200}
                value={banner.message.en}
                onChange={(e) =>
                  setBanner({ ...banner, message: { ...banner.message, en: e.target.value } })
                }
                className="input"
              />
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <Field label={t.linkTextEs}>
              <input
                maxLength={60}
                value={banner.linkText.es}
                onChange={(e) =>
                  setBanner({ ...banner, linkText: { ...banner.linkText, es: e.target.value } })
                }
                className="input"
              />
            </Field>
            <Field label={t.linkTextEn}>
              <input
                maxLength={60}
                value={banner.linkText.en}
                onChange={(e) =>
                  setBanner({ ...banner, linkText: { ...banner.linkText, en: e.target.value } })
                }
                className="input"
              />
            </Field>
            <Field label={t.linkUrl} hint={t.linkUrlHint}>
              <input
                value={banner.linkUrl}
                onChange={(e) => setBanner({ ...banner, linkUrl: e.target.value })}
                placeholder="/es/cursos"
                className="input font-mono text-sm"
              />
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={t.startsAt}>
              <input
                type="datetime-local"
                value={banner.startsAt ?? ''}
                onChange={(e) => setBanner({ ...banner, startsAt: e.target.value || null })}
                className="input text-sm"
              />
            </Field>
            <Field label={t.endsAt}>
              <input
                type="datetime-local"
                value={banner.endsAt ?? ''}
                onChange={(e) => setBanner({ ...banner, endsAt: e.target.value || null })}
                className="input text-sm"
              />
            </Field>
          </div>

          {previewMsg ? (
            <div>
              <p className="mb-1.5 text-xs font-bold uppercase tracking-wider text-muted">
                {t.preview}
              </p>
              <div
                className={`rounded-xl border px-4 py-2.5 text-center text-sm font-medium ${TONE_PREVIEW[banner.tone]}`}
              >
                <span>{previewMsg}</span>
                {banner.linkUrl && previewLink ? (
                  <span className="ml-2 font-bold underline">{previewLink}</span>
                ) : null}
              </div>
            </div>
          ) : null}

          <div className="flex justify-end">
            <button type="submit" disabled={savingBanner} className="btn btn-primary">
              <Save className="size-4" aria-hidden /> {savingBanner ? common.saving : t.saveBanner}
            </button>
          </div>
        </form>
      </Panel>

      <Panel
        collapsible
        id="site-legal"
        title={t.legalTitle}
        description={t.legalDesc}
        actions={
          <span
            className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
              activeOverride ? 'bg-sky-soft text-sky-strong' : 'bg-paper text-muted'
            }`}
          >
            {activeOverride ? t.customized : t.defaultActive}
          </span>
        }
      >
        <form onSubmit={(e) => void handleSaveLegal(e)} className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex rounded-full border border-line bg-paper p-1">
              {(['PRIVACY', 'TERMS'] as const).map((kind) => (
                <button
                  key={kind}
                  type="button"
                  onClick={() => setLegalKind(kind)}
                  className={`rounded-full px-3.5 py-1 text-xs font-bold ${
                    legalKind === kind ? 'bg-ink text-paper' : 'text-muted hover:text-ink'
                  }`}
                >
                  {kind === 'PRIVACY' ? t.privacy : t.terms}
                </button>
              ))}
            </div>

            <div className="flex rounded-full border border-line bg-paper p-1">
              {(['es', 'en'] as const).map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => setLegalLocale(l)}
                  className={`rounded-full px-3.5 py-1 text-xs font-bold uppercase ${
                    legalLocale === l ? 'bg-ink text-paper' : 'text-muted hover:text-ink'
                  }`}
                >
                  {l}
                </button>
              ))}
            </div>

            <div className="ml-auto flex flex-wrap gap-2">
              <button
                type="button"
                onClick={loadDefaultIntoEditor}
                className="btn btn-ghost !px-3 !py-1.5 text-xs"
              >
                <FileText className="size-3.5" aria-hidden /> {t.loadDefault}
              </button>
              {activeOverride ? (
                <button
                  type="button"
                  onClick={() => setResetOpen(true)}
                  className="btn !px-3 !py-1.5 text-xs text-danger hover:bg-danger-soft"
                >
                  <RotateCcw className="size-3.5" aria-hidden /> {t.resetDefault}
                </button>
              ) : null}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={t.docTitle}>
              <input
                required
                minLength={2}
                value={docTitle}
                onChange={(e) => setDocTitle(e.target.value)}
                className="input"
              />
            </Field>
            <Field label={t.docLead}>
              <input
                value={docLead}
                onChange={(e) => setDocLead(e.target.value)}
                className="input"
              />
            </Field>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <div>
              <span className="mb-1.5 block text-sm font-semibold">{t.docBody}</span>
              <SourceEditor
                key={`legal-${legalKind}-${legalLocale}-${editorEpoch}`}
                value={docBody}
                language="markdown"
                label={t.docBody}
                onChange={setDocBody}
              />
            </div>
            <div>
              <span className="mb-1.5 block text-sm font-semibold">{t.preview}</span>
              <div className="max-h-[420px] overflow-y-auto rounded-xl border border-line bg-paper p-5">
                <div className="notion" dangerouslySetInnerHTML={{ __html: previewHtml }} />
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <button type="submit" disabled={savingLegal} className="btn btn-primary">
              <Save className="size-4" aria-hidden /> {savingLegal ? common.saving : t.saveLegal}
            </button>
          </div>
        </form>
      </Panel>

      <ConfirmDialog
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        onConfirm={handleResetLegal}
        title={t.resetConfirmTitle}
        description={t.resetConfirmDesc}
        confirmLabel={t.resetDefault}
        cancelLabel={common.cancel}
        closeLabel={common.close}
        busy={savingLegal}
      />
    </div>
  );
}
