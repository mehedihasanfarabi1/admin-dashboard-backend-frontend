import { useQuery, useQueryClient } from "@tanstack/react-query";

export default function useFastData({ key, apiFn, enabled = true, staleTime = 1 }) {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: Array.isArray(key) ? key : [key],
    queryFn: apiFn,
    enabled,
    staleTime, 
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
    refetchInterval: false, 
  });


  return {
    ...query,
    // extra helper → manually cache update করার জন্য
    setCacheData: (updater) =>
      queryClient.setQueryData(Array.isArray(key) ? key : [key], updater),
    invalidate: () =>
    queryClient.invalidateQueries(Array.isArray(key) ? key : [key]),
  };
}
