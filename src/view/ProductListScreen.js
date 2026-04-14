import React, { useEffect, useState } from "react";
import { View, Text, FlatList, Pressable, StyleSheet, ActivityIndicator } from "react-native";
import { getProductsByCategory } from "../api/api";
import ProductRow from "../components/ProductRow";

export default function ProductListScreen({ navigation, route }) {
  const category = route?.params?.category ?? "electronics";

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorText, setErrorText] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function load() {
      setLoading(true);
      setErrorText("");
      try {
        const data = await getProductsByCategory(category);
        if (!isMounted) {
          return;
        }
        const list = Array.isArray(data) ? data : [];
        setProducts(list);
      } catch (e) {
        if (isMounted) {
          setErrorText("商品加载失败，请稍后重试");
          setProducts([]);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    load();

    return () => {
      isMounted = false;
    };
  }, [category]);

  return (
    <View style={styles.container}>
      {loading ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color="#4b9fe3" />
          <Text style={styles.statusText}>加载中...</Text>
        </View>
      ) : errorText ? (
        <View style={styles.centered}>
          <Text style={styles.emptyText}>{errorText}</Text>
        </View>
      ) : products.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>该分类暂无商品</Text>
        </View>
      ) : (
        <FlatList
          contentContainerStyle={styles.listContent}
          data={products}
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item }) => (
            <ProductRow
              product={item}
              onPress={() => navigation.navigate("ProductDetail", { product: item })}
            />
          )}
        />
      )}

      <View style={styles.bottomBar}>
        <Pressable
          style={({ pressed }) => [styles.bottomBtn, pressed && styles.bottomBtnPressed]}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.bottomBtnText}>返回</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f3f4f6" },
  centered: { flex: 1, justifyContent: "center", alignItems: "center", paddingBottom: 72 },
  listContent: { padding: 12, paddingBottom: 84 },
  empty: { flex: 1, justifyContent: "center", alignItems: "center", paddingBottom: 72 },
  emptyText: { color: "#64748b", fontSize: 16 },
  statusText: { marginTop: 8, color: "#64748b", fontSize: 14 },
  bottomBar: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    padding: 12,
    backgroundColor: "#e5e7eb",
    borderTopWidth: 1,
    borderTopColor: "#cbd5e1",
  },
  bottomBtn: {
    backgroundColor: "#4b9fe3",
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: "center",
  },
  bottomBtnPressed: { opacity: 0.85 },
  bottomBtnText: { color: "#0b2d4a", fontWeight: "700" },
});
