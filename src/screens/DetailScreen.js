import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, Image,
  StyleSheet, Dimensions, FlatList, Linking, Alert, Share,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { getMovie, getCredits, getSimilar, getVideos, IMG_BASE } from '../api';
import { toggleFavorite, isFavorite } from '../storage';
import { SkeletonDetail } from '../components/Skeleton';
import { COLORS } from '../theme';

const { width } = Dimensions.get('window');

export default function DetailScreen({ route, navigation }) {
  const { id } = route.params;
  const [movie,   setMovie]   = useState(null);
  const [cast,    setCast]    = useState([]);
  const [similar, setSimilar] = useState([]);
  const [trailer, setTrailer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [fav,     setFav]     = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const [m, c, sim, vids] = await Promise.all([
          getMovie(id), getCredits(id), getSimilar(id), getVideos(id),
        ]);
        setMovie(m);
        setCast(c.cast?.slice(0, 15) ?? []);
        setSimilar(sim.results?.filter(r => r.poster_path).slice(0, 12) ?? []);

        // Pick the best trailer: official YouTube trailer first
        const trailerVid = vids.results?.find(
          v => v.type === 'Trailer' && v.site === 'YouTube'
        ) ?? vids.results?.find(v => v.site === 'YouTube');
        setTrailer(trailerVid ?? null);

        setFav(await isFavorite(id));
      } catch (e) { console.warn(e); }
      finally { setLoading(false); }
    }
    load();
  }, [id]);

  async function handleFav() {
    const added = await toggleFavorite(movie);
    setFav(added);
  }

  async function handleShare() {
    try {
      await Share.share({
        title: movie.title,
        message: `🎬 ${movie.title} (${movie.release_date?.slice(0,4)})\n⭐ ${movie.vote_average?.toFixed(1)}/10\n\n${movie.overview?.slice(0,150)}...\n\nhttps://www.themoviedb.org/movie/${movie.id}`,
      });
    } catch {}
  }

  async function openTrailer() {
    if (!trailer) return;
    const url = `https://www.youtube.com/watch?v=${trailer.key}`;
    const canOpen = await Linking.canOpenURL(url);
    if (canOpen) Linking.openURL(url);
    else Alert.alert('Cannot open YouTube', 'Make sure YouTube is installed.');
  }

  if (loading) return <SkeletonDetail />;

  if (!movie) {
    return (
      <View style={s.center}>
        <Text style={{ color: COLORS.muted }}>Failed to load movie.</Text>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={{ color: COLORS.accent, marginTop: 12 }}>Go back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const year    = movie.release_date?.slice(0, 4) ?? '';
  const runtime = movie.runtime ? `${Math.floor(movie.runtime / 60)}h ${movie.runtime % 60}m` : '';
  const rating  = movie.vote_average?.toFixed(1) ?? '—';
  const votes   = movie.vote_count > 999 ? `${(movie.vote_count / 1000).toFixed(1)}K` : movie.vote_count;

  return (
    <ScrollView style={s.container} showsVerticalScrollIndicator={false}>

      {/* ── Backdrop ── */}
      <View style={s.backdropWrap}>
        <Image
          source={{ uri: `${IMG_BASE}/w780${movie.backdrop_path ?? movie.poster_path}` }}
          style={s.backdrop}
        />
        <LinearGradient
          colors={['rgba(13,13,26,0.1)', 'rgba(13,13,26,1)']}
          style={s.backdropGrad}
        />
        <TouchableOpacity style={s.backBtn} onPress={() => navigation.goBack()}>
          <Text style={s.backText}>‹ Back</Text>
        </TouchableOpacity>
        <View style={s.topBtns}>
          <TouchableOpacity style={s.iconBtn} onPress={handleShare}>
            <Text style={s.iconBtnText}>↗</Text>
          </TouchableOpacity>
          <TouchableOpacity style={s.iconBtn} onPress={handleFav}>
            <Text style={s.favIcon}>{fav ? '❤️' : '🤍'}</Text>
          </TouchableOpacity>
        </View>

        {/* Trailer play button overlay */}
        {trailer && (
          <TouchableOpacity style={s.playBtn} onPress={openTrailer} activeOpacity={0.85}>
            <View style={s.playCircle}>
              <Text style={s.playIcon}>▶</Text>
            </View>
          </TouchableOpacity>
        )}
      </View>

      {/* ── Content ── */}
      <View style={s.content}>

        {/* Poster + meta */}
        <View style={s.topRow}>
          <Image source={{ uri: `${IMG_BASE}/w342${movie.poster_path}` }} style={s.poster} />
          <View style={s.meta}>
            <Text style={s.title}>{movie.title}</Text>
            {movie.tagline ? <Text style={s.tagline}>"{movie.tagline}"</Text> : null}
            <Text style={s.metaLine}>{year}{runtime ? `  ·  ${runtime}` : ''}</Text>
            <View style={s.ratingRow}>
              <Text style={s.starIcon}>⭐</Text>
              <Text style={s.ratingVal}>{rating}</Text>
              <Text style={s.votes}>({votes} votes)</Text>
            </View>
            <View style={s.genreRow}>
              {movie.genres?.slice(0, 3).map(g => (
                <View key={g.id} style={s.genreTag}>
                  <Text style={s.genreText}>{g.name}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        {/* Watch Trailer button */}
        {trailer && (
          <TouchableOpacity style={s.trailerBtn} onPress={openTrailer} activeOpacity={0.8}>
            <Text style={s.trailerIcon}>▶</Text>
            <Text style={s.trailerText}>Watch Trailer on YouTube</Text>
          </TouchableOpacity>
        )}

        {/* Overview */}
        {movie.overview ? (
          <>
            <Text style={s.sectionTitle}>Overview</Text>
            <Text style={s.overview}>{movie.overview}</Text>
          </>
        ) : null}

        {/* Budget / Revenue */}
        {movie.budget > 0 && (
          <View style={s.statsRow}>
            <View style={s.statBox}>
              <Text style={s.statLabel}>Budget</Text>
              <Text style={s.statVal}>${(movie.budget / 1e6).toFixed(0)}M</Text>
            </View>
            {movie.revenue > 0 && (
              <View style={s.statBox}>
                <Text style={s.statLabel}>Box Office</Text>
                <Text style={s.statVal}>${(movie.revenue / 1e6).toFixed(0)}M</Text>
              </View>
            )}
            <View style={s.statBox}>
              <Text style={s.statLabel}>Status</Text>
              <Text style={s.statVal}>{movie.status}</Text>
            </View>
          </View>
        )}

        {/* Cast */}
        {cast.length > 0 && (
          <>
            <Text style={s.sectionTitle}>Cast</Text>
            <FlatList
              data={cast}
              keyExtractor={i => i.id.toString()}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 12 }}
              renderItem={({ item }) => (
                <View style={s.castCard}>
                  {item.profile_path ? (
                    <Image source={{ uri: `${IMG_BASE}/w185${item.profile_path}` }} style={s.castImg} />
                  ) : (
                    <View style={[s.castImg, s.castPlaceholder]}>
                      <Text style={{ fontSize: 28 }}>👤</Text>
                    </View>
                  )}
                  <Text style={s.castName} numberOfLines={2}>{item.name}</Text>
                  <Text style={s.castChar} numberOfLines={1}>{item.character}</Text>
                </View>
              )}
            />
          </>
        )}

        {/* Similar */}
        {similar.length > 0 && (
          <>
            <Text style={s.sectionTitle}>You Might Also Like</Text>
            <FlatList
              data={similar}
              keyExtractor={i => i.id.toString()}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 12 }}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={s.simCard}
                  onPress={() => navigation.push('Detail', { id: item.id })}
                  activeOpacity={0.8}
                >
                  <Image source={{ uri: `${IMG_BASE}/w342${item.poster_path}` }} style={s.simImg} />
                  <Text style={s.simTitle} numberOfLines={2}>{item.title}</Text>
                  <Text style={s.simRating}>⭐ {item.vote_average?.toFixed(1)}</Text>
                </TouchableOpacity>
              )}
            />
          </>
        )}

        <View style={{ height: 50 }} />
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  container:    { flex: 1, backgroundColor: COLORS.bg },
  center:       { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.bg },

  backdropWrap: { height: 280, position: 'relative' },
  backdrop:     { width: '100%', height: '100%' },
  backdropGrad: { position: 'absolute', inset: 0 },
  backBtn:      { position: 'absolute', top: 52, left: 14, backgroundColor: 'rgba(13,13,26,0.65)', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6 },
  backText:     { color: '#fff', fontSize: 14, fontWeight: '700' },
  topBtns:      { position: 'absolute', top: 50, right: 14, flexDirection: 'row', gap: 8 },
  iconBtn:      { backgroundColor: 'rgba(13,13,26,0.65)', borderRadius: 20, width: 36, height: 36, justifyContent: 'center', alignItems: 'center' },
  iconBtnText:  { color: '#fff', fontSize: 16, fontWeight: '800' },
  favIcon:      { fontSize: 20 },

  playBtn:      { position: 'absolute', bottom: 20, right: 20 },
  playCircle:   { width: 52, height: 52, borderRadius: 26, backgroundColor: 'rgba(162,155,254,0.9)', justifyContent: 'center', alignItems: 'center' },
  playIcon:     { color: '#fff', fontSize: 20, marginLeft: 4 },

  content:      { padding: 16 },
  topRow:       { flexDirection: 'row', gap: 14, marginBottom: 16 },
  poster:       { width: 110, height: 165, borderRadius: 10, backgroundColor: COLORS.card },
  meta:         { flex: 1, paddingTop: 2 },
  title:        { fontSize: 18, fontWeight: '800', color: COLORS.text, marginBottom: 4, lineHeight: 24 },
  tagline:      { fontSize: 12, color: COLORS.muted, fontStyle: 'italic', marginBottom: 8 },
  metaLine:     { fontSize: 13, color: '#888', marginBottom: 8 },
  ratingRow:    { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 10 },
  starIcon:     { fontSize: 14 },
  ratingVal:    { fontSize: 20, fontWeight: '800', color: COLORS.gold },
  votes:        { fontSize: 11, color: COLORS.muted },
  genreRow:     { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  genreTag:     { backgroundColor: 'rgba(162,155,254,0.12)', borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4, borderWidth: 1, borderColor: 'rgba(162,155,254,0.25)' },
  genreText:    { color: COLORS.accent, fontSize: 11, fontWeight: '600' },

  trailerBtn:   { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: 'rgba(255,0,0,0.12)', borderRadius: 12, padding: 14, borderWidth: 1, borderColor: 'rgba(255,0,0,0.25)', marginBottom: 4 },
  trailerIcon:  { color: '#ff4444', fontSize: 16 },
  trailerText:  { color: '#ff6666', fontWeight: '700', fontSize: 14 },

  sectionTitle: { fontSize: 16, fontWeight: '700', color: COLORS.text, marginTop: 20, marginBottom: 12 },
  overview:     { fontSize: 14, color: '#aaa', lineHeight: 22 },

  statsRow:     { flexDirection: 'row', gap: 10, marginTop: 16 },
  statBox:      { flex: 1, backgroundColor: COLORS.card, borderRadius: 10, padding: 12, borderWidth: 1, borderColor: COLORS.border },
  statLabel:    { fontSize: 11, color: COLORS.muted, marginBottom: 4, textTransform: 'uppercase', letterSpacing: 0.5 },
  statVal:      { fontSize: 13, fontWeight: '700', color: COLORS.text },

  castCard:        { width: 82, alignItems: 'center' },
  castImg:         { width: 74, height: 74, borderRadius: 37, backgroundColor: COLORS.card, marginBottom: 6 },
  castPlaceholder: { justifyContent: 'center', alignItems: 'center' },
  castName:        { fontSize: 11, color: COLORS.text, textAlign: 'center', fontWeight: '600' },
  castChar:        { fontSize: 10, color: COLORS.muted, textAlign: 'center', marginTop: 2 },

  simCard:      { width: 100 },
  simImg:       { width: 100, height: 150, borderRadius: 8, backgroundColor: COLORS.card, marginBottom: 6 },
  simTitle:     { fontSize: 11, color: '#aaa', textAlign: 'center' },
  simRating:    { fontSize: 11, color: COLORS.gold, textAlign: 'center', marginTop: 2 },
});
