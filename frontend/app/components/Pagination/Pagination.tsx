import { useSearchParams } from "react-router";

function Pagination({ totalPages }: { totalPages: number }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const currentPage = parseInt(searchParams.get("page") ?? "1");

  const handlePageChange = (newPage: number) => {
    window.scrollTo({ top: 0, behavior: "smooth" });

    setSearchParams((prev) => {
      prev.set("page", newPage.toString());
      return prev;
    });
  };

  return (
    <section className="flex items-center justify-center gap-4 py-3 mb-10">
      <button
        type="button"
        className="flex items-center justify-center w-24 cursor-pointer rounded-base border border-border bg-surface px-5 py-2 text-theme transition duration-150 ease-in-out hover:border-control-hover-border hover:bg-control-hover disabled:cursor-not-allowed disabled:border-border disabled:bg-muted-background disabled:text-muted"
        onClick={() => handlePageChange(currentPage - 1)}
        disabled={currentPage === 1}
      >
        Previous
      </button>
      <span className="w-20 text-center font-medium">
        {currentPage} of {totalPages}
      </span>
      <button
        type="button"
        className="flex items-center justify-center w-24 cursor-pointer rounded-base border border-border bg-surface px-5 py-2 text-theme transition duration-150 ease-in-out hover:border-control-hover-border hover:bg-control-hover disabled:cursor-not-allowed disabled:border-border disabled:bg-muted-background disabled:text-muted"
        onClick={() => handlePageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
      >
        Next
      </button>
    </section>
  );
}

export { Pagination };
