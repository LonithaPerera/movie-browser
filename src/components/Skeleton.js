import React, { useEffect, useRef } from 'react';
import { Animated, View, StyleSheet, Dimensions } from 'react-native';
import { COLORS } from '../theme';

const { width } = Dimensions.get('window');
const CARD_W = (width - 48) / 2;
const CARD_H = CARD_W * 1.5;

function Pulse({ style }) {
  const opacity = useRef(new Animated.Value(0.35)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 0.7, duration: 750, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.35, duration: 750, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  return <Animated.View style={[style, { opacity }]} />;
}

export function SkeletonCard() {
  return (
    <Pulse style={[styles.card]} />
  );
}

export function SkeletonTrend() {
  return (
    <Pulse style={styles.trendCard} />
  );
}

export function SkeletonGrid({ count = 6 }) {
  return (
    <View style={styles.grid}>
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </View>
  );
}

export function SkeletonDetail() {
  return (
    <View style={{ backgroundColor: COLORS.bg, flex: 1 }}>
      <Pulse style={styles.detailBackdrop} />
      <View style={{ padding: 16, flexDirection: 'row', gap: 14 }}>
        <Pulse style={styles.detailPoster} />
        <View style={{ flex: 1, gap: 10, paddingTop: 4 }}>
          <Pulse style={styles.line100} />
          <Pulse style={styles.line70} />
          <Pulse style={styles.line50} />
          <Pulse style={styles.line40} />
        </View>
      </View>
      <View style={{ padding: 16, gap: 8 }}>
        <Pulse style={styles.line40} />
        <Pulse style={styles.lineBody} />
        <Pulse style={styles.lineBody} />
        <Pulse style={[styles.lineBody, { width: '60%' }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card:          { width: CARD_W, height: CARD_H, borderRadius: 12, backgroundColor: COLORS.card },
  trendCard:     { width: width * 0.72, height: 190, borderRadius: 14, backgroundColor: COLORS.card },
  grid:          { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 16, gap: 12 },
  detailBackdrop:{ width: '100%', height: 280, backgroundColor: COLORS.card },
  detailPoster:  { width: 110, height: 165, borderRadius: 10, backgroundColor: COLORS.card },
  line100:       { height: 20, borderRadius: 6, backgroundColor: COLORS.card, width: '100%' },
  line70:        { height: 16, borderRadius: 6, backgroundColor: COLORS.card, width: '70%' },
  line50:        { height: 14, borderRadius: 6, backgroundColor: COLORS.card, width: '50%' },
  line40:        { height: 14, borderRadius: 6, backgroundColor: COLORS.card, width: '40%' },
  lineBody:      { height: 13, borderRadius: 6, backgroundColor: COLORS.card, width: '100%' },
});
