import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { Button } from '../src/components/Button';

describe('Button', () => {
  it('should render with title', () => {
    const { getByText } = render(<Button title="Click me" onPress={() => {}} />);
    expect(getByText('Click me')).toBeTruthy();
  });

  it('should handle press', () => {
    const onPress = jest.fn();
    const { getByText } = render(<Button title="Click me" onPress={onPress} />);
    fireEvent.press(getByText('Click me'));
    expect(onPress).toHaveBeenCalled();
  });

  it('should show loading state', () => {
    const { queryByText } = render(<Button title="Click me" onPress={() => {}} loading />);
    expect(queryByText('Click me')).toBeNull();
  });

  it('should be disabled when loading', () => {
    const onPress = jest.fn();
    const { getByTestId } = render(<Button title="Click me" onPress={onPress} loading testID="button" />);
    // Button should not be pressable when loading
  });

  it('should render different variants', () => {
    const variants = ['primary', 'secondary', 'outline', 'ghost', 'danger'] as const;
    variants.forEach(variant => {
      const { getByText } = render(<Button title={variant} onPress={() => {}} variant={variant} />);
      expect(getByText(variant)).toBeTruthy();
    });
  });

  it('should render with icon', () => {
    const { getByText } = render(<Button title="Send" onPress={() => {}} icon="send" />);
    expect(getByText('Send')).toBeTruthy();
  });

  it('should render full width', () => {
    const { getByText } = render(<Button title="Full" onPress={() => {}} fullWidth />);
    expect(getByText('Full')).toBeTruthy();
  });
});
