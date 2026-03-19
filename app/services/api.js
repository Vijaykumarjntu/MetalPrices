import axios from 'axios';

// Mock API service with realistic price generation
class MetalsApi {
  constructor() {
    this.basePrices = {
      gold: 2050.50,
      silver: 24.75,
      platinum: 950.25,
      palladium: 1050.30,
    };
    
    this.previousPrices = { ...this.basePrices };
  }

  // Generate realistic price fluctuations
  generatePrice(basePrice) {
    const change = (Math.random() - 0.5) * 0.02; // ±1% change
    const newPrice = basePrice * (1 + change);
    return parseFloat(newPrice.toFixed(2));
  }

  // Fetch price for a specific metal
  async fetchMetalPrice(metalId) {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 1000));

    // Randomly simulate errors (10% chance)
    if (Math.random() < 0.1) {
      throw new Error(`Failed to fetch ${metalId} price`);
    }

    const basePrice = this.basePrices[metalId];
    const price = this.generatePrice(basePrice);
    
    // Update previous price for next time
    this.previousPrices[metalId] = basePrice;
    this.basePrices[metalId] = price;

    return {
      metal: metalId,
      currentPrice: price,
      previousOpen: this.previousPrices[metalId],
      previousClose: this.previousPrices[metalId] * (1 + (Math.random() - 0.5) * 0.01),
      timestamp: new Date().toISOString(),
      change24h: ((price - this.previousPrices[metalId]) / this.previousPrices[metalId] * 100).toFixed(2),
      high24h: price * (1 + Math.random() * 0.01),
      low24h: price * (1 - Math.random() * 0.01),
      volume: Math.floor(Math.random() * 10000) + 1000,
    };
  }

  // Fetch all metals prices (used for initial load)
  async fetchAllMetals() {
    const promises = Object.keys(this.basePrices).map(metal => 
      this.fetchMetalPrice(metal).catch(error => ({
        metal,
        error: error.message,
        currentPrice: null
      }))
    );
    
    return Promise.all(promises);
  }
}

export default new MetalsApi();