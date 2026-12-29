import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  TextInputProps,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  icon?: string;
  helper?: string;
}

export const Input: React.FC<InputProps> = ({
  label,
  error,
  icon,
  helper,
  style,
  ...textInputProps
}) => {
  return (
    <View style={styles.container}>
      {label && <Text style={styles.label}>{label}</Text>}
      <View style={[styles.inputContainer, error && styles.inputError]}>
        {icon && (
          <Ionicons
            name={icon as any}
            size={18}
            color="#64748b"
            style={styles.inputIcon}
          />
        )}
        <TextInput
          style={[styles.input, style]}
          placeholderTextColor="#64748b"
          accessibilityLabel={textInputProps.accessibilityLabel || label}
          aria-invalid={!!error}
          {...textInputProps}
        />
      </View>
      {error && (
        <Text style={styles.errorText} accessibilityLiveRegion="polite">
          {error}
        </Text>
      )}
      {helper && !error && <Text style={styles.helperText}>{helper}</Text>}
    </View>
  );
};

export const SearchInput: React.FC<
  Omit<InputProps, 'icon'> & { onClear?: () => void }
> = ({ onClear, ...props }) => {
  return (
    <View style={styles.searchContainer}>
      <Ionicons
        name="search"
        size={18}
        color="#64748b"
        style={styles.searchIcon}
      />
      <TextInput
        style={styles.searchInput}
        placeholderTextColor="#64748b"
        {...props}
      />
      {props.value && onClear && (
        <TouchableOpacity
          onPress={onClear}
          style={styles.clearButton}
          accessibilityRole="button"
          accessibilityLabel="Clear search"
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Ionicons name="close-circle" size={18} color="#64748b" />
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#cbd5e1',
    marginBottom: 8,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1e293b',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#334155',
    paddingHorizontal: 12,
  },
  inputError: {
    borderColor: '#f87171',
  },
  inputIcon: {
    marginRight: 8,
  },
  input: {
    flex: 1,
    color: '#f8fafc',
    fontSize: 16,
    paddingVertical: 12,
    minHeight: 48,
  },
  errorText: {
    color: '#f87171',
    fontSize: 12,
    marginTop: 4,
  },
  helperText: {
    color: '#64748b',
    fontSize: 12,
    marginTop: 4,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1e293b',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#334155',
    paddingHorizontal: 12,
    marginBottom: 16,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    color: '#f8fafc',
    fontSize: 16,
    paddingVertical: 12,
  },
  clearButton: {
    padding: 4,
  },
});
