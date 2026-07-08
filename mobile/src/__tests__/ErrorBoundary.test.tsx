import React from 'react';
import { render } from '@testing-library/react-native';
import { ErrorBoundary } from '../src/components/ErrorBoundary';

// Component that throws
const ThrowError = () => {
  throw new Error('Test error');
};

describe('ErrorBoundary', () => {
  it('should render children when no error', () => {
    const { getByText } = render(
      <ErrorBoundary>
        <Text>Normal content</Text>
      </ErrorBoundary>
    );
    expect(getByText('Normal content')).toBeTruthy();
  });

  it('should render fallback on error', () => {
    const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    const { getByText } = render(
      <ErrorBoundary>
        <ThrowError />
      </ErrorBoundary>
    );
    expect(getByText('Something went wrong')).toBeTruthy();
    consoleSpy.mockRestore();
  });

  it('should render custom fallback', () => {
    const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    const { getByText } = render(
      <ErrorBoundary fallback={<Text>Custom error</Text>}>
        <ThrowError />
      </ErrorBoundary>
    );
    expect(getByText('Custom error')).toBeTruthy();
    consoleSpy.mockRestore();
  });

  it('should call onError callback', () => {
    const onError = jest.fn();
    const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    render(
      <ErrorBoundary onError={onError}>
        <ThrowError />
      </ErrorBoundary>
    );
    expect(onError).toHaveBeenCalled();
    consoleSpy.mockRestore();
  });
});

// Need to import Text for the test
import { Text } from 'react-native';
