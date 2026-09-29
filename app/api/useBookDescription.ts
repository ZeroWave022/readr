import { useQuery } from "@tanstack/react-query";
import { fetchWork, toDescription } from "./openLibrary";

function useBookDescription(key: string) {
  return useQuery({
    queryKey: ["work", key],
    queryFn: () => fetchWork(key),
    select: toDescription,
  });
}

export { useBookDescription };
