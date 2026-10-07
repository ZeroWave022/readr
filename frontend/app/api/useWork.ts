import { useQuery } from "@tanstack/react-query";
import { fetchWork } from "~/api/openLibrary";

function useWork(key: string) {
  return useQuery({
    queryKey: ["work", key],
    queryFn: () => fetchWork(key),
  });
}

export { useWork };
