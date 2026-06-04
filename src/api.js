// ─────────────────────────────────────────────────────────────
// Get your FREE API key at https://www.themoviedb.org/settings/api
// Sign up → Settings → API → Request an API Key → Developer
const API_KEY = '4b00dd4cf604d55964f9252eaa6de3f8';
// ─────────────────────────────────────────────────────────────

const BASE    = 'https://api.themoviedb.org/3';
export const IMG_BASE = 'https://image.tmdb.org/t/p';

async function get(endpoint) {
  const sep = endpoint.includes('?') ? '&' : '?';
  const res = await fetch(`${BASE}${endpoint}${sep}api_key=${API_KEY}`);
  if (!res.ok) throw new Error(`TMDB error: ${res.status}`);
  return res.json();
}

export const getPopular      = (page = 1)        => get(`/movie/popular?page=${page}`);
export const getTrending     = ()                => get('/trending/movie/week');
export const getTopRated     = (page = 1)        => get(`/movie/top_rated?page=${page}`);
export const searchMovies    = (q, page = 1)     => get(`/search/movie?query=${encodeURIComponent(q)}&page=${page}`);
export const getMovie        = (id)              => get(`/movie/${id}`);
export const getCredits      = (id)              => get(`/movie/${id}/credits`);
export const getSimilar      = (id)              => get(`/movie/${id}/similar`);
export const getVideos       = (id)              => get(`/movie/${id}/videos`);
export const getGenres       = ()                => get('/genre/movie/list');
export const getByGenre      = (genreId, page=1, sort='popularity.desc') => get(`/discover/movie?with_genres=${genreId}&sort_by=${sort}&vote_count.gte=50&page=${page}`);
export const getSorted       = (sort, page=1)    => get(`/discover/movie?sort_by=${sort}&vote_count.gte=50&page=${page}`);
