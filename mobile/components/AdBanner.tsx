import React from 'react';
import { View, StyleSheet, Text } from 'react-native';
import { BannerAd, BannerAdSize, TestIds } from 'react-native-google-mobile-ads';

interface AdBannerProps {
  unitId?: string;
  size?: BannerAdSize;
}

const AdBanner: React.FC<AdBannerProps> = ({
  unitId = TestIds.BANNER,
  size = BannerAdSize.BANNER,
}) => {
  const [error, setError] = React.useState(false);

  if (error) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Ad failed to load</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <BannerAd
        unitId={unitId}
        size={size}
        onAdFailedToLoad={(error) => {
          console.warn('AdMob banner failed to load:', error);
          setError(true);
        }}
        onAdLoaded={() => {
          console.log('AdMob banner loaded');
        }}
      />
    </View>
  );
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
  errorText: {
    color: '#64748b',
    fontSize: 12,
  },
});

export default AdBanner;
