import { PageHero } from '@/components/catalog/bits';
import { MissingCertificateForm } from '@/components/certification/missing-certificate-form';
import { getT } from '@/i18n/server';
import { routes } from '@/lib/routes';

/**
 * «Certificado no encontrado»: el verificador con el código escrito y el aviso.
 *
 * Lo muestran dos caminos:
 * 1. El Proxy reescribe un código inexistente a `certificates/missing`, que llama a `notFound()`
 *    durante el prerender: así la respuesta conserva el estado HTTP 404 real.
 * 2. Si el Proxy no pudo consultar la base de datos, la página del certificado llama a `notFound()`
 *    y se ve la misma interfaz (con estado 200 y `noindex`, porque el shell ya se envió).
 */
export default async function CertificateNotFound() {
  const { locale, t } = await getT();
  const c = t.certification;
  return (
    <PageHero eyebrow={c.eyebrow} title={c.page.verifyTitle} lead={c.page.verifyLead}>
      <MissingCertificateForm action={routes.certificates(locale)} labels={c.page} />
    </PageHero>
  );
}
