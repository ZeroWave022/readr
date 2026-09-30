import { useQuery } from "@tanstack/react-query";
import { fetchWork, toDescription } from "~/api/openLibrary";

function useBookDescription(key: string) {
  return useQuery({
    queryKey: ["bookDescription", key],
    queryFn: () => fetchWork(key),
    select: toDescription,
  });
}

export { useBookDescription };
