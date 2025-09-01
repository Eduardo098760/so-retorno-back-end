/*
  Warnings:

  - The primary key for the `DriverLocation` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `createdAt` on the `DriverLocation` table. All the data in the column will be lost.
  - You are about to alter the column `driverId` on the `DriverLocation` table. The data in that column could be lost. The data in that column will be cast from `String` to `Int`.
  - You are about to alter the column `id` on the `DriverLocation` table. The data in that column could be lost. The data in that column will be cast from `String` to `Int`.
  - The primary key for the `DriverProfile` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to alter the column `id` on the `DriverProfile` table. The data in that column could be lost. The data in that column will be cast from `String` to `Int`.
  - You are about to alter the column `userId` on the `DriverProfile` table. The data in that column could be lost. The data in that column will be cast from `String` to `Int`.
  - The primary key for the `DriverTowType` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to alter the column `driverProfileId` on the `DriverTowType` table. The data in that column could be lost. The data in that column will be cast from `String` to `Int`.
  - You are about to alter the column `id` on the `DriverTowType` table. The data in that column could be lost. The data in that column will be cast from `String` to `Int`.
  - The primary key for the `MatchingLog` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to alter the column `driverId` on the `MatchingLog` table. The data in that column could be lost. The data in that column will be cast from `String` to `Int`.
  - You are about to alter the column `id` on the `MatchingLog` table. The data in that column could be lost. The data in that column will be cast from `String` to `Int`.
  - You are about to alter the column `rideId` on the `MatchingLog` table. The data in that column could be lost. The data in that column will be cast from `String` to `Int`.
  - The primary key for the `Payment` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `driverPayoutAmount` on the `Payment` table. All the data in the column will be lost.
  - You are about to alter the column `id` on the `Payment` table. The data in that column could be lost. The data in that column will be cast from `String` to `Int`.
  - You are about to alter the column `rideId` on the `Payment` table. The data in that column could be lost. The data in that column will be cast from `String` to `Int`.
  - The primary key for the `Rating` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to alter the column `fromUserId` on the `Rating` table. The data in that column could be lost. The data in that column will be cast from `String` to `Int`.
  - You are about to alter the column `id` on the `Rating` table. The data in that column could be lost. The data in that column will be cast from `String` to `Int`.
  - You are about to alter the column `rideId` on the `Rating` table. The data in that column could be lost. The data in that column will be cast from `String` to `Int`.
  - You are about to alter the column `toUserId` on the `Rating` table. The data in that column could be lost. The data in that column will be cast from `String` to `Int`.
  - The primary key for the `Ride` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `description` on the `Ride` table. All the data in the column will be lost.
  - You are about to drop the column `destLat` on the `Ride` table. All the data in the column will be lost.
  - You are about to drop the column `destLng` on the `Ride` table. All the data in the column will be lost.
  - You are about to drop the column `distance` on the `Ride` table. All the data in the column will be lost.
  - You are about to drop the column `estimatedDuration` on the `Ride` table. All the data in the column will be lost.
  - You are about to drop the column `estimatedPrice` on the `Ride` table. All the data in the column will be lost.
  - You are about to drop the column `isScheduled` on the `Ride` table. All the data in the column will be lost.
  - You are about to drop the column `scheduledAt` on the `Ride` table. All the data in the column will be lost.
  - You are about to alter the column `clientId` on the `Ride` table. The data in that column could be lost. The data in that column will be cast from `String` to `Int`.
  - You are about to alter the column `driverId` on the `Ride` table. The data in that column could be lost. The data in that column will be cast from `String` to `Int`.
  - You are about to alter the column `id` on the `Ride` table. The data in that column could be lost. The data in that column will be cast from `String` to `Int`.
  - The primary key for the `ScheduleJob` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `jobType` on the `ScheduleJob` table. All the data in the column will be lost.
  - You are about to drop the column `metadata` on the `ScheduleJob` table. All the data in the column will be lost.
  - You are about to alter the column `id` on the `ScheduleJob` table. The data in that column could be lost. The data in that column will be cast from `String` to `Int`.
  - You are about to alter the column `rideId` on the `ScheduleJob` table. The data in that column could be lost. The data in that column will be cast from `String` to `Int`.
  - The primary key for the `User` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to alter the column `id` on the `User` table. The data in that column could be lost. The data in that column will be cast from `String` to `Int`.
  - Added the required column `userId` to the `DriverLocation` table without a default value. This is not possible if the table is not empty.
  - Made the column `license` on table `DriverProfile` required. This step will fail if there are existing NULL values in that column.
  - Made the column `vehicle` on table `DriverProfile` required. This step will fail if there are existing NULL values in that column.
  - Added the required column `status` to the `MatchingLog` table without a default value. This is not possible if the table is not empty.
  - Added the required column `data` to the `ScheduleJob` table without a default value. This is not possible if the table is not empty.
  - Added the required column `status` to the `ScheduleJob` table without a default value. This is not possible if the table is not empty.
  - Added the required column `type` to the `ScheduleJob` table without a default value. This is not possible if the table is not empty.

*/
-- CreateTable
CREATE TABLE "Admin" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'ADMIN',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Empresa" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nome" TEXT NOT NULL,
    "cnpj" TEXT NOT NULL,
    "endereco" TEXT,
    "telefone" TEXT,
    "email" TEXT,
    "status" TEXT NOT NULL DEFAULT 'ativa',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Frota" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "empresaId" INTEGER NOT NULL,
    "tipoGuincho" TEXT NOT NULL,
    "veiculoTipo" TEXT NOT NULL,
    "placa" TEXT NOT NULL,
    "licencaValida" BOOLEAN NOT NULL DEFAULT true,
    "status" TEXT NOT NULL DEFAULT 'disponivel',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Frota_empresaId_fkey" FOREIGN KEY ("empresaId") REFERENCES "Empresa" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Motorista" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nome" TEXT NOT NULL,
    "documento" TEXT NOT NULL,
    "tipoGuincho" TEXT NOT NULL,
    "veiculoTipo" TEXT NOT NULL,
    "contaBancaria" TEXT,
    "online" BOOLEAN NOT NULL DEFAULT false,
    "status" TEXT NOT NULL DEFAULT 'ativo',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Refund" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "paymentId" INTEGER NOT NULL,
    "amount" REAL NOT NULL,
    "reason" TEXT,
    "status" TEXT NOT NULL,
    "provider" TEXT,
    "providerRefundId" TEXT,
    "processedAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Refund_paymentId_fkey" FOREIGN KEY ("paymentId") REFERENCES "Payment" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Payout" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "driverId" INTEGER NOT NULL,
    "amount" REAL NOT NULL,
    "status" TEXT NOT NULL,
    "paymentId" INTEGER,
    "providerPayoutId" TEXT,
    "failureReason" TEXT,
    "processedAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Payout_driverId_fkey" FOREIGN KEY ("driverId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Payout_paymentId_fkey" FOREIGN KEY ("paymentId") REFERENCES "Payment" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "PricingRule" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "categoriaGuincho" TEXT NOT NULL,
    "tipoVeiculo" TEXT NOT NULL,
    "valorSaida" REAL NOT NULL,
    "kmInclusoSaida" INTEGER NOT NULL DEFAULT 40,
    "valorKm" REAL NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_DriverLocation" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "userId" INTEGER NOT NULL,
    "driverId" INTEGER,
    "latitude" REAL NOT NULL,
    "longitude" REAL NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "DriverLocation_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "DriverLocation_driverId_fkey" FOREIGN KEY ("driverId") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_DriverLocation" ("driverId", "id", "isActive", "latitude", "longitude", "updatedAt") SELECT "driverId", "id", "isActive", "latitude", "longitude", "updatedAt" FROM "DriverLocation";
DROP TABLE "DriverLocation";
ALTER TABLE "new_DriverLocation" RENAME TO "DriverLocation";
CREATE UNIQUE INDEX "DriverLocation_userId_key" ON "DriverLocation"("userId");
CREATE TABLE "new_DriverProfile" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "userId" INTEGER NOT NULL,
    "vehicle" TEXT NOT NULL,
    "license" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "DriverProfile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_DriverProfile" ("createdAt", "id", "isActive", "license", "updatedAt", "userId", "vehicle") SELECT "createdAt", "id", "isActive", "license", "updatedAt", "userId", "vehicle" FROM "DriverProfile";
DROP TABLE "DriverProfile";
ALTER TABLE "new_DriverProfile" RENAME TO "DriverProfile";
CREATE UNIQUE INDEX "DriverProfile_userId_key" ON "DriverProfile"("userId");
CREATE TABLE "new_DriverTowType" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "driverProfileId" INTEGER NOT NULL,
    "towType" TEXT NOT NULL,
    CONSTRAINT "DriverTowType_driverProfileId_fkey" FOREIGN KEY ("driverProfileId") REFERENCES "DriverProfile" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_DriverTowType" ("driverProfileId", "id", "towType") SELECT "driverProfileId", "id", "towType" FROM "DriverTowType";
DROP TABLE "DriverTowType";
ALTER TABLE "new_DriverTowType" RENAME TO "DriverTowType";
CREATE UNIQUE INDEX "DriverTowType_driverProfileId_towType_key" ON "DriverTowType"("driverProfileId", "towType");
CREATE TABLE "new_MatchingLog" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "rideId" INTEGER NOT NULL,
    "driverId" INTEGER NOT NULL,
    "status" TEXT NOT NULL,
    "distance" REAL,
    "notificationSent" BOOLEAN NOT NULL DEFAULT false,
    "responded" BOOLEAN NOT NULL DEFAULT false,
    "accepted" BOOLEAN NOT NULL DEFAULT false,
    "responseTime" INTEGER,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
INSERT INTO "new_MatchingLog" ("accepted", "createdAt", "distance", "driverId", "id", "notificationSent", "responded", "responseTime", "rideId") SELECT "accepted", "createdAt", "distance", "driverId", "id", "notificationSent", "responded", "responseTime", "rideId" FROM "MatchingLog";
DROP TABLE "MatchingLog";
ALTER TABLE "new_MatchingLog" RENAME TO "MatchingLog";
CREATE TABLE "new_Payment" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "rideId" INTEGER NOT NULL,
    "amount" REAL NOT NULL,
    "driverAmount" REAL,
    "platformFee" REAL,
    "currency" TEXT NOT NULL DEFAULT 'BRL',
    "method" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "provider" TEXT,
    "providerPaymentId" TEXT,
    "escrowId" TEXT,
    "capturedAt" DATETIME,
    "refundedAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Payment_rideId_fkey" FOREIGN KEY ("rideId") REFERENCES "Ride" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_Payment" ("amount", "createdAt", "currency", "id", "method", "platformFee", "provider", "providerPaymentId", "rideId", "status", "updatedAt") SELECT "amount", "createdAt", "currency", "id", "method", "platformFee", "provider", "providerPaymentId", "rideId", "status", "updatedAt" FROM "Payment";
DROP TABLE "Payment";
ALTER TABLE "new_Payment" RENAME TO "Payment";
CREATE TABLE "new_Rating" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "rideId" INTEGER NOT NULL,
    "fromUserId" INTEGER NOT NULL,
    "toUserId" INTEGER NOT NULL,
    "score" INTEGER NOT NULL,
    "comment" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Rating_rideId_fkey" FOREIGN KEY ("rideId") REFERENCES "Ride" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Rating_fromUserId_fkey" FOREIGN KEY ("fromUserId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Rating_toUserId_fkey" FOREIGN KEY ("toUserId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_Rating" ("comment", "createdAt", "fromUserId", "id", "rideId", "score", "toUserId") SELECT "comment", "createdAt", "fromUserId", "id", "rideId", "score", "toUserId" FROM "Rating";
DROP TABLE "Rating";
ALTER TABLE "new_Rating" RENAME TO "Rating";
CREATE UNIQUE INDEX "Rating_rideId_fromUserId_toUserId_key" ON "Rating"("rideId", "fromUserId", "toUserId");
CREATE TABLE "new_Ride" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "clientId" INTEGER NOT NULL,
    "driverId" INTEGER,
    "frotaId" INTEGER,
    "empresaId" INTEGER,
    "status" TEXT NOT NULL,
    "towType" TEXT,
    "vehicleType" TEXT,
    "originLat" REAL,
    "originLng" REAL,
    "destinationLat" REAL,
    "destinationLng" REAL,
    "origin" TEXT,
    "destination" TEXT,
    "distanciaKm" REAL,
    "emRota" BOOLEAN NOT NULL DEFAULT false,
    "preco" REAL,
    "notificationSentAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Ride_clientId_fkey" FOREIGN KEY ("clientId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Ride_driverId_fkey" FOREIGN KEY ("driverId") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Ride_frotaId_fkey" FOREIGN KEY ("frotaId") REFERENCES "Frota" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Ride_empresaId_fkey" FOREIGN KEY ("empresaId") REFERENCES "Empresa" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_Ride" ("clientId", "createdAt", "destination", "driverId", "id", "notificationSentAt", "origin", "originLat", "originLng", "status", "towType", "updatedAt", "vehicleType") SELECT "clientId", "createdAt", "destination", "driverId", "id", "notificationSentAt", "origin", "originLat", "originLng", "status", "towType", "updatedAt", "vehicleType" FROM "Ride";
DROP TABLE "Ride";
ALTER TABLE "new_Ride" RENAME TO "Ride";
CREATE TABLE "new_ScheduleJob" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "type" TEXT NOT NULL,
    "data" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "maxAttempts" INTEGER NOT NULL DEFAULT 3,
    "executed" BOOLEAN NOT NULL DEFAULT false,
    "executedAt" DATETIME,
    "rideId" INTEGER,
    "scheduledFor" DATETIME NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_ScheduleJob" ("attempts", "createdAt", "executed", "executedAt", "id", "maxAttempts", "rideId", "scheduledFor", "updatedAt") SELECT "attempts", "createdAt", "executed", "executedAt", "id", "maxAttempts", "rideId", "scheduledFor", "updatedAt" FROM "ScheduleJob";
DROP TABLE "ScheduleJob";
ALTER TABLE "new_ScheduleJob" RENAME TO "ScheduleJob";
CREATE TABLE "new_User" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "name" TEXT,
    "phone" TEXT,
    "role" TEXT NOT NULL,
    "isOnline" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_User" ("createdAt", "email", "id", "isOnline", "name", "password", "phone", "role", "updatedAt") SELECT "createdAt", "email", "id", "isOnline", "name", "password", "phone", "role", "updatedAt" FROM "User";
DROP TABLE "User";
ALTER TABLE "new_User" RENAME TO "User";
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

-- CreateIndex
CREATE UNIQUE INDEX "Admin_email_key" ON "Admin"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Empresa_cnpj_key" ON "Empresa"("cnpj");

-- CreateIndex
CREATE UNIQUE INDEX "Frota_placa_key" ON "Frota"("placa");

-- CreateIndex
CREATE UNIQUE INDEX "Motorista_documento_key" ON "Motorista"("documento");

-- CreateIndex
CREATE UNIQUE INDEX "PricingRule_categoriaGuincho_tipoVeiculo_key" ON "PricingRule"("categoriaGuincho", "tipoVeiculo");
