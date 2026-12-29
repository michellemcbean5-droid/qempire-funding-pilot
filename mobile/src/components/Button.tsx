import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'premium';
  size?: 'sm' | 'md' | 'lg';
  icon?: string;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  style?: any;
  testID?: string;
  accessibilityLabel?: string;
  accessibilityHint?: string;
}

export const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  icon,
  loading = false,
  disabled = false,
  fullWidth = false,
  style,
  testID,
  accessibilityLabel,
  accessibilityHint,
}) => {
  const isDisabled = disabled || loading;

  const variantStyles = {
    primary: {
      backgroundColor: '#3b82f6',
      borderColor: '#3b82f6',
      textColor: '#ffffff',
    },
    secondary: {
      backgroundColor: '#1e293b',
      borderColor: '#334155',
      textColor: '#f8fafc',
    },
    outline: {
      backgroundColor: 'transparent',
      borderColor: '#334155',
      textColor: '#cbd5e1',
    },
    ghost: {
      backgroundColor: 'transparent',
      borderColor: 'transparent',
      textColor: '#3b82f6',
    },
    danger: {
      backgroundColor: '#ef4444',
      borderColor: '#ef4444',
      textColor: '#ffffff',
    },
    premium: {
      backgroundColor: '#f59e0b',
      borderColor: '#fbbf24',
      textColor: '#1e293b',
    },
  };

  const sizeStyles = {
    sm: { padding: 8, fontSize: 14, radius: 8 },
    md: { padding: 14, fontSize: 16, radius: 12 },
    lg: { padding: 18, fontSize: 18, radius: 14 },
  };

  const colors = variantStyles[variant];
  const dims = sizeStyles[size];

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={isDisabled}
      activeOpacity={0.8}
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || title}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      style={[
        styles.button,
        {
          backgroundColor: colors.backgroundColor,
          borderColor: colors.borderColor,
          borderWidth: 1,
          paddingVertical: dims.padding,
          paddingHorizontal: dims.padding * 2,
          borderRadius: dims.radius,
          opacity: isDisabled ? 0.5 : 1,
        },
        fullWidth && styles.fullWidth,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={colors.textColor} size="small" />
      ) : (
        <View style={styles.content}>
          {icon && (
            <Ionicons
              name={icon as any}
              size={dims.fontSize}
              color={colors.textColor}
              style={styles.icon}
            />
          )}
          <Text
            style={[
              styles.text,
              { color: colors.textColor, fontSize: dims.fontSize },
            ]}
          >
            {title}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  fullWidth: {
    width: '100%',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  icon: {
    marginRight: 8,
  },
  text: {
    fontWeight: '700',
  },
});
