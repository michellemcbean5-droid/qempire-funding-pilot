import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Easing,
  useColorScheme,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

interface SkeletonProps {
  width?: number | string;
  height?: number;
  borderRadius?: number;
  style?: any;
  shimmer?: boolean;
}

export const SkeletonItem: React.FC<SkeletonProps> = ({
  width = '100%',
  height = 20,
  borderRadius = 8,
  style,
  shimmer = true,
}) => {
  const shimmerAnim = useState(new Animated.Value(0))[0];
  const isDark = useColorScheme() === 'dark';

  useEffect(() => {
    if (!shimmer) return;
    const animation = Animated.loop(
      Animated.timing(shimmerAnim, {
        toValue: 1,
        duration: 1500,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );
    animation.start();
    return () => animation.stop();
  }, [shimmerAnim, shimmer]);

  const translateX = shimmerAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-300, 300],
  });

  return (
    <View
      style={[
        styles.skeleton,
        {
          width,
          height,
          borderRadius,
          backgroundColor: isDark ? '#1e293b' : '#e2e8f0',
        },
        style,
      ]}
    >
      {shimmer && (
        <Animated.View
          style={[
            StyleSheet.absoluteFill,
            { transform: [{ translateX }] },
          ]}
        >
          <LinearGradient
            colors={[
              'transparent',
              isDark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.5)',
              'transparent',
            ]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>
      )}
    </View>
  );
};

export const SkeletonCard: React.FC = () => {
  return (
    <View style={styles.card}>
      <SkeletonItem width={80} height={16} borderRadius={4} />
      <SkeletonItem width="100%" height={24} style={{ marginTop: 12 }} />
      <SkeletonItem width="80%" height={16} style={{ marginTop: 8 }} />
      <View style={styles.cardFooter}>
        <SkeletonItem width={60} height={14} />
        <SkeletonItem width={80} height={14} />
      </View>
    </View>
  );
};

export const SkeletonList: React.FC<{ count?: number }> = ({ count = 3 }) => {
  return (
    <View style={styles.list}>
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </View>
  );
};

export const SkeletonDetail: React.FC = () => {
  return (
    <View style={styles.detail}>
      <SkeletonItem width="60%" height={28} />
      <SkeletonItem width="40%" height={18} style={{ marginTop: 12 }} />
      <SkeletonItem width="100%" height={120} style={{ marginTop: 20 }} />
      <SkeletonItem width="90%" height={16} style={{ marginTop: 16 }} />
      <SkeletonItem width="85%" height={16} style={{ marginTop: 8 }} />
      <SkeletonItem width="70%" height={16} style={{ marginTop: 8 }} />
      <View style={styles.detailFooter}>
        <SkeletonItem width={120} height={48} borderRadius={12} />
        <SkeletonItem width={120} height={48} borderRadius={12} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  skeleton: {
    overflow: 'hidden',
  },
  card: {
    backgroundColor: '#1e293b',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#334155',
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
  },
  list: {
    padding: 16,
  },
  detail: {
    padding: 16,
  },
  detailFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 32,
  },
});
