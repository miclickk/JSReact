export function delay(ms, signal) {
    return new Promise((resolve, reject) => {
        if (signal?.aborted) {
            return reject(new DOMException('Запрос отменён', 'AbortError'));
        }
        const onAbort = () => {
            clearTimeout(timer);
            reject(new DOMException('Запрос отменён', 'AbortError'));
        };
        const timer = setTimeout(() => {
            signal?.removeEventListener('abort', onAbort);
            resolve();
        }, ms);
        signal?.addEventListener('abort', onAbort, { once: true });
    });
}

export function readStorage(key, fallback) {
    try {
        const raw = localStorage.getItem(key);
        if (!raw) return fallback;
        const parsed = JSON.parse(raw);
        return parsed ?? fallback;
    } catch {
        return fallback;
    }
}

export function writeStorage(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch {
    }
}

export async function getProfileUserApi(signal) {
    const res = await fetch('https://jsonplaceholder.typicode.com/users/1', { signal });
    if (!res.ok) throw new Error('Ошибка загрузки данных профиля');
    return res.json();
}