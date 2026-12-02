import { useCallback, useEffect, useRef, useState } from 'react';


export function useFetch(asyncFn, deps = [], { immediate = true } = {}) {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(immediate);
    const [error, setError] = useState(null);

    const fnRef = useRef(asyncFn);
    fnRef.current = asyncFn;
    const abortRef = useRef(null);

    const execute = useCallback(async () => {
        abortRef.current?.abort();
        const controller = new AbortController();
        abortRef.current = controller;

        setLoading(true);
        setError(null);

        try {
            const result = await fnRef.current(controller.signal);
            if (!controller.signal.aborted) {
                setData(result);
            }
            return result;
        } catch (err) {
            if (err?.name !== 'AbortError' && !controller.signal.aborted) {
                setError(err.message || 'Ошибка загрузки данных');
            }
            return null;
        } finally {
            if (!controller.signal.aborted) {
                setLoading(false);
            }
        }
    }, []);

    useEffect(() => {
        if (!immediate) return undefined;
        execute();
        return () => {
            abortRef.current?.abort();
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [execute, immediate, ...deps]);

    return { data, loading, error, refetch: execute };
}