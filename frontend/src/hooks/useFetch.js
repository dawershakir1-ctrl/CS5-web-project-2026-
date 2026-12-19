import { useCallback, useEffect, useState } from 'react';

// Small data-loading hook: { data, loading, error, reload, setData }
export default function useFetch(fn, deps = []) {
  const [state, setState] = useState({ data: null, loading: true, error: '' });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const run = useCallback(fn, deps);

  const load = useCallback(() => {
    let cancelled = false;
    setState((s) => ({ ...s, loading: true, error: '' }));
    run().then((data) => { if (!cancelled) setState({ data, loading: false, error: '' }); })
      .catch((e) => { if (!cancelled) setState({ data: null, loading: false, error: e.message }); });
    return () => { cancelled = true; };
  }, [run]);

  useEffect(() => load(), [load]);
  return { ...state, reload: load, setData: (data) => setState((s) => ({ ...s, data })) };
}
