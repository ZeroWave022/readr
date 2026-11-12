ALTER TABLE "books" ADD COLUMN "publish_year" integer;--> statement-breakpoint
CREATE INDEX "books_publish_year_id_idx" ON "books" ("publish_year" DESC NULLS LAST,"id");--> statement-breakpoint
CREATE INDEX "books_publish_year_asc_id_idx" ON "books" ("publish_year","id");--> statement-breakpoint

-- Add publish_year to books that already exist. Same rules as parsePublishYear in the seed script
UPDATE "books" SET "publish_year" = CASE
  WHEN "publish_date" ~ '\m\d{4}\M' THEN substring("publish_date" from '\m(\d{4})\M')::integer
  WHEN "publish_date" ~ '^\d{2}/\d{2}/\d{2}$' THEN
    CASE WHEN right("publish_date", 2)::integer > 21
      THEN 1900 + right("publish_date", 2)::integer
      ELSE 2000 + right("publish_date", 2)::integer
    END
END;
