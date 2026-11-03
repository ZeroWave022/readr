CREATE INDEX "book_to_genres_genre_id_idx" ON "book_to_genres" ("genre_id");--> statement-breakpoint
CREATE INDEX "books_language_idx" ON "books" ("language");--> statement-breakpoint
CREATE INDEX "books_book_format_idx" ON "books" ("book_format");--> statement-breakpoint
CREATE INDEX "favorite_books_user_id_created_at_idx" ON "favorite_books" ("user_id","created_at");--> statement-breakpoint
CREATE INDEX "favorite_books_book_id_idx" ON "favorite_books" ("book_id");