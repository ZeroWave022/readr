import { useSearchParams } from "react-router";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "~/components/ui/Pagination";

const DISABLED_STYLE = "pointer-events-none opacity-50";

interface BookPaginationProps {
  totalPages: number;
  searchParam?: string;
  // id of the element to scroll to when changing page. Scrolls to the top of the page by default
  scrollTargetId?: string;
}

function BookPagination({
  totalPages,
  searchParam = "page",
  scrollTargetId,
}: BookPaginationProps) {
  const [searchParams] = useSearchParams();
  const currentPage = parseInt(searchParams.get(searchParam) ?? "1");

  const isFirstPage = currentPage === 1;
  const isLastPage = currentPage === totalPages;

  // Pages around the current page (one before, current, one after)
  // For each page in the list, keep only page numbers larger than 1 and less than the last page
  const middlePages = [currentPage - 1, currentPage, currentPage + 1].filter(
    (page) => page > 1 && page < totalPages,
  );

  // Show ellipsis when there is a gap between the first/last page and the middle pages
  const showStartEllipsis = currentPage > 3;
  const showEndEllipsis = currentPage < totalPages - 2;

  // Only show the last page separately if there is more than 1 page, so page 1 is not rendered twice
  const showLastPage = totalPages > 1;

  const getValidPage = (page: number) => {
    if (page < 1) return 1;
    if (page > totalPages) return totalPages;
    return page;
  };

  // Copy the current search params and update only the page parameter
  const getPageLink = (page: number) => {
    const params = new URLSearchParams(searchParams);
    params.set(searchParam, getValidPage(page).toString());
    return { search: params.toString() };
  };

  const handlePageChange = () => {
    const behavior = matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "instant"
      : "smooth";

    if (scrollTargetId) {
      document.getElementById(scrollTargetId)?.scrollIntoView({ behavior });
    } else {
      window.scrollTo({ top: 0, behavior });
    }
  };

  // Stop the router from scrolling to the top, so we can scroll to the target instead
  const preventScrollReset = scrollTargetId !== undefined;

  const renderPageLink = (page: number) => (
    <PaginationItem key={page}>
      <PaginationLink
        to={getPageLink(page)}
        onClick={handlePageChange}
        preventScrollReset={preventScrollReset}
        isActive={page === currentPage}
        className="min-w-8 w-auto px-3"
      >
        {page}
      </PaginationLink>
    </PaginationItem>
  );

  return (
    <Pagination className="py-3 mb-10">
      <PaginationContent>
        <PaginationItem className="mr-2">
          <PaginationPrevious
            to={getPageLink(currentPage - 1)}
            onClick={handlePageChange}
            preventScrollReset={preventScrollReset}
            aria-disabled={isFirstPage}
            tabIndex={isFirstPage ? -1 : undefined} // -1 means the link is skipped when tabbing
            className={isFirstPage ? DISABLED_STYLE : undefined}
          />
        </PaginationItem>

        {renderPageLink(1)}

        {showStartEllipsis && (
          <PaginationItem>
            <PaginationEllipsis />
          </PaginationItem>
        )}

        {middlePages.map((page) => renderPageLink(page))}

        {showEndEllipsis && (
          <PaginationItem>
            <PaginationEllipsis />
          </PaginationItem>
        )}

        {showLastPage && renderPageLink(totalPages)}

        <PaginationItem className="ml-2">
          <PaginationNext
            to={getPageLink(currentPage + 1)}
            onClick={handlePageChange}
            preventScrollReset={preventScrollReset}
            aria-disabled={isLastPage}
            tabIndex={isLastPage ? -1 : undefined} // -1 means the link is skipped when tabbing
            className={isLastPage ? DISABLED_STYLE : undefined}
          />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}

export { BookPagination };
