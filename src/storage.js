import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY         = 'moviefav_v1';
const HISTORY_KEY = 'searchhistory_v1';

export async function getFavorites() {
  try {
    const data = await AsyncStorage.getItem(KEY);
    return data ? JSON.parse(data) : [];
  } catch { return []; }
}

export async function toggleFavorite(movie) {
  try {
    const favs = await getFavorites();
    const idx  = favs.findIndex(f => f.id === movie.id);
    if (idx >= 0) favs.splice(idx, 1);
    else favs.unshift(movie);
    await AsyncStorage.setItem(KEY, JSON.stringify(favs));
    return idx < 0; // true = added, false = removed
  } catch { return false; }
}

export async function isFavorite(id) {
  try {
    const favs = await getFavorites();
    return favs.some(f => f.id === id);
  } catch { return false; }
}

// ── Search history ────────────────────────────────────────────
export async function getHistory() {
  try {
    const data = await AsyncStorage.getItem(HISTORY_KEY);
    return data ? JSON.parse(data) : [];
  } catch { return []; }
}

export async function addToHistory(query) {
  try {
    const q    = query.trim();
    if (!q) return;
    let hist   = await getHistory();
    hist       = hist.filter(h => h.toLowerCase() !== q.toLowerCase());
    hist.unshift(q);
    hist       = hist.slice(0, 5);
    await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(hist));
  } catch {}
}

export async function removeFromHistory(query) {
  try {
    let hist = await getHistory();
    hist     = hist.filter(h => h !== query);
    await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(hist));
  } catch {}
}

export async function clearHistory() {
  try { await AsyncStorage.removeItem(HISTORY_KEY); } catch {}
}
