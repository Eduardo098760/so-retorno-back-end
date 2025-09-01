-- CreateTable
CREATE TABLE "ScheduleJob" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "rideId" TEXT NOT NULL,
    "jobType" TEXT NOT NULL,
    "scheduledFor" DATETIME NOT NULL,
    "executed" BOOLEAN NOT NULL DEFAULT false,
    "executedAt" DATETIME,
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "maxAttempts" INTEGER NOT NULL DEFAULT 3,
    "metadata" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "ScheduleJob_rideId_fkey" FOREIGN KEY ("rideId") REFERENCES "Ride" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Ride" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "clientId" TEXT NOT NULL,
    "driverId" TEXT,
    "origin" TEXT NOT NULL,
    "destination" TEXT NOT NULL,
    "originLat" REAL,
    "originLng" REAL,
    "destLat" REAL,
    "destLng" REAL,
    "vehicleType" TEXT NOT NULL,
    "towType" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'REQUESTED',
    "description" TEXT,
    "estimatedPrice" REAL,
    "distance" REAL,
    "estimatedDuration" INTEGER,
    "scheduledAt" DATETIME,
    "isScheduled" BOOLEAN NOT NULL DEFAULT false,
    "notificationSentAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Ride_clientId_fkey" FOREIGN KEY ("clientId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Ride_driverId_fkey" FOREIGN KEY ("driverId") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_Ride" ("clientId", "createdAt", "description", "destLat", "destLng", "destination", "distance", "driverId", "estimatedDuration", "estimatedPrice", "id", "origin", "originLat", "originLng", "status", "towType", "updatedAt", "vehicleType") SELECT "clientId", "createdAt", "description", "destLat", "destLng", "destination", "distance", "driverId", "estimatedDuration", "estimatedPrice", "id", "origin", "originLat", "originLng", "status", "towType", "updatedAt", "vehicleType" FROM "Ride";
DROP TABLE "Ride";
ALTER TABLE "new_Ride" RENAME TO "Ride";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

-- CreateIndex
CREATE INDEX "ScheduleJob_scheduledFor_executed_idx" ON "ScheduleJob"("scheduledFor", "executed");
