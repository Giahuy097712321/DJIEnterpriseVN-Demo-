import React, { createContext, useContext, useState, useEffect } from 'react';

const ComparisonContext = createContext();

const COMPARISON_STORAGE_KEY = 'dji_comparison_products';
const COMPARISON_GROUP_KEY = 'dji_comparison_group_id';

export const useComparison = () => {
  const context = useContext(ComparisonContext);
  if (!context) {
    throw new Error('useComparison must be used within a ComparisonProvider');
  }
  return context;
};

export const ComparisonProvider = ({ children }) => {
  const [selectedProducts, setSelectedProducts] = useState(() => {
    try {
      const stored = localStorage.getItem(COMPARISON_STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (e) {
      return [];
    }
  });

  const [comparisonGroupId, setComparisonGroupId] = useState(() => {
    try {
      const stored = localStorage.getItem(COMPARISON_GROUP_KEY);
      return stored ? JSON.parse(stored) : null;
    } catch (e) {
      return null;
    }
  });

  // Save to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(COMPARISON_STORAGE_KEY, JSON.stringify(selectedProducts));
    } catch (e) {}
  }, [selectedProducts]);

  useEffect(() => {
    try {
      localStorage.setItem(COMPARISON_GROUP_KEY, JSON.stringify(comparisonGroupId));
    } catch (e) {}
  }, [comparisonGroupId]);

  const addToComparison = (product) => {
    if (selectedProducts.length >= 3) {
      alert('Chỉ có thể so sánh tối đa 3 sản phẩm');
      return;
    }
    if (!selectedProducts.find(p => p.id === product.id)) {
      setSelectedProducts(prev => [...prev, product]);
    }
    // Auto-set group id from the product
    if (product.comparison_group_id && !comparisonGroupId) {
      setComparisonGroupId(product.comparison_group_id);
    }
  };

  const updateComparisonProduct = (oldProductId, newProduct) => {
    if (selectedProducts.find(p => p.id === newProduct.id)) {
      return;
    }
    const updatedProducts = selectedProducts.map(p =>
      p.id === oldProductId ? newProduct : p
    );
    setSelectedProducts(updatedProducts);
  };

  const removeFromComparison = (productId) => {
    const newProducts = selectedProducts.filter(p => p.id !== productId);
    setSelectedProducts(newProducts);
    if (newProducts.length === 0) {
      setComparisonGroupId(null);
    }
  };

  const clearComparison = () => {
    setSelectedProducts([]);
    setComparisonGroupId(null);
  };

  // Start comparison with a product (clears old, sets group)
  const startNewComparison = (product) => {
    setSelectedProducts([product]);
    setComparisonGroupId(product.comparison_group_id || null);
  };

  // Start comparison with a group ID (for series products)
  // Optionally pass products to pre-select the first 2-3
  const startGroupComparison = (groupId, products = []) => {
    if (products.length >= 2) {
      setSelectedProducts(products.slice(0, 3));
    } else if (products.length === 1) {
      setSelectedProducts(products);
    } else {
      setSelectedProducts([]);
    }
    setComparisonGroupId(groupId);
  };

  return (
    <ComparisonContext.Provider value={{
      selectedProducts,
      comparisonGroupId,
      addToComparison,
      updateComparisonProduct,
      removeFromComparison,
      clearComparison,
      startNewComparison,
      startGroupComparison,
      setComparisonGroupId,
    }}>
      {children}
    </ComparisonContext.Provider>
  );
};