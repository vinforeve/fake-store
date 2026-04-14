import React, { useEffect, useState } from "react";
import { View, Button, FlatList } from "react-native";
import ProductItem from "./ProductItem";

const ProductList = ({ onAddToCart }) => {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    fetch("http://localhost:8080/products.json")
      .then((response) => response.json())
      .then((data) => setProducts(data))
      .catch((error) => console.error("Fetching products failed", error));
  }, []);

  return (
    <View>
      <FlatList
        data={products}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <ProductItem
            name={item.name}
            price={item.price}
            onAdd={() => onAddToCart(item)}
          />
        )}
      />
      <Button title="查看购物车" onPress={() => navigation.navigate("Cart")} />
    </View>
  );
};

export default ProductList;

