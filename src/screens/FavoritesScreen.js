import React, { useState, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, Image,
  StyleSheet, Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect } from '@react-navigation/native';
import { getFavorites } from '../storage';
import { IMG_BASE } from '../api';
import { COLORS } from '../theme';

const { width } = Dimensions.get('window');
const CARD_W    = (width - 48) / 2;
const CARD_H    = CARD_W * 1.5;

export default function FavoritesScreen({ navigation }) {
  const [favorites, setFavorites] = useState([]);

  // Reload every time this tab comes into focus so removed favorites disappear instantly
  useFocusEffect(
    useCallback(() => { getFavorites().then(setFavorites); }, [])
  );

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

  return (
    <View style={s.container}>
      <View style={s.header}>
        <Text style={s.headerTitle}>❤️ Favorites</Text>
        {favorites.length > 0 && (
          <Text style={s.count}>{favorites.length} saved</Text>
        )}
      </View>

      {favorites.length === 0 ? (
        <View style={s.empty}>
          <Text style={s.emptyIcon}>🎬</Text>
          <Text style={s.emptyTitle}>No favorites yet</Text>
          <Text style={s.emptySub}>Tap ❤️ on any movie to save it here</Text>
        </View>
      ) : (
        <FlatList
          data={favorites}
          keyExtractor={i => i.id.toString()}
          renderItem={({ item }) => <Card item={item} />}
          numColumns={2}
          columnWrapperStyle={s.row}
          contentContainerStyle={s.list}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

const s = StyleSheet.create({
  container:   { flex: 1, backgroundColor: COLORS.bg },
  header:      { paddingTop: 60, paddingHorizontal: 16, paddingBottom: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  headerTitle: { fontSize: 26, fontWeight: '800', color: COLORS.text },
  count:       { fontSize: 14, color: COLORS.muted },
  empty:       { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 10, paddingBottom: 80 },
  emptyIcon:   { fontSize: 60 },
  emptyTitle:  { fontSize: 18, fontWeight: '700', color: COLORS.text },
  emptySub:    { fontSize: 13, color: COLORS.muted },
  list:        { paddingBottom: 24 },
  row:         { paddingHorizontal: 16, gap: 12, marginBottom: 12 },
  card:        { width: CARD_W, height: CARD_H, borderRadius: 12, overflow: 'hidden', backgroundColor: COLORS.card },
  poster:      { width: '100%', height: '100%' },
  grad:        { position: 'absolute', bottom: 0, left: 0, right: 0, height: 90 },
  info:        { position: 'absolute', bottom: 8, left: 8, right: 8 },
  title:       { color: '#fff', fontSize: 12, fontWeight: '600' },
  rating:      { color: COLORS.gold, fontSize: 11, marginTop: 3 },
});
