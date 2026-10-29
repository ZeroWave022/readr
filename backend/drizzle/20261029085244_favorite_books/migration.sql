CREATE TABLE "favorite_books" (
	"user_id" text,
	"book_id" integer,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "favorite_books_pkey" PRIMARY KEY("user_id","book_id")
);
--> statement-breakpoint
ALTER TABLE "favorite_books" ADD CONSTRAINT "favorite_books_user_id_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "favorite_books" ADD CONSTRAINT "favorite_books_book_id_books_id_fkey" FOREIGN KEY ("book_id") REFERENCES "books"("id") ON DELETE CASCADE;