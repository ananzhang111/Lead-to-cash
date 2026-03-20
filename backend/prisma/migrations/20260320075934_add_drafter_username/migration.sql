/*
  Warnings:

  - You are about to drop the `_CustomerToVendor` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the column `source` on the `opportunities` table. All the data in the column will be lost.

*/
-- DropIndex
DROP INDEX "_CustomerToVendor_B_index";

-- DropIndex
DROP INDEX "_CustomerToVendor_AB_unique";

-- AlterTable
ALTER TABLE "contract_documents" ADD COLUMN "stage" TEXT;

-- AlterTable
ALTER TABLE "contracts" ADD COLUMN "down_payment_ratio" DECIMAL;
ALTER TABLE "contracts" ADD COLUMN "drafter_username" TEXT;
ALTER TABLE "contracts" ADD COLUMN "final_payment_ratio" DECIMAL;
ALTER TABLE "contracts" ADD COLUMN "installment_stage_list" JSONB;
ALTER TABLE "contracts" ADD COLUMN "installment_stages" TEXT;
ALTER TABLE "contracts" ADD COLUMN "payment_conditions" TEXT;
ALTER TABLE "contracts" ADD COLUMN "payment_method" TEXT;

-- DropTable
PRAGMA foreign_keys=off;
DROP TABLE "_CustomerToVendor";
PRAGMA foreign_keys=on;

-- CreateTable
CREATE TABLE "lead_sources" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "sort_order" INTEGER DEFAULT 0,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "_CustomerVendors" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,
    CONSTRAINT "_CustomerVendors_A_fkey" FOREIGN KEY ("A") REFERENCES "customers" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "_CustomerVendors_B_fkey" FOREIGN KEY ("B") REFERENCES "vendors" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_opportunities" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "opportunity_number" TEXT,
    "customer_id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'New',
    "estimated_value" DECIMAL,
    "probability" INTEGER DEFAULT 0,
    "source_id" TEXT,
    "expected_close_date" DATETIME,
    "sales_stage" TEXT,
    "competitors" TEXT,
    "decision_makers" TEXT,
    "sales_owner" TEXT,
    "deal_type" TEXT,
    "delivery_model" TEXT,
    "estimated_effort" INTEGER,
    "rich_description" TEXT,
    "project_budget" DECIMAL,
    "business_cost" DECIMAL,
    "labor_cost" DECIMAL,
    "other_cost" DECIMAL,
    "gross_profit" DECIMAL,
    "profit_margin" DECIMAL,
    "business_type" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "opportunities_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "customers" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "opportunities_source_id_fkey" FOREIGN KEY ("source_id") REFERENCES "lead_sources" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_opportunities" ("business_cost", "business_type", "competitors", "created_at", "customer_id", "deal_type", "decision_makers", "delivery_model", "estimated_effort", "estimated_value", "expected_close_date", "gross_profit", "id", "labor_cost", "opportunity_number", "other_cost", "probability", "profit_margin", "project_budget", "rich_description", "sales_owner", "sales_stage", "status", "title") SELECT "business_cost", "business_type", "competitors", "created_at", "customer_id", "deal_type", "decision_makers", "delivery_model", "estimated_effort", "estimated_value", "expected_close_date", "gross_profit", "id", "labor_cost", "opportunity_number", "other_cost", "probability", "profit_margin", "project_budget", "rich_description", "sales_owner", "sales_stage", "status", "title" FROM "opportunities";
DROP TABLE "opportunities";
ALTER TABLE "new_opportunities" RENAME TO "opportunities";
CREATE UNIQUE INDEX "opportunities_opportunity_number_key" ON "opportunities"("opportunity_number");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

-- CreateIndex
CREATE UNIQUE INDEX "lead_sources_name_key" ON "lead_sources"("name");

-- CreateIndex
CREATE UNIQUE INDEX "_CustomerVendors_AB_unique" ON "_CustomerVendors"("A", "B");

-- CreateIndex
CREATE INDEX "_CustomerVendors_B_index" ON "_CustomerVendors"("B");
