import React, { createContext, useContext, useState, useEffect } from 'react';

const ComparisonContext = createContext();

const COMPARISON_STORAGE_KEY = 'dji_comparison_products';

export const useComparison = () => {
  const context = useContext(ComparisonContext);
  if (!context) {
    throw new Error('useComparison must be used within a ComparisonProvider');
  }
  return context;
};

export const ComparisonProvider = ({ children }) => {
  const [selectedProducts, setSelectedProducts] = useState(() => {
    // Load from localStorage on initial mount
    try {
      const stored = localStorage.getItem(COMPARISON_STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (e) {
      console.error('Error loading comparison products from localStorage:', e);
      return [];
    }
  });

  // Save to localStorage whenever selectedProducts changes
  useEffect(() => {
    try {
      localStorage.setItem(COMPARISON_STORAGE_KEY, JSON.stringify(selectedProducts));
    } catch (e) {
      console.error('Error saving comparison products to localStorage:', e);
    }
  }, [selectedProducts]);

  const addToComparison = (product) => {
    if (selectedProducts.length >= 3) {
      alert('Chỉ có thể so sánh tối đa 3 sản phẩm');
      return;
    }
    if (!selectedProducts.find(p => p.id === product.id)) {
      setSelectedProducts([...selectedProducts, product]);
    }
  };

  const removeFromComparison = (productId) => {
    setSelectedProducts(selectedProducts.filter(p => p.id !== productId));
  };

  const clearComparison = () => {
    setSelectedProducts([]);
  };

  return (
    <ComparisonContext.Provider value={{
      selectedProducts,
      addToComparison,
      removeFromComparison,
      clearComparison
    }}>
      {children}
    </ComparisonContext.Provider>
  );
};