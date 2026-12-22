'use client';

import { useActionState, useEffect, useState } from 'react';
import { Copy, Image as ImageIcon, Save, Search, X } from 'lucide-react';
import {
  LOCALES,
  TAXONOMY_KINDS,
  type CourseLevel,
  type Locale,
  type TaxonomyKind,
} from '@one/core';
import { updateCourse } from '@/app/actions/studio';
import { fmt, type Messages } from '@/i18n';
import { MediaPicker } from './media-picker';
import { useToast } from './toast';
import { Field, Panel } from './ui';

export interface CourseTranslationState {
  title: string;
  slug: string;
  summary: string;
  outcomes: string;
  seoTitle: string;
  seoDescription: string;
}

export interface TermOption {
  id: string;
  kind: TaxonomyKind;
  name: string;
}

export interface RelatedCourseOption {
  id: string;
  title: string;
}

interface Props {
  courseId: string;
  uiLocale: Locale;
  siteUrl: string;
  initialLevel: CourseLevel;
  initialCover: { id: string; url: string; alt: string | null } | null;
  initialTranslations: Record<Locale, CourseTranslationState>;
  terms: TermOption[];
  selectedTermIds: string[];
  otherCourses: RelatedCourseOption[];
  selectedRelations: Record<'NEXT' | 'PREREQUISITE' | 'RELATED', string[]>;
  labels: Messages['studio']['course'];
  levelLabels: Messages['course']['level'];
  termPluralLabels: Messages['terms']['plural'];
  common: Messages['studio']['common'];
}

function seoTone(len: number, min: number, max: number): string {
  if (len === 0) return 'text-muted';
  if (len >= min && len <= max) return 'text-sprout-strong';
  return 'text-warn';
}

/**
 * Formulario completo de configuración, metadatos SEO, portada y grafo del curso.
 * Mantiene los campos de ambos idiomas y todos los checkboxes montados (ocultos con `hidden`)
 * para que FormData envíe siempre el estado completo sin perder datos al cambiar de pestaña o filtrar.
 */
export function CourseSettingsForm({
  courseId,
  uiLocale,
  siteUrl,
  initialLevel,
  initialCover,
  initialTranslations,
  terms,
  selectedTermIds,
  otherCourses,
  selectedRelations,
  labels: st,
  levelLabels,
  termPluralLabels,
  common,
}: Props) {
  const { notify } = useToast();
  const [activeLocale, setActiveLocale] = useState<Locale>(uiLocale);
  const [tr, setTr] = useState<Record<Locale, CourseTranslationState>>(initialTranslations);
  const [cover, setCover] = useState(initialCover);
  const [pickerOpen, setPickerOpen] = useState(false);

  const [termQuery, setTermQuery] = useState('');
  const [courseQuery, setCourseQuery] = useState('');
  const [checkedTerms, setCheckedTerms] = useState<Set<string>>(() => new Set(selectedTermIds));
  const [checkedRels, setCheckedRels] = useState<
    Record<'NEXT' | 'PREREQUISITE' | 'RELATED', Set<string>>
  >(() => ({
    NEXT: new Set(selectedRelations.NEXT),
    PREREQUISITE: new Set(selectedRelations.PREREQUISITE),
    RELATED: new Set(selectedRelations.RELATED),
  }));

  const [state, formAction, pending] = useActionState<
    { ok: boolean; error?: string; seq: number },
    FormData
  >(
    async (_prev, formData) => {
      const res = await updateCourse(courseId, formData);
      return { ok: res.ok, error: res.ok ? undefined : res.error, seq: Date.now() };
    },
    { ok: false, error: undefined, seq: 0 },
  );

  useEffect(() => {
    if (!state.seq) return;
    if (state.ok) notify(common.saved, 'ok');
    else notify(state.error ?? common.error, 'error');
  }, [state, notify, common.saved, common.error]);

  const setField = (locale: Locale, patch: Partial<CourseTranslationState>) =>
    setTr((all) => ({ ...all, [locale]: { ...all[locale], ...patch } }));

  const otherLocale: Locale = activeLocale === 'es' ? 'en' : 'es';
  const copyFromOther = () => {
    setTr((all) => ({ ...all, [activeLocale]: { ...all[otherLocale] } }));
  };

  const toggleTerm = (id: string) =>
    setCheckedTerms((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const toggleRel = (type: 'NEXT' | 'PREREQUISITE' | 'RELATED', id: string) =>
    setCheckedRels((prev) => {
      const next = new Set(prev[type]);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return { ...prev, [type]: next };
    });

  const normTermQ = termQuery.trim().toLowerCase();
  const normCourseQ = courseQuery.trim().toLowerCase();
  const current = tr[activeLocale];
  const effectiveSeoTitle = (current.seoTitle || current.title).trim();
  const effectiveSeoDesc = (current.seoDescription || current.summary).trim();

  return (
    <form action={formAction} className="space-y-6">
      <Panel
        collapsible
        id="course-settings"
        title={st.course}
        actions={
          <button type="submit" disabled={pending} className="btn btn-primary !py-2 text-sm">
            <Save className="size-4" aria-hidden /> {pending ? common.saving : st.save}
          </button>
        }
      >
        <div className="mb-5 grid gap-4 sm:grid-cols-2">
          <Field label={st.level}>
            <select name="level" defaultValue={initialLevel} className="input">
              {(['BEGINNER', 'INTERMEDIATE', 'ADVANCED'] as const).map((level) => (
                <option key={level} value={level}>
                  {levelLabels[level]}
                </option>
              ))}
            </select>
          </Field>

          <div>
            <span className="text-sm font-semibold">{st.cover}</span>
            <span className="ml-2 text-xs text-muted">{st.coverHint}</span>
            <input type="hidden" name="coverAssetId" value={cover?.id ?? ''} />
            <div className="mt-1.5 flex items-center gap-2.5">
              {cover ? (
                <img
                  src={cover.url}
                  alt={cover.alt ?? ''}
                  className="h-11 w-16 rounded-lg border border-line object-cover"
                />
              ) : (
                <span className="grid h-11 w-16 place-items-center rounded-lg border border-line bg-paper text-muted">
                  <ImageIcon className="size-4" aria-hidden />
                </span>
              )}
              <button
                type="button"
                onClick={() => setPickerOpen(true)}
                className="btn btn-ghost !px-3 !py-1.5 text-xs"
              >
                {st.chooseCover}
              </button>
              {cover ? (
                <button
                  type="button"
                  onClick={() => setCover(null)}
                  aria-label={st.removeCover}
                  className="grid size-8 place-items-center rounded-lg text-danger hover:bg-danger-soft"
                >
                  <X className="size-4" aria-hidden />
                </button>
              ) : null}
            </div>
          </div>
        </div>

        <div className="mb-4 flex flex-wrap items-center gap-2">
          <div className="flex rounded-full border border-line bg-paper p-1" role="tablist">
            {LOCALES.map((l) => {
              const complete = Boolean(tr[l].title.trim() && tr[l].summary.trim());
              return (
                <button
                  key={l}
                  type="button"
                  role="tab"
                  aria-selected={activeLocale === l}
                  onClick={() => setActiveLocale(l)}
                  className={`flex items-center gap-1.5 rounded-full px-4 py-1 text-xs font-bold uppercase ${
                    activeLocale === l ? 'bg-ink text-paper' : 'text-muted hover:text-ink'
                  }`}
                >
                  {l}
                  <span
                    aria-hidden
                    className={`size-1.5 rounded-full ${complete ? 'bg-sprout' : 'bg-warn'}`}
                  />
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={copyFromOther}
            className="btn btn-ghost ml-auto !px-3 !py-1 text-xs"
          >
            <Copy className="size-3.5" aria-hidden />{' '}
            {fmt(st.copyFromLocale, { locale: otherLocale.toUpperCase() })}
          </button>
        </div>

        {LOCALES.map((l) => {
          const item = tr[l];
          const titleLen = (item.seoTitle || item.title).trim().length;
          const descLen = (item.seoDescription || item.summary).trim().length;
          return (
            <fieldset
              key={l}
              hidden={activeLocale !== l}
              className="space-y-3 rounded-xl border border-line p-4"
            >
              <legend className="px-1 text-xs font-bold uppercase text-muted">{l}</legend>
              <Field label={st.title}>
                <input
                  name={`title.${l}`}
                  value={item.title}
                  onChange={(e) => setField(l, { title: e.target.value })}
                  className="input"
                />
              </Field>
              <Field label={st.slug} hint={st.slugHint}>
                <input
                  name={`slug.${l}`}
                  value={item.slug}
                  onChange={(e) => setField(l, { slug: e.target.value })}
                  className="input font-mono text-sm"
                />
              </Field>
              <Field
                label={st.summary}
                hint={`${st.summaryHint} · ${fmt(st.seoChars, { n: item.summary.trim().length })}`}
              >
                <textarea
                  name={`summary.${l}`}
                  value={item.summary}
                  onChange={(e) => setField(l, { summary: e.target.value })}
                  rows={3}
                  className="input"
                />
              </Field>
              <Field label={st.outcomes} hint={st.outcomesHint}>
                <textarea
                  name={`outcomes.${l}`}
                  value={item.outcomes}
                  onChange={(e) => setField(l, { outcomes: e.target.value })}
                  rows={3}
                  className="input"
                />
              </Field>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label={st.seoTitle}>
                  <input
                    name={`seoTitle.${l}`}
                    value={item.seoTitle}
                    onChange={(e) => setField(l, { seoTitle: e.target.value })}
                    className="input"
                  />
                  <span className={`mt-1 block text-xs font-medium ${seoTone(titleLen, 15, 60)}`}>
                    {fmt(st.seoChars, { n: titleLen })} (15–60)
                  </span>
                </Field>
                <Field label={st.seoDescription}>
                  <input
                    name={`seoDescription.${l}`}
                    value={item.seoDescription}
                    onChange={(e) => setField(l, { seoDescription: e.target.value })}
                    className="input"
                  />
                  <span className={`mt-1 block text-xs font-medium ${seoTone(descLen, 70, 160)}`}>
                    {fmt(st.seoChars, { n: descLen })} (70–160)
                  </span>
                </Field>
              </div>
            </fieldset>
          );
        })}

        {/* Vista previa tipo buscador (SERP) del idioma activo */}
        <div className="mt-4 rounded-xl border border-line bg-paper p-3.5">
          <p className="text-[0.7rem] font-bold uppercase tracking-wider text-muted">
            {st.seoPreview}
          </p>
          <p className="mt-1 truncate font-mono text-xs text-sprout-strong">
            {siteUrl}/{activeLocale}/{activeLocale === 'es' ? 'cursos' : 'courses'}/
            {current.slug || '…'}
          </p>
          <p className="mt-0.5 truncate text-base font-semibold text-sky-strong">
            {effectiveSeoTitle || '—'}
          </p>
          <p className="mt-0.5 line-clamp-2 text-xs text-muted">{effectiveSeoDesc || '—'}</p>
        </div>
      </Panel>

      <Panel
        collapsible
        id="course-graph"
        title={st.graph}
        description={st.graphLead}
        actions={
          <span className="rounded-full bg-paper px-2.5 py-1 text-xs font-semibold text-muted">
            {fmt(st.selectedCount, { n: checkedTerms.size })}
          </span>
        }
      >
        <div className="relative mb-4">
          <Search
            className="pointer-events-none absolute left-3 top-2.5 size-4 text-muted"
            aria-hidden
          />
          <input
            type="search"
            value={termQuery}
            onChange={(e) => setTermQuery(e.target.value)}
            placeholder={st.filterTerms}
            aria-label={st.filterTerms}
            className="input !py-1.5 !pl-9 text-sm"
          />
        </div>

        {TAXONOMY_KINDS.map((kind) => {
          const kindTerms = terms.filter((term) => term.kind === kind);
          if (!kindTerms.length) return null;
          return (
            <fieldset key={kind} className="mb-4">
              <legend className="mb-2 text-sm font-semibold">{termPluralLabels[kind]}</legend>
              <div className="flex flex-wrap gap-2">
                {kindTerms.map((term) => {
                  const visible = !normTermQ || term.name.toLowerCase().includes(normTermQ);
                  return (
                    <label
                      key={term.id}
                      hidden={!visible}
                      className="chip cursor-pointer has-[:checked]:border-ink has-[:checked]:bg-ink has-[:checked]:text-paper"
                    >
                      <input
                        type="checkbox"
                        name="terms"
                        value={term.id}
                        checked={checkedTerms.has(term.id)}
                        onChange={() => toggleTerm(term.id)}
                        className="sr-only"
                      />
                      {term.name}
                    </label>
                  );
                })}
              </div>
            </fieldset>
          );
        })}

        {otherCourses.length ? (
          <div className="mt-5 border-t border-line pt-4">
            <div className="relative mb-4">
              <Search
                className="pointer-events-none absolute left-3 top-2.5 size-4 text-muted"
                aria-hidden
              />
              <input
                type="search"
                value={courseQuery}
                onChange={(e) => setCourseQuery(e.target.value)}
                placeholder={st.filterCourses}
                aria-label={st.filterCourses}
                className="input !py-1.5 !pl-9 text-sm"
              />
            </div>

            {(['NEXT', 'PREREQUISITE', 'RELATED'] as const).map((type) => (
              <fieldset key={type} className="mb-4">
                <legend className="mb-2 text-sm font-semibold">
                  {st.relations[type]}{' '}
                  <span className="font-normal text-muted">({checkedRels[type].size})</span>
                </legend>
                <div className="flex flex-wrap gap-2">
                  {otherCourses.map((other) => {
                    const visible = !normCourseQ || other.title.toLowerCase().includes(normCourseQ);
                    return (
                      <label
                        key={other.id}
                        hidden={!visible}
                        className="chip cursor-pointer has-[:checked]:border-ink has-[:checked]:bg-ink has-[:checked]:text-paper"
                      >
                        <input
                          type="checkbox"
                          name={`rel.${type}`}
                          value={other.id}
                          checked={checkedRels[type].has(other.id)}
                          onChange={() => toggleRel(type, other.id)}
                          className="sr-only"
                        />
                        {other.title}
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            ))}
          </div>
        ) : null}
      </Panel>

      <MediaPicker
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onlyKind="IMAGE"
        title={st.chooseCover}
        searchPlaceholder={common.search}
        emptyLabel="—"
        closeLabel={common.close}
        allLabel={common.all}
        onSelect={(asset) => setCover({ id: asset.id, url: asset.url, alt: asset.alt })}
      />
    </form>
  );
}
