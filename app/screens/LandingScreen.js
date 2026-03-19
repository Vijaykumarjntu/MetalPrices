import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  RefreshControl,
  SafeAreaView,
  Alert,
} from 'react-native';
import MetalCard from '../components/MetalCard';  // Path changed
import Loader from '../components/Loader';        // Path changed
import api from '../services/api';                    // Path changed
import { METALS, COLORS } from '../utils/constants';  // Path changed

const LandingScreen = ({ navigation }) => {
  const [metalsData, setMetalsData] = useState({});
  const [loading, setLoading] = useState({});
  const [errors, setErrors] = useState({});
  const [refreshing, setRefreshing] = useState(false);
  const [initialLoad, setInitialLoad] = useState(true);

  // Fetch data for a specific metal
  const fetchMetalData = useCallback(async (metal) => {
    setLoading(prev => ({ ...prev, [metal.id]: true }));
    setErrors(prev => ({ ...prev, [metal.id]: null }));

    try {
      const data = await api.fetchMetalPrice(metal.id);
      setMetalsData(prev => ({
        ...prev,
        [metal.id]: {
          price: data.currentPrice,
          timestamp: data.timestamp,
          details: data,
        },
      }));
    } catch (error) {
      setErrors(prev => ({
        ...prev,
        [metal.id]: error.message || 'Failed to fetch data',
      }));
    } finally {
      setLoading(prev => ({ ...prev, [metal.id]: false }));
    }
  }, []);

  // Initial load of all metals
  useEffect(() => {
    const loadAllMetals = async () => {
      setInitialLoad(true);
      try {
        const results = await api.fetchAllMetals();
        results.forEach(result => {
          if (result.currentPrice) {
            setMetalsData(prev => ({
              ...prev,
              [result.metal]: {
                price: result.currentPrice,
                timestamp: result.timestamp,
                details: result,
              },
            }));
          } else if (result.error) {
            setErrors(prev => ({
              ...prev,
              [result.metal]: result.error,
            }));
          }
        });
      } catch (error) {
        Alert.alert('Error', 'Failed to load initial data');
      } finally {
        setInitialLoad(false);
      }
    };

    loadAllMetals();

    // Set up auto-refresh every 30 seconds
    const intervals = METALS.map(metal => 
      setInterval(() => fetchMetalData(metal), 30000)
    );

    return () => intervals.forEach(clearInterval);
  }, [fetchMetalData]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all(METALS.map(metal => fetchMetalData(metal)));
    setRefreshing(false);
  }, [fetchMetalData]);

  const handleMetalPress = (metal) => {
    const metalData = metalsData[metal.id];
    if (metalData && metalData.details) {
      navigation.navigate('Details', {
        metal,
        details: metalData.details,
      });
    }
  };

  const renderItem = ({ item }) => (
    <MetalCard
      metal={item}
      price={metalsData[item.id]?.price}
      timestamp={metalsData[item.id]?.timestamp}
      loading={loading[item.id]}
      error={errors[item.id]}
      onPress={() => handleMetalPress(item)}
    />
  );

  if (initialLoad) {
    return (
      <View style={styles.centered}>
        <Loader />
        <Text style={styles.loadingText}>Loading precious metals...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={METALS}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[COLORS.gold]}
            tintColor={COLORS.gold}
          />
        }
        contentContainerStyle={styles.listContent}
      />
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
  listContent: {
    paddingVertical: 8,
  },
  loadingText: {
    color: COLORS.text,
    marginTop: 10,
    fontSize: 16,
  },
});

export default LandingScreen;