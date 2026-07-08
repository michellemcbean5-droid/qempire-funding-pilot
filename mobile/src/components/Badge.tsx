import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface BadgeProps {
  text: string;
  variant?: 'default' | 'success' | 'warning' | 'error' | 'info' | 'premium';
  size?: 'sm' | 'md' | 'lg';
  icon?: string;
}

const VARIANTS = {
  default: { bg: '#334155', text: '#cbd5e1' },
  success: { bg: 'rgba(34, 197, 94, 0.15)', text: '#22c55e' },
  warning: { bg: 'rgba(234, 179, 8, 0.15)', text: '#eab308' },
  error: { bg: 'rgba(248, 113, 113, 0.15)', text: '#f87171' },
  info: { bg: 'rgba(59, 130, 246, 0.15)', text: '#3b82f6' },
  premium: { bg: 'rgba(168, 85, 247, 0.15)', text: '#a855f7' },
};

const SIZES = {
  sm: { padding: 4, fontSize: 10, radius: 6 },
  md: { padding: 6, fontSize: 12, radius: 8 },
  lg: { padding: 8, fontSize: 14, radius: 10 },
};

export const Badge: React.FC<BadgeProps> = ({
  text,
  variant = 'default',
  size = 'md',
  icon,
}) => {
  const colors = VARIANTS[variant];
  const dims = SIZES[size];

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: colors.bg,
          paddingHorizontal: dims.padding * 2,
          paddingVertical: dims.padding,
          borderRadius: dims.radius,
        },
      ]}
    >
      {icon && (
        <Ionicons
          name={icon as any}
          size={dims.fontSize + 2}
          color={colors.text}
          style={{ marginRight: 4 }}
        />
      )}
      <Text style={[styles.text, { color: colors.text, fontSize: dims.fontSize }]}>
        {text}
      </Text>
    </View>
  );
};

interface TierBadgeProps {
  tier: string;
  size?: 'sm' | 'md' | 'lg';
}

export const TierBadge: React.FC<TierBadgeProps> = ({ tier, size = 'md' }) => {
  const tierConfig: Record<string, { text: string; variant: BadgeProps['variant'] }> = {
    free: { text: 'Free', variant: 'default' },
    basic: { text: 'Basic', variant: 'info' },
    pro: { text: 'Pro', variant: 'premium' },
    elite: { text: 'Elite', variant: 'success' },
  };

  const config = tierConfig[tier] || tierConfig.free;

  return <Badge text={config.text} variant={config.variant} size={size} />;
};

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
  },
  text: {
    fontWeight: '600',
  },
});
