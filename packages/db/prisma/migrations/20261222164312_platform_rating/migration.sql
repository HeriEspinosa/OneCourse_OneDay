-- CreateEnum
CREATE TYPE "RatingSource" AS ENUM ('FLOATING', 'FOOTER', 'COURSE_COMPLETED');

-- CreateTable
CREATE TABLE "PlatformRating" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "stars" INTEGER NOT NULL,
    "comment" TEXT,
    "locale" "Locale" NOT NULL,
    "source" "RatingSource" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PlatformRating_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "PlatformRating_userId_key" ON "PlatformRating"("userId");

-- CreateIndex
CREATE INDEX "PlatformRating_updatedAt_idx" ON "PlatformRating"("updatedAt");

-- AddForeignKey
ALTER TABLE "PlatformRating" ADD CONSTRAINT "PlatformRating_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Defensa en profundidad: la base de datos rechaza estrellas fuera de 1–5 aunque falle la validación de la app.
ALTER TABLE "PlatformRating" ADD CONSTRAINT "PlatformRating_stars_check" CHECK ("stars" BETWEEN 1 AND 5);
