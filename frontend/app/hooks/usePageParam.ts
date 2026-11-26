import { useSearchParams } from "react-router";

import { MAX_PAGE } from "~/lib/constants";

/**
 * Reads a page number from the URL. An invalid page, like "0", "abc" or a page
 * so large the offset no longer fits in a GraphQL Int, counts as page 1 and sets
 * isInvalid. The page can then redirect to firstPageSearch instead
 */
function usePageParam(param = "page") {
  const [searchParams] = useSearchParams();
  const page = Number(searchParams.get(param) ?? "1");
  const isInvalid = !Number.isInteger(page) || page < 1 || page > MAX_PAGE;

  const firstPageParams = new URLSearchParams(searchParams);
  firstPageParams.delete(param);

  return {
    page: isInvalid ? 1 : page,
    isInvalid,
    firstPageSearch: firstPageParams.toString(),
  };
}

export { usePageParam };
