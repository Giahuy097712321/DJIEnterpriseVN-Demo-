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
    // Kiểm tra categoryId
    if (selectedProducts.length > 0) {
      const firstProductCategory = selectedProducts[0].categoryId;
      if (product.categoryId !== firstProductCategory) {
        alert('Chỉ có thể so sánh các sản phẩm cùng danh mục');
        return;
      }
    }

    if (selectedProducts.length >= 3) {
      alert('Chỉ có thể so sánh tối đa 3 sản phẩm');
      return;
    }
    if (!selectedProducts.find(p => p.id === product.id)) {
      setSelectedProducts([...selectedProducts, product]);
    }
  };

  // Thay thế một sản phẩm (duy trì vị trí trong mảng)
  const updateComparisonProduct = (oldProductId, newProduct) => {
    // Kiểm tra categoryId
    if (selectedProducts.length > 0) {
      const firstProductCategory = selectedProducts[0].categoryId;
      if (newProduct.categoryId !== firstProductCategory) {
        alert('Chỉ có thể so sánh các sản phẩm cùng danh mục');
        return;
      }
    }

    // Kiểm tra sản phẩm mới đã có trong danh sách chưa
    if (selectedProducts.find(p => p.id === newProduct.id)) {
      return; // Sản phẩm đã tồn tại, không thay thế
    }

    const updatedProducts = selectedProducts.map(p =>
      p.id === oldProductId ? newProduct : p
    );
    setSelectedProducts(updatedProducts);
  };

  const removeFromComparison = (productId) => {
    setSelectedProducts(selectedProducts.filter(p => p.id !== productId));
  };

  const clearComparison = () => {
    setSelectedProducts([]);
  };

  // Bắt đầu so sánh mới với 1 sản phẩm (xóa danh sách cũ)
  const startNewComparison = (product) => {
    setSelectedProducts([product]);
  };

  return (
    <ComparisonContext.Provider value={{
      selectedProducts,
      addToComparison,
      updateComparisonProduct,
      removeFromComparison,
      clearComparison,
      startNewComparison
    }}>
      {children}
    </ComparisonContext.Provider>
  );
};