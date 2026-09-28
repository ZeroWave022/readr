import styles from "./Pagination.module.css";

function Pagination({
  totalPages,
  currentPage,
  onPageChange,
}: {
  totalPages: number;
  currentPage: number;
  onPageChange: (page: number) => void;
}) {
  const handlePageChange = (newPage: number) => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    onPageChange(newPage);
  };

  return (
    <section className={styles.pagination}>
      <button
        type="button"
        className={styles.paginationButton}
        onClick={() => handlePageChange(currentPage - 1)}
        disabled={currentPage === 1}
      >
        Previous
      </button>
      <span className={styles.paginationInfo}>
        {currentPage} of {totalPages}
      </span>
      <button
        type="button"
        className={styles.paginationButton}
        onClick={() => handlePageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
      >
        Next
      </button>
    </section>
  );
}

export { Pagination };
