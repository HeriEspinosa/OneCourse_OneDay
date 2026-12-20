/** Datos estructurados schema.org (los builders tipados viven en lib/seo). Escapa `<` para impedir inyección de HTML. */
export function JsonLd({ data }: { data: object | object[] }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
    />
  );
}
