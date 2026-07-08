import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { BannerAd, BannerAdSize, TestIds } from 'react-native-google-mobile-ads';

interface AdBannerProps {
  unitId?: string;
  size?: BannerAdSize;
  onError?: (error: any) => void;
  onLoaded?: () => void;
}

export const AdBanner: React.FC<AdBannerProps> = ({
  unitId = TestIds.BANNER,
  size = BannerAdSize.BANNER,
  onError,
  onLoaded,
}) => {
  const [error, setError] = React.useState(false);
  const [loaded, setLoaded] = React.useState(false);

  if (error) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Ad failed to load</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, !loaded && styles.loading]}>
      <BannerAd
        unitId={unitId}
        size={size}
        onAdFailedToLoad={(error) => {
          console.warn('AdMob banner failed to load:', error);
          setError(true);
          onError?.(error);
        }}
        onAdLoaded={() => {
          setLoaded(true);
          onLoaded?.();
        }}
      />
    </View>
  );
};

export const AdInterstitial: React.FC = () => {
  // Interstitial ads are managed via the hook, this is a placeholder component
  return null;
};

export const AdRewarded: React.FC<{
  onReward: (amount: number) => void;
  onError?: (error: any) => void;
}> = ({ onReward, onError }) => {
  // Rewarded ads are managed via the hook, this is a placeholder component
  return null;
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0f172a',
    paddingVertical: 4,
    minHeight: 50,
  },
  loading: {
    minHeight: 50,
  },
  errorText: {
    color: '#64748b',
    fontSize: 12,
  },
});
