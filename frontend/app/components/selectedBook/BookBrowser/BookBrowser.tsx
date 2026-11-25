import { useSearchParams } from "react-router";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from "~/components/ui/Pagination";
import { useBrowseBooks } from "~/hooks/useBrowseBooks";
import { usePageParam } from "~/hooks/usePageParam";
import { cn } from "~/lib/utils";

const DISABLED_STYLE = "pointer-events-none opacity-50";

interface BookBrowserProps {
  bookId: string;
}

// Browses to the previous and next book in the list the user came from
function BookBrowser({ bookId }: BookBrowserProps) {
  const [searchParams] = useSearchParams();
  const { page } = usePageParam();
  const origin = searchParams.get("origin");

  // index is -1 if the list of books is missing, e.g. while it loads or when
  // logged out, or if the book is not on the current page. Then both browse
  // buttons are disabled
  const { books, totalPages } = useBrowseBooks({ origin, page });
  const index = books?.findIndex((b) => b.id === bookId) ?? -1;
  const lastIndex = (books?.length ?? 0) - 1;

  // On the first or last book of the page, browsing continues on the
  // previous or next page, so that page is loaded too
  let adjacentPage: number | undefined;
  if (index === 0 && page > 1) {
    adjacentPage = page - 1;
  } else if (index >= 0 && index === lastIndex && page < totalPages) {
    adjacentPage = page + 1;
  }

  const { books: adjacentBooks } = useBrowseBooks({
    origin,
    page: adjacentPage ?? page,
    enabled: adjacentPage !== undefined,
  });

  const previousBook =
    index > 0
      ? books?.[index - 1]
      : adjacentPage === page - 1
        ? adjacentBooks?.at(-1)
        : undefined;
  const nextBook =
    index >= 0 && index < lastIndex
      ? books?.[index + 1]
      : adjacentPage === page + 1
        ? adjacentBooks?.[0]
        : undefined;

  // Browsing to a book on another page updates the page, so going back to
  // the list shows the page with that book
  function browseSearch(bookPage: number) {
    const browseParams = new URLSearchParams(searchParams);
    if (bookPage > 1) {
      browseParams.set("page", String(bookPage));
    } else {
      browseParams.delete("page");
    }
    return browseParams.toString();
  }

  return (
    <Pagination aria-label="Browse books" className="mt-8">
      <PaginationContent className="gap-8">
        <PaginationItem>
          <PaginationPrevious
            to={{
              pathname: `/book/${previousBook?.id ?? bookId}`,
              search: browseSearch(index > 0 ? page : page - 1),
            }}
            aria-label="Go to previous book"
            aria-disabled={!previousBook}
            tabIndex={!previousBook ? -1 : undefined} // -1 means the link is skipped when tabbing
            className={cn("[&>span]:block", !previousBook && DISABLED_STYLE)}
          />
        </PaginationItem>
        <PaginationItem>
          <PaginationNext
            to={{
              pathname: `/book/${nextBook?.id ?? bookId}`,
              search: browseSearch(index < lastIndex ? page : page + 1),
            }}
            aria-label="Go to next book"
            aria-disabled={!nextBook}
            tabIndex={!nextBook ? -1 : undefined} // -1 means the link is skipped when tabbing
            className={cn("[&>span]:block", !nextBook && DISABLED_STYLE)}
          />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}

export { BookBrowser };
