import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, TextInput, FlatList, TouchableOpacity,
  Image, StyleSheet, Dimensions, ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect } from '@react-navigation/native';
import { searchMovies, IMG_BASE } from '../api';
import { getHistory, addToHistory, removeFromHistory, clearHistory } from '../storage';
import { COLORS } from '../theme';

const { width } = Dimensions.get('window');
const CARD_W    = (width - 48) / 2;
const CARD_H    = CARD_W * 1.5;

export default function SearchScreen({ navigation }) {
  const [query,    setQuery]    = useState('');
  const [results,  setResults]  = useState([]);
  const [history,  setHistory]  = useState([]);
  const [loading,  setLoading]  = useState(false);
  const [searched, setSearched] = useState(false);
  const debounce = useRef(null);

  // Reload history every time the tab is focused
  useFocusEffect(
    React.useCallback(() => { loadHistory(); }, [])
  );

  async function loadHistory() {
    setHistory(await getHistory());
  }

  async function doSearch(text) {
    if (!text.trim()) return;
    setLoading(true);
    try {
      const data = await searchMovies(text.trim());
      setResults(data.results?.filter(m => m.poster_path) ?? []);
      setSearched(true);
      await addToHistory(text.trim());
      await loadHistory();
    } catch { setResults([]); }
    finally { setLoading(false); }
  }

  function handleChange(text) {
    setQuery(text);
    clearTimeout(debounce.current);
    if (!text.trim()) { setResults([]); setSearched(false); return; }
    debounce.current = setTimeout(() => doSearch(text), 450);
  }

  function handleHistoryTap(term) {
    setQuery(term);
    doSearch(term);
  }

  async function handleRemoveHistory(term) {
    await removeFromHistory(term);
    await loadHistory();
  }

  async function handleClearAll() {
    await clearHistory();
    setHistory([]);
  }

  function handleClear() {
    setQuery('');
    setResults([]);
    setSearched(false);
  }

  const goDetail = (id) => navigation.navigate('Detail', { id });

  const Card = ({ item }) => (
    <TouchableOpacity style={s.card} onPress={() => goDetail(item.id)} activeOpacity={0.8}>
      <Image source={{ uri: `${IMG_BASE}/w500${item.poster_path}` }} style={s.poster} />
      <LinearGradient colors={['transparent', 'rgba(13,13,26,0.92)']} style={s.grad} />
      <View style={s.info}>
        <Text style={s.title} numberOfLines={2}>{item.title}</Text>
        <Text style={s.rating}>⭐ {item.vote_average?.toFixed(1)}</Text>
      </View>
    </TouchableOpacity>
  );

  const showHistory = !searched && !loading && history.length > 0 && !query;

  return (
    <View style={s.container}>
      <View style={s.header}>
        <Text style={s.headerTitle}>Search</Text>
        <View style={s.inputRow}>
          <Text style={s.icon}>🔍</Text>
          <TextInput
            style={s.input}
            placeholder="Search movies, actors..."
            placeholderTextColor={COLORS.muted}
            value={query}
            onChangeText={handleChange}
            onSubmitEditing={() => doSearch(query)}
            autoCorrect={false}
            returnKeyType="search"
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={handleClear}>
              <Text style={s.clear}>✕</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* ── Search history ── */}
      {showHistory && (
        <View style={s.historySection}>
          <View style={s.historyHeader}>
            <Text style={s.historyLabel}>Recent Searches</Text>
            <TouchableOpacity onPress={handleClearAll}>
              <Text style={s.clearAllText}>Clear all</Text>
            </TouchableOpacity>
          </View>
          {history.map(term => (
            <View key={term} style={s.historyRow}>
              <TouchableOpacity style={s.historyTermWrap} onPress={() => handleHistoryTap(term)}>
                <Text style={s.historyClock}>🕐</Text>
                <Text style={s.historyTerm}>{term}</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => handleRemoveHistory(term)}>
                <Text style={s.historyRemove}>✕</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>
      )}

      {loading && <ActivityIndicator style={{ marginTop: 50 }} size="large" color={COLORS.accent} />}

      {!loading && searched && results.length === 0 && (
        <View style={s.empty}>
          <Text style={s.emptyIcon}>🎭</Text>
          <Text style={s.emptyTitle}>No results for "{query}"</Text>
          <Text style={s.emptySub}>Try a different title or keyword</Text>
        </View>
      )}

      {!loading && !searched && !showHistory && (
        <View style={s.empty}>
          <Text style={s.emptyIcon}>🍿</Text>
          <Text style={s.emptyTitle}>Search for any movie</Text>
          <Text style={s.emptySub}>Type a title, actor, or keyword</Text>
        </View>
      )}

      {!loading && results.length > 0 && (
        <FlatList
          data={results}
          keyExtractor={i => i.id.toString()}
          renderItem={({ item }) => <Card item={item} />}
          numColumns={2}
          columnWrapperStyle={s.row}
          contentContainerStyle={s.list}
          showsVerticalScrollIndicator={false}
          keyboardDismissMode="on-drag"
        />
      )}
    </View>
  );
}

const s = StyleSheet.create({
  container:      { flex: 1, backgroundColor: COLORS.bg },
  header:         { paddingTop: 60, paddingHorizontal: 16, paddingBottom: 12 },
  headerTitle:    { fontSize: 26, fontWeight: '800', color: COLORS.text, marginBottom: 14 },
  inputRow:       { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.card, borderRadius: 12, borderWidth: 1, borderColor: COLORS.border, paddingHorizontal: 14, height: 48 },
  icon:           { fontSize: 16, marginRight: 8 },
  input:          { flex: 1, color: COLORS.text, fontSize: 15 },
  clear:          { color: COLORS.muted, fontSize: 16, paddingLeft: 8 },

  historySection: { paddingHorizontal: 16, paddingTop: 8 },
  historyHeader:  { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  historyLabel:   { fontSize: 13, color: COLORS.muted, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5 },
  clearAllText:   { fontSize: 12, color: COLORS.accent },
  historyRow:     { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  historyTermWrap:{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  historyClock:   { fontSize: 14 },
  historyTerm:    { fontSize: 15, color: COLORS.text },
  historyRemove:  { color: COLORS.muted, fontSize: 14, paddingLeft: 12 },

  empty:          { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 8, paddingBottom: 80 },
  emptyIcon:      { fontSize: 52 },
  emptyTitle:     { fontSize: 16, fontWeight: '700', color: COLORS.text },
  emptySub:       { fontSize: 13, color: COLORS.muted },
  list:           { paddingBottom: 20 },
  row:            { paddingHorizontal: 16, gap: 12, marginBottom: 12 },
  card:           { width: CARD_W, height: CARD_H, borderRadius: 12, overflow: 'hidden', backgroundColor: COLORS.card },
  poster:         { width: '100%', height: '100%' },
  grad:           { position: 'absolute', bottom: 0, left: 0, right: 0, height: 90 },
  info:           { position: 'absolute', bottom: 8, left: 8, right: 8 },
  title:          { color: '#fff', fontSize: 12, fontWeight: '600' },
  rating:         { color: COLORS.gold, fontSize: 11, marginTop: 3 },
});
