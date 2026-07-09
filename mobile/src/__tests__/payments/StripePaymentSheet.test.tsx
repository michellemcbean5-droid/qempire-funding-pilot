import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import StripePaymentSheet from '../../components/payment/StripePaymentSheet';

const mockOnSuccess = jest.fn();
const mockOnError = jest.fn();
const mockOnCancel = jest.fn();

describe('StripePaymentSheet', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  const defaultProps = {
    amount: 2999,
    currency: 'USD',
    label: 'Pro Subscription',
    onSuccess: mockOnSuccess,
    onError: mockOnError,
    onCancel: mockOnCancel,
    testMode: true,
  };

  it('renders correctly with test mode badge', () => {
    const { getByText } = render(<StripePaymentSheet {...defaultProps} />);
    expect(getByText('Pro Subscription')).toBeTruthy();
    expect(getByText('$29.99')).toBeTruthy();
    expect(getByText('TEST MODE')).toBeTruthy();
    expect(getByText('Initialize Payment')).toBeTruthy();
  });

  it('renders correctly without test mode badge', () => {
    const { queryByText } = render(
      <StripePaymentSheet {...defaultProps} testMode={false} />
    );
    expect(queryByText('TEST MODE')).toBeNull();
  });

  it('formats currency correctly for basic tier', () => {
    const { getByText } = render(
      <StripePaymentSheet {...defaultProps} amount={999} label="Basic Subscription" />
    );
    expect(getByText('$9.99')).toBeTruthy();
  });

  it('formats currency correctly for elite tier', () => {
    const { getByText } = render(
      <StripePaymentSheet {...defaultProps} amount={9999} label="Elite Subscription" />
    );
    expect(getByText('$99.99')).toBeTruthy();
  });

  it('has a pressable button', () => {
    const { getByText } = render(<StripePaymentSheet {...defaultProps} />);
    const button = getByText('Initialize Payment');
    expect(button).toBeTruthy();
  });

  it('button is pressable', () => {
    const { getByText } = render(<StripePaymentSheet {...defaultProps} />);
    const button = getByText('Initialize Payment');
    fireEvent.press(button);
    // Should not throw
    expect(button).toBeTruthy();
  });

  it('displays correct label', () => {
    const { getByText } = render(
      <StripePaymentSheet {...defaultProps} label="Custom Label" />
    );
    expect(getByText('Custom Label')).toBeTruthy();
  });
});
