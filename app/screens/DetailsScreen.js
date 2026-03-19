import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  SafeAreaView,
} from 'react-native';
import { COLORS } from '../utils/constants';  // Path changed
import api from '../services/api';            // Path changed
import Loader from '../components/Loader';  // Path changed

const DetailsScreen = ({ route, navigation }) => {
  const { metal, details: initialDetails } = route.params;
  const [details, setDetails] = useState(initialDetails);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const fetchLatestDetails = async () => {
    try {
      const data = await api.fetchMetalPrice(metal.id);
      setDetails(data);
      setError(null);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    navigation.setOptions({ title: metal.name });

    // Refresh details every 15 seconds
    const interval = setInterval(fetchLatestDetails, 15000);
    return () => clearInterval(interval);
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchLatestDetails();
    setRefreshing(false);
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return 'N/A';
    const date = new Date(timestamp);
    return date.toLocaleString();
  };

  const formatCurrency = (value) => {
    if (!value) return 'N/A';
    return `$${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const getChangeColor = (change) => {
    if (!change) return COLORS.textSecondary;
    return parseFloat(change) >= 0 ? COLORS.success : COLORS.error;
  };

  const DetailRow = ({ label, value, color, isPercentage }) => (
    <View style={styles.detailRow}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={[styles.detailValue, color && { color }]}>
        {isPercentage ? value : formatCurrency(value)}
        {isPercentage && '%'}
      </Text>
    </View>
  );

  if (loading && !refreshing) {
    return (
      <View style={styles.centered}>
        <Loader />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[COLORS.gold]}
          />
        }
      >
        <View style={styles.header}>
          <Text style={[styles.metalName, { color: COLORS[metal.id] || COLORS.text }]}>
            {metal.name}
          </Text>
          <Text style={styles.currentPrice}>
            {formatCurrency(details?.currentPrice)}
          </Text>
          <Text style={[styles.change, { color: getChangeColor(details?.change24h) }]}>
            {details?.change24h ? `${details.change24h}% (24h)` : 'N/A'}
          </Text>
        </View>

        {error && (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>⚠️ {error}</Text>
          </View>
        )}

        <View style={styles.detailsCard}>
          <Text style={styles.sectionTitle}>Price Details</Text>
          
          <DetailRow
            label="Previous Open"
            value={details?.previousOpen}
          />
          <DetailRow
            label="Previous Close"
            value={details?.previousClose}
          />
          <DetailRow
            label="24h High"
            value={details?.high24h}
          />
          <DetailRow
            label="24h Low"
            value={details?.low24h}
          />
        </View>

        <View style={styles.detailsCard}>
          <Text style={styles.sectionTitle}>Additional Information</Text>
          
          <DetailRow
            label="Volume"
            value={details?.volume}
          />
          <DetailRow
            label="Last Updated"
            value={formatDate(details?.timestamp)}
            isPercentage={false}
          />
        </View>

        <View style={styles.noteContainer}>
          <Text style={styles.noteText}>
            Prices update automatically every 15 seconds
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
  },
  header: {
    alignItems: 'center',
    padding: 24,
    backgroundColor: COLORS.card,
    marginBottom: 16,
  },
  metalName: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  currentPrice: {
    fontSize: 48,
    fontWeight: 'bold',
    color: COLORS.text,
    marginVertical: 8,
  },
  change: {
    fontSize: 18,
    fontWeight: '600',
  },
  detailsCard: {
    backgroundColor: COLORS.card,
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 16,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#3a3a3a',
  },
  detailLabel: {
    fontSize: 16,
    color: COLORS.textSecondary,
  },
  detailValue: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
  },
  errorContainer: {
    backgroundColor: 'rgba(255, 107, 107, 0.1)',
    marginHorizontal: 16,
    marginVertical: 8,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.error,
  },
  errorText: {
    color: COLORS.error,
    textAlign: 'center',
  },
  noteContainer: {
    padding: 16,
    alignItems: 'center',
  },
  noteText: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontStyle: 'italic',
  },
});

export default DetailsScreen;