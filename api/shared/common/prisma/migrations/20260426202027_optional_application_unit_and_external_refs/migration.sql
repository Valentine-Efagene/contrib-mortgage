-- DropForeignKey
ALTER TABLE `applications` DROP FOREIGN KEY `applications_propertyUnitId_fkey`;

-- AlterTable
ALTER TABLE `applications` ADD COLUMN `externalPropertyRef` VARCHAR(191) NULL,
    ADD COLUMN `externalUnitRef` VARCHAR(191) NULL,
    ADD COLUMN `externalVariantRef` VARCHAR(191) NULL,
    MODIFY `propertyUnitId` VARCHAR(191) NULL;

-- CreateIndex
CREATE INDEX `applications_externalPropertyRef_idx` ON `applications`(`externalPropertyRef`);

-- CreateIndex
CREATE INDEX `applications_externalVariantRef_idx` ON `applications`(`externalVariantRef`);

-- CreateIndex
CREATE INDEX `applications_externalUnitRef_idx` ON `applications`(`externalUnitRef`);

-- AddForeignKey
ALTER TABLE `applications` ADD CONSTRAINT `applications_propertyUnitId_fkey` FOREIGN KEY (`propertyUnitId`) REFERENCES `property_units`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
