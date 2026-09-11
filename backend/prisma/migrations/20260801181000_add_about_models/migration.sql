-- CreateTable
CREATE TABLE "about_pages" (
    "id" UUID NOT NULL,
    "about_heading" TEXT NOT NULL,
    "about_description" TEXT NOT NULL,
    "mission_heading" TEXT NOT NULL,
    "mission_description" TEXT NOT NULL,
    "image" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "about_pages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "about_cards" (
    "id" UUID NOT NULL,
    "heading" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "image" TEXT NOT NULL,
    "display_order" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "about_cards_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "about_cards_display_order_idx" ON "about_cards"("display_order");