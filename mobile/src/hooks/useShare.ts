import { useCallback } from 'react';
import { Share } from 'react-native';

export function useShare() {
  const shareContent = useCallback(async (message: string, url?: string) => {
    try {
      const result = await Share.share({
        message,
        url,
      });
      return result;
    } catch (error: any) {
      console.error('Share error:', error);
      throw error;
    }
  }, []);

  const shareReferral = useCallback(async (referralCode: string) => {
    const message = `Get 50% off your first month of Q-Empire FundingPilot with my referral code: ${referralCode}. AI-powered funding discovery for your business!`;
    return shareContent(message, 'https://qempire.com/fundingpilot');
  }, [shareContent]);

  return { shareContent, shareReferral };
}
