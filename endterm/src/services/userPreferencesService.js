import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { readStorage, writeStorage } from './apiUtils';

const getStorageKey = (uid) =>
    uid ? `partgrid_favorites_user_${uid}` : 'partgrid_favorites_guest';

/**
 * Загружает избранное: для гостя — локально, для юзера — из Firestore с офлайн-кэшем.
 */
export async function loadFavoritesForUser(uid) {
    const localKey = getStorageKey(uid);
    const localCached = readStorage(localKey, []);

    if (!uid) {
        return Array.isArray(localCached) ? localCached : [];
    }

    try {
        const snap = await getDoc(doc(db, 'users', uid));
        if (snap.exists() && Array.isArray(snap.data().favoriteIds)) {
            const cloudIds = snap.data().favoriteIds.map(Number);
            writeStorage(localKey, cloudIds);
            return cloudIds;
        }
        return Array.isArray(localCached) ? localCached : [];
    } catch {
        // Офлайн или Firestore ещё не включён — отдаём кэш именно этого uid
        return Array.isArray(localCached) ? localCached : [];
    }
}


export async function saveFavoritesForUser(uid, favoriteIds) {
    const cleanIds = Array.isArray(favoriteIds) ? favoriteIds.map(Number) : [];
    writeStorage(getStorageKey(uid), cleanIds);

    if (!uid) return;

    try {
        await setDoc(
            doc(db, 'users', uid),
            {
                favoriteIds: cleanIds,
                updatedAt: new Date().toISOString(),
            },
            { merge: true }
        );
    } catch {
        // В офлайне сохранено локально, синхронизируется при следующем действии в сети
    }
}