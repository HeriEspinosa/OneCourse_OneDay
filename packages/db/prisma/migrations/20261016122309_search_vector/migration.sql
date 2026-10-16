-- Búsqueda de texto completo indexada: el vector se calcula al escribir (trigger), no en cada consulta.

-- AlterTable
ALTER TABLE "SearchDocument" ADD COLUMN     "searchVector" tsvector;

-- Mantiene "searchVector" = to_tsvector('simple', body) en cada inserción/actualización.
CREATE FUNCTION "SearchDocument_searchVector_update"() RETURNS trigger AS $$
BEGIN
  NEW."searchVector" := to_tsvector('simple', NEW."body");
  RETURN NEW;
END
$$ LANGUAGE plpgsql;

CREATE TRIGGER "SearchDocument_searchVector_trigger"
  BEFORE INSERT OR UPDATE OF "body" ON "SearchDocument"
  FOR EACH ROW EXECUTE FUNCTION "SearchDocument_searchVector_update"();

-- Documentos existentes
UPDATE "SearchDocument" SET "searchVector" = to_tsvector('simple', "body");

-- CreateIndex
CREATE INDEX "SearchDocument_searchVector_idx" ON "SearchDocument" USING GIN ("searchVector");
