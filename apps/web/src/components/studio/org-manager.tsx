'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Copy, Pencil, Save, Trash2 } from 'lucide-react';
import { deleteOrganizationAction, updateOrganizationAction } from '@/app/actions/studio-admin';
import { fmt, type Messages } from '@/i18n';
import { ConfirmDialog, Dialog } from './dialog';
import { useToast } from './toast';
import { Field } from './ui';

interface OrgActionsProps {
  org: { id: string; name: string; slug: string; domains: string[] };
  labels: Messages['studio']['apiKeys'];
  common: Messages['studio']['common'];
}

/** Acciones de edición y eliminación de una organización de distribución. */
export function OrgActions({ org, labels: t, common }: OrgActionsProps) {
  const router = useRouter();
  const { notify } = useToast();
  const [editOpen, setEditOpen] = useState(false);
  const [name, setName] = useState(org.name);
  const [domains, setDomains] = useState(org.domains.join(', '));
  const [busy, setBusy] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await updateOrganizationAction(org.id, name, domains);
      if (res.ok) {
        setEditOpen(false);
        notify(common.saved, 'ok');
        router.refresh();
      } else {
        notify(common.error, 'error');
      }
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    setBusy(true);
    try {
      const res = await deleteOrganizationAction(org.id, org.slug);
      if (res.ok) {
        setDeleteOpen(false);
        notify(common.saved, 'ok');
        router.refresh();
      } else {
        notify(common.error, 'error');
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex items-center gap-1">
      <button
        type="button"
        onClick={() => setEditOpen(true)}
        aria-label={t.editOrg}
        className="grid size-8 place-items-center rounded-lg text-muted hover:bg-paper hover:text-ink"
      >
        <Pencil className="size-4" aria-hidden />
      </button>
      <button
        type="button"
        onClick={() => setDeleteOpen(true)}
        aria-label={t.deleteOrg}
        className="grid size-8 place-items-center rounded-lg text-danger hover:bg-danger-soft"
      >
        <Trash2 className="size-4" aria-hidden />
      </button>

      <Dialog
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title={t.editOrg}
        closeLabel={common.close}
      >
        <form onSubmit={(e) => void handleSave(e)} className="space-y-4">
          <Field label={t.name}>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="input"
            />
          </Field>
          <Field label={t.allowedDomains} hint={t.commaSeparated}>
            <input
              value={domains}
              onChange={(e) => setDomains(e.target.value)}
              className="input font-mono text-sm"
              placeholder="intranet.acme.com, lms.acme.com"
            />
          </Field>
          <div className="flex justify-end gap-2">
            <button type="button" className="btn btn-ghost" onClick={() => setEditOpen(false)}>
              {common.cancel}
            </button>
            <button type="submit" disabled={busy} className="btn btn-primary">
              <Save className="size-4" aria-hidden /> {busy ? common.saving : common.confirm}
            </button>
          </div>
        </form>
      </Dialog>

      <ConfirmDialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={handleDelete}
        title={t.deleteOrg}
        description={t.deleteOrgDesc}
        requireText={org.slug}
        requireTextLabel={fmt(t.deleteOrgConfirm, { slug: org.slug })}
        confirmLabel={common.delete}
        cancelLabel={common.cancel}
        closeLabel={common.close}
        busy={busy}
      />
    </div>
  );
}

/** Bloques copiables listos para entregar a empresas integradoras (cURL, iframe de embed y MCP). */
export function DistributionSnippets({
  siteUrl,
  locale,
  labels: t,
  common,
}: {
  siteUrl: string;
  locale: string;
  labels: Messages['studio']['apiKeys'];
  common: Messages['studio']['common'];
}) {
  const { notify } = useToast();
  const snippets = [
    {
      label: t.snippetCurl,
      code: `curl -H "Authorization: Bearer one_live_TU_CLAVE" "${siteUrl}/api/v1/courses?locale=${locale}"`,
    },
    {
      label: t.snippetEmbed,
      code: `<iframe src="${siteUrl}/${locale}/embed/courses/SLUG_DEL_CURSO" width="100%" height="720" loading="lazy"></iframe>`,
    },
    {
      label: t.snippetMcp,
      code: JSON.stringify(
        {
          mcpServers: {
            onecourse: {
              url: `${siteUrl}/mcp`,
              headers: { Authorization: 'Bearer one_live_TU_CLAVE' },
            },
          },
        },
        null,
        2,
      ),
    },
  ];

  return (
    <div className="space-y-3">
      {snippets.map((s) => (
        <div key={s.label} className="rounded-xl border border-line bg-paper p-3">
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-muted">{s.label}</span>
            <button
              type="button"
              onClick={async () => {
                await navigator.clipboard.writeText(s.code);
                notify(common.copied, 'ok');
              }}
              className="inline-flex items-center gap-1 text-xs font-semibold text-sky-strong hover:underline"
            >
              <Copy className="size-3.5" aria-hidden /> {common.copy}
            </button>
          </div>
          <pre className="overflow-x-auto font-mono text-xs text-ink-soft">{s.code}</pre>
        </div>
      ))}
    </div>
  );
}
