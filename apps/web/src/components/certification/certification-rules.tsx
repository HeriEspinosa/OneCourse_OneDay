import { Award, BadgeCheck, CalendarDays, Repeat, ShieldCheck, Target, Trophy } from 'lucide-react';
import type { Locale } from '@one/core';
import { getMessages } from '@/i18n';

const PATH_RULES = [
  { id: 'mastery', Icon: Target },
  { id: 'excellence', Icon: Trophy },
  { id: 'integrity', Icon: ShieldCheck },
  { id: 'rhythm', Icon: CalendarDays },
] as const;

const SPEC_RULES = [
  { id: 'paths', Icon: BadgeCheck },
  { id: 'excellence', Icon: Trophy },
  { id: 'consolidation', Icon: Repeat },
] as const;

/** La metodología de Certificación ONE: los dos certificados y sus requisitos. */
export function CertificationRules({
  locale,
  headingLevel = 2,
}: {
  locale: Locale;
  headingLevel?: 2 | 3;
}) {
  const t = getMessages(locale).certification;
  const H = headingLevel === 2 ? 'h2' : 'h3';
  const Sub = headingLevel === 2 ? 'h3' : 'h4';
  const groups = [
    { title: t.pathTitle, lead: t.pathLead, rules: PATH_RULES, letter: 'R' },
    { title: t.specTitle, lead: t.specLead, rules: SPEC_RULES, letter: 'E' },
  ];

  return (
    <div className="space-y-10">
      <div className="grid gap-6 lg:grid-cols-2">
        {groups.map((group) => (
          <section key={group.title} className="card p-6 sm:p-8">
            <div className="flex items-center gap-3">
              <span className="grid size-11 place-items-center rounded-full bg-sun-soft">
                <Award className="size-6 text-sun-strong" aria-hidden />
              </span>
              <H className="text-2xl font-extrabold">{group.title}</H>
            </div>
            <p className="mt-3 text-muted">{group.lead}</p>
            <ol className="mt-6 space-y-4">
              {group.rules.map(({ id, Icon }, i) => (
                <li key={id} className="flex gap-4">
                  <span className="grid size-9 shrink-0 place-items-center rounded-full border border-line bg-paper">
                    <Icon className="size-4 text-sprout" aria-hidden />
                  </span>
                  <div>
                    <Sub className="font-bold">
                      <span className="mr-1 text-muted">{i + 1}.</span> {t.requirements[id].title}
                    </Sub>
                    <p className="text-sm text-ink-soft">{t.requirements[id].text}</p>
                  </div>
                </li>
              ))}
            </ol>
            <p className="mt-6 font-mono text-xs text-muted">ONE-{group.letter}-XXXX-XXXX-XXXX</p>
          </section>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <section className="card p-6 sm:p-8">
          <H className="text-xl font-bold">{t.stepsTitle}</H>
          <ol className="mt-4 space-y-3">
            {t.steps.map((step, i) => (
              <li key={step} className="flex gap-3">
                <span className="font-display text-lg font-extrabold text-sun-strong">{i + 1}</span>
                <span className="text-ink-soft">{step}</span>
              </li>
            ))}
          </ol>
        </section>
        <section className="card bg-ink p-6 text-paper sm:p-8">
          <H className="text-xl font-bold">{t.whyTitle}</H>
          <ul className="mt-4 space-y-3">
            {t.why.map((item) => (
              <li key={item} className="flex gap-3 opacity-90">
                <span className="mt-2 size-1.5 shrink-0 rounded-full bg-sun" aria-hidden />
                {item}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
