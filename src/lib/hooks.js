"use client";

import { useCallback, useEffect, useRef, useState } from "react";

// A tiny data-loading hook used by the dashboard pages.
//
// Usage:
//   const { data, loading, error, reload } = useApiData(
//     () => apiFetch("/api/appointments/my" + query),
//     [query],
//   );
//
// It keeps the last successful `data` while a new request is running, so
// filtering and paging feel smooth instead of flashing a full-page spinner.
export function useApiData(loader, deps = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const requestId = useRef(0);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const run = useCallback(loader, deps);

  const load = useCallback(
    async ({ silent = false } = {}) => {
      requestId.current += 1;
      const currentId = requestId.current;

      if (!silent) {
        setLoading(true);
        setError("");
      }

      try {
        const result = await run();
        if (currentId !== requestId.current) return;
        setData(result);
        setError("");
      } catch (err) {
        if (currentId !== requestId.current) return;
        setError(err?.message || "Something went wrong. Please try again.");
      } finally {
        if (currentId === requestId.current) setLoading(false);
      }
    },
    [run],
  );

  useEffect(() => {
    load();
  }, [load]);

  return { data, loading, error, reload: load, setData };
}
