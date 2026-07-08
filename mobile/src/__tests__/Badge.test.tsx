import React from 'react';
import { render } from '@testing-library/react-native';
import { Badge, TierBadge } from '../src/components/Badge';

describe('Badge', () => {
  it('should render with text', () => {
    const { getByText } = render(<Badge text="Test" />);
    expect(getByText('Test')).toBeTruthy();
  });

  it('should render with icon', () => {
    const { getByText } = render(<Badge text="Test" icon="checkmark" />);
    expect(getByText('Test')).toBeTruthy();
  });

  it('should render different variants', () => {
    const variants = ['default', 'success', 'warning', 'error', 'info', 'premium'] as const;
    variants.forEach(variant => {
      const { getByText } = render(<Badge text={variant} variant={variant} />);
      expect(getByText(variant)).toBeTruthy();
    });
  });

  it('should render different sizes', () => {
    const sizes = ['sm', 'md', 'lg'] as const;
    sizes.forEach(size => {
      const { getByText } = render(<Badge text={size} size={size} />);
      expect(getByText(size)).toBeTruthy();
    });
  });
});

describe('TierBadge', () => {
  it('should render free tier', () => {
    const { getByText } = render(<TierBadge tier="free" />);
    expect(getByText('Free')).toBeTruthy();
  });

  it('should render basic tier', () => {
    const { getByText } = render(<TierBadge tier="basic" />);
    expect(getByText('Basic')).toBeTruthy();
  });

  it('should render pro tier', () => {
    const { getByText } = render(<TierBadge tier="pro" />);
    expect(getByText('Pro')).toBeTruthy();
  });

  it('should render elite tier', () => {
    const { getByText } = render(<TierBadge tier="elite" />);
    expect(getByText('Elite')).toBeTruthy();
  });
});
