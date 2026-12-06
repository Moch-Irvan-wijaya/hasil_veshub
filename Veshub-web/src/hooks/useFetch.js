import { useEffect, useState } from "react";
import { getRequestErrorMessage } from "../services/auth";

/** Ambil data dari API. Pakai: const { data, loading, error } = useFetch(() => getProducts(), []) */
export default function useFetch(fn, deps = []) {
  const [state, setState] = useState({ data: null, loading: true, error: "", status: null });

  useEffect(() => {
    let alive = true;
    setState({ data: null, loading: true, error: "", status: null });
    fn()
      .then((data) => alive && setState({ data, loading: false, error: "", status: 200 }))
      .catch(
        (e) =>
          alive &&
          setState({ data: null, loading: false, error: getRequestErrorMessage(e), status: e.response?.status ?? 0 })
      );
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return state;
}