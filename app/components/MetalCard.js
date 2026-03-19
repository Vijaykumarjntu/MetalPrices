import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { COLORS } from '../utils/constants';  // Path changed to reach app folder

const MetalCard = ({ metal, price, timestamp, loading, error, onPress }) => {
  const formatTime = (timestamp) => {
    if (!timestamp) return 'Not available';
    const date = new Date(timestamp);
    return date.toLocaleTimeString();
  };

  const getMetalColor = (metalId) => {
    const colors = {
      gold: COLORS.gold,
      silver: COLORS.silver,
      platinum: COLORS.platinum,
      palladium: COLORS.palladium,
    };
    return colors[metalId] || COLORS.text;
  };

  return (
    <TouchableOpacity
      style={[styles.card, { borderLeftColor: getMetalColor(metal.id) }]}
      onPress={onPress}
      disabled={loading || error}
    >
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="small" color={getMetalColor(metal.id)} />
          <Text style={styles.loadingText}>Fetching {metal.name} price...</Text>
        </View>
      ) : error ? (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>⚠️ Error loading {metal.name}</Text>
          <Text style={styles.errorDetail}>{error}</Text>
        </View>
      ) : (
        <>
          <View style={styles.headerContainer}>
            <Text style={[styles.metalName, { color: getMetalColor(metal.id) }]}>
              {metal.name}
            </Text>
            <Text style={styles.unit}>{metal.unit}</Text>
          </View>
          
          <Text style={styles.price}>${price?.toLocaleString()}</Text>
          
          <View style={styles.footer}>
            <Text style={styles.timestamp}>
              Updated: {formatTime(timestamp)}
            </Text>
          </View>
        </>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 12,
    padding: 16,
    marginVertical: 8,
    marginHorizontal: 16,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  headerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  metalName: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  unit: {
    color: COLORS.textSecondary,
    fontSize: 14,
  },
  price: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.text,
    marginVertical: 8,
  },
  footer: {
    marginTop: 8,
  },
  timestamp: {
    color: COLORS.textSecondary,
    fontSize: 12,
  },
  loadingContainer: {
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    color: COLORS.textSecondary,
    marginTop: 8,
  },
  errorContainer: {
    padding: 10,
  },
  errorText: {
    color: COLORS.error,
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  errorDetail: {
    color: COLORS.textSecondary,
    fontSize: 12,
  },
});

export default MetalCard;