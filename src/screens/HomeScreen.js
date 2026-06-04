import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, Image,
  StyleSheet, Dimensions, RefreshControl, ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { getPopular, getTrending, getGenres, getByGenre, getSorted, IMG_BASE } from '../api';
import { SkeletonGrid, SkeletonTrend } from '../components/Skeleton';
import { COLORS } from '../theme';

const { width } = Dimensions.get('window');
const CARD_W    = (width - 48) / 2;
const CARD_H    = CARD_W * 1.5;

export default function HomeScreen({ navigation }) {
  const [trending,     setTrending]     = useState([]);
  const [movies,       setMovies]       = useState([]);
  const [genres,       setGenres]       = useState([]);
  const [activeGenre,  setActiveGenre]  = useState(null); // null = All
  const [sortBy,       setSortBy]       = useState('popularity.desc');
  const [page,         setPage]         = useState(1);
  const [hasMore,      setHasMore]      = useState(true);
  const [loading,      setLoading]      = useState(true);
  const [loadingMore,  setLoadingMore]  = useState(false);
  const [refreshing,   setRefreshing]   = useState(false);

  // ── Initial load ──────────────────────────────────────────
  async function loadInitial() {
    try {
      const [t, g, p] = await Promise.all([getTrending(), getGenres(), getPopular(1)]);
      setTrending(t.results?.slice(0, 10) ?? []);
      setGenres(g.genres ?? []);
      setMovies(p.results?.filter(m => m.poster_path) ?? []);
      setHasMore(p.page < p.total_pages);
      setPage(1);
      setActiveGenre(null);
      setSortBy('popularity.desc');
    } catch (e) { console.warn(e); }
    finally { setLoading(false); setRefreshing(false); }
  }

  useEffect(() => { loadInitial(); }, []);

  // ── Fetch movies helper ───────────────────────────────────
  async function fetchMovies(genreId, sort, pg) {
    if (genreId)              return getByGenre(genreId, pg, sort);
    if (sort !== 'popularity.desc') return getSorted(sort, pg);
    return getPopular(pg);
  }

  // ── Genre change ──────────────────────────────────────────
  async function selectGenre(genreId) {
    if (genreId === activeGenre) return;
    setActiveGenre(genreId);
    setLoading(true);
    try {
      const data = await fetchMovies(genreId, sortBy, 1);
      setMovies(data.results?.filter(m => m.poster_path) ?? []);
      setHasMore(data.page < data.total_pages);
      setPage(1);
    } catch (e) { console.warn(e); }
    finally { setLoading(false); }
  }

  // ── Sort change ───────────────────────────────────────────
  async function selectSort(sort) {
    if (sort === sortBy) return;
    setSortBy(sort);
    setLoading(true);
    try {
      const data = await fetchMovies(activeGenre, sort, 1);
      setMovies(data.results?.filter(m => m.poster_path) ?? []);
      setHasMore(data.page < data.total_pages);
      setPage(1);
    } catch (e) { console.warn(e); }
    finally { setLoading(false); }
  }

  // ── Infinite scroll ───────────────────────────────────────
  const loadMore = useCallback(async () => {
    if (loadingMore || !hasMore) return;
    setLoadingMore(true);
    try {
      const nextPage = page + 1;
      const data = await fetchMovies(activeGenre, sortBy, nextPage);
      const newMovies = data.results?.filter(m => m.poster_path) ?? [];
      setMovies(prev => [...prev, ...newMovies]);
      setHasMore(data.page < data.total_pages);
      setPage(nextPage);
    } catch (e) { console.warn(e); }
    finally { setLoadingMore(false); }
  }, [loadingMore, hasMore, page, activeGenre, sortBy]);

  const onRefresh = () => { setRefreshing(true); loadInitial(); };
  const goDetail  = (id) => navigation.navigate('Detail', { id });

  // ── Cards ──────────────────────────────────────────────────
  const TrendCard = ({ item }) => (
    <TouchableOpacity style={s.trendCard} onPress={() => goDetail(item.id)} activeOpacity={0.8}>
      <Image source={{ uri: `${IMG_BASE}/w500${item.backdrop_path}` }} style={s.trendImg} />
      <LinearGradient colors={['transparent', 'rgba(13,13,26,0.95)']} style={s.trendGrad} />
      <View style={s.trendInfo}>
        <Text style={s.trendTitle} numberOfLines={1}>{item.title}</Text>
        <Text style={s.trendMeta}>⭐ {item.vote_average?.toFixed(1)}  ·  {item.release_date?.slice(0, 4)}</Text>
      </View>
    </TouchableOpacity>
  );

  const PopCard = ({ item }) => (
    <TouchableOpacity style={s.card} onPress={() => goDetail(item.id)} activeOpacity={0.8}>
      <Image source={{ uri: `${IMG_BASE}/w500${item.poster_path}` }} style={s.poster} />
      <LinearGradient colors={['transparent', 'rgba(13,13,26,0.92)']} style={s.cardGrad} />
      <View style={s.cardInfo}>
        <Text style={s.cardTitle} numberOfLines={2}>{item.title}</Text>
        <Text style={s.cardRating}>⭐ {item.vote_average?.toFixed(1)}</Text>
      </View>
    </TouchableOpacity>
  );

  // ── Header (trending + genre chips) ───────────────────────
  const Header = () => (
    <View>
      <View style={s.header}>
        <Text style={s.appTitle}>🎬 Movie Browser</Text>
        <Text style={s.appSub}>Discover films you'll love</Text>
      </View>

      {/* Trending */}
      <Text style={s.sectionLabel}>Trending This Week</Text>
      {loading && trending.length === 0 ? (
        <FlatList
          data={[1,2,3]}
          keyExtractor={i => i.toString()}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 16, gap: 12 }}
          renderItem={() => <SkeletonTrend />}
        />
      ) : (
        <FlatList
          data={trending}
          keyExtractor={i => i.id.toString()}
          renderItem={({ item }) => <TrendCard item={item} />}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 16, gap: 12 }}
        />
      )}

      {/* Genre chips */}
      <Text style={s.sectionLabel}>Browse by Genre</Text>
      <FlatList
        data={[{ id: null, name: 'All' }, ...genres]}
        keyExtractor={i => (i.id ?? 'all').toString()}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}
        renderItem={({ item }) => {
          const active = item.id === activeGenre;
          return (
            <TouchableOpacity
              style={[s.chip, active && s.chipActive]}
              onPress={() => selectGenre(item.id)}
              activeOpacity={0.7}
            >
              <Text style={[s.chipText, active && s.chipTextActive]}>{item.name}</Text>
            </TouchableOpacity>
          );
        }}
      />

      {/* Sort options */}
      <View style={s.sortRow}>
        {[
          { label: '🔥 Popular',      value: 'popularity.desc'    },
          { label: '⭐ Top Rated',    value: 'vote_average.desc'  },
          { label: '🆕 New Releases', value: 'release_date.desc'  },
        ].map(opt => {
          const active = sortBy === opt.value;
          return (
            <TouchableOpacity
              key={opt.value}
              style={[s.sortChip, active && s.sortChipActive]}
              onPress={() => selectSort(opt.value)}
              activeOpacity={0.7}
            >
              <Text style={[s.sortText, active && s.sortTextActive]}>{opt.label}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <Text style={s.sectionLabel}>
        {activeGenre ? genres.find(g => g.id === activeGenre)?.name : 'Movies'}
      </Text>
    </View>
  );

  return (
    <FlatList
      data={loading ? [] : movies}
      keyExtractor={i => i.id.toString()}
      renderItem={({ item }) => <PopCard item={item} />}
      numColumns={2}
      columnWrapperStyle={s.row}
      contentContainerStyle={s.list}
      showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.accent} />}
      ListHeaderComponent={<Header />}
      ListEmptyComponent={loading ? <SkeletonGrid count={6} /> : null}
      ListFooterComponent={loadingMore ? <ActivityIndicator style={{ marginVertical: 16 }} color={COLORS.accent} /> : null}
      onEndReached={loadMore}
      onEndReachedThreshold={0.4}
    />
  );
}

const s = StyleSheet.create({
  list:       { backgroundColor: COLORS.bg, paddingBottom: 24 },
  header:     { paddingTop: 60, paddingHorizontal: 16, paddingBottom: 12 },
  appTitle:   { fontSize: 26, fontWeight: '800', color: COLORS.text },
  appSub:     { fontSize: 13, color: COLORS.muted, marginTop: 2 },
  sectionLabel:{ fontSize: 16, fontWeight: '700', color: COLORS.text, marginHorizontal: 16, marginTop: 20, marginBottom: 12 },

  trendCard:  { width: width * 0.72, height: 190, borderRadius: 14, overflow: 'hidden', backgroundColor: COLORS.card },
  trendImg:   { width: '100%', height: '100%' },
  trendGrad:  { position: 'absolute', bottom: 0, left: 0, right: 0, height: 90 },
  trendInfo:  { position: 'absolute', bottom: 12, left: 12, right: 12 },
  trendTitle: { color: '#fff', fontWeight: '700', fontSize: 15 },
  trendMeta:  { color: COLORS.gold, fontSize: 12, marginTop: 3 },

  chip:         { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20, backgroundColor: COLORS.card, borderWidth: 1, borderColor: COLORS.border },
  chipActive:   { backgroundColor: 'rgba(162,155,254,0.15)', borderColor: COLORS.accent },
  chipText:      { color: COLORS.muted, fontSize: 13, fontWeight: '600' },
  chipTextActive:{ color: COLORS.accent },

  sortRow:       { flexDirection: 'row', paddingHorizontal: 16, gap: 8, marginTop: 18, marginBottom: 4 },
  sortChip:      { flex: 1, paddingVertical: 8, borderRadius: 10, backgroundColor: COLORS.card, borderWidth: 1, borderColor: COLORS.border, alignItems: 'center' },
  sortChipActive:{ backgroundColor: 'rgba(162,155,254,0.15)', borderColor: COLORS.accent },
  sortText:      { color: COLORS.muted, fontSize: 12, fontWeight: '600' },
  sortTextActive:{ color: COLORS.accent },

  row:        { paddingHorizontal: 16, gap: 12, marginBottom: 12 },
  card:       { width: CARD_W, height: CARD_H, borderRadius: 12, overflow: 'hidden', backgroundColor: COLORS.card },
  poster:     { width: '100%', height: '100%' },
  cardGrad:   { position: 'absolute', bottom: 0, left: 0, right: 0, height: 90 },
  cardInfo:   { position: 'absolute', bottom: 8, left: 8, right: 8 },
  cardTitle:  { color: '#fff', fontSize: 12, fontWeight: '600' },
  cardRating: { color: COLORS.gold, fontSize: 11, marginTop: 3 },
});
