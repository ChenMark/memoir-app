/*
  Warnings:

  - Added the required column `filename` to the `photos` table without a default value. This is not possible if the table is not empty.
  - Added the required column `mimetype` to the `photos` table without a default value. This is not possible if the table is not empty.
  - Added the required column `size` to the `photos` table without a default value. This is not possible if the table is not empty.

*/
-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_photos" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "url" TEXT NOT NULL,
    "filename" TEXT NOT NULL,
    "mimetype" TEXT NOT NULL,
    "size" INTEGER NOT NULL,
    "memoirId" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "photos_memoirId_fkey" FOREIGN KEY ("memoirId") REFERENCES "memoirs" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_photos" ("createdAt", "id", "memoirId", "url") SELECT "createdAt", "id", "memoirId", "url" FROM "photos";
DROP TABLE "photos";
ALTER TABLE "new_photos" RENAME TO "photos";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
