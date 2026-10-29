CREATE TABLE "book_genres" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "book_genres_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"genre" text NOT NULL UNIQUE
);
--> statement-breakpoint
CREATE TABLE "book_to_genres" (
	"book_id" integer,
	"genre_id" integer,
	CONSTRAINT "book_to_genres_pkey" PRIMARY KEY("book_id","genre_id")
);
--> statement-breakpoint
CREATE TABLE "books" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "books_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"isbn" varchar(13) NOT NULL,
	"title" text NOT NULL,
	"series" text,
	"author" text NOT NULL,
	"description" text,
	"language" text,
	"book_format" text,
	"edition" text,
	"pages" integer NOT NULL,
	"publisher" text,
	"publish_date" text,
	"cover_img_url" text,
	"rating" real,
	"num_ratings" integer
);
--> statement-breakpoint
ALTER TABLE "book_to_genres" ADD CONSTRAINT "book_to_genres_book_id_books_id_fkey" FOREIGN KEY ("book_id") REFERENCES "books"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "book_to_genres" ADD CONSTRAINT "book_to_genres_genre_id_book_genres_id_fkey" FOREIGN KEY ("genre_id") REFERENCES "book_genres"("id") ON DELETE CASCADE;