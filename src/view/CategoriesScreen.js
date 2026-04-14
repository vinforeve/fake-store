import React, { useEffect, useState } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { getCategories } from "../api/api";

export default function CategoriesScreen({ navigation }) {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorText, setErrorText] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadCategories() {
      try {
        const data = await getCategories();
        if (!isMounted) {
          return;
        }

        const normalized = Array.isArray(data)
          ? data.map((item) => ({ key: item, title: item }))
          : [];
        setCategories(normalized);
      } catch (error) {
        if (isMounted) {
          setErrorText("分类加载失败，请稍后重试");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadCategories();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <View style={styles.container}>
      <View style={styles.list}>
        {loading ? <Text style={styles.statusText}>加载中...</Text> : null}
        {errorText ? <Text style={styles.statusText}>{errorText}</Text> : null}
        {!loading &&
          !errorText &&
          categories.map((c) => (
            <Pressable
              key={c.key}
              style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
              onPress={() =>
                navigation.navigate("ProductList", { category: c.key, title: c.title })
              }
            >
              <Text style={styles.cardText}>{c.title}</Text>
            </Pressable>
          ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f3f4f6",
  },
  list: {
    padding: 14,
    gap: 12,
  },
  card: {
    backgroundColor: "#ffffff",
    borderWidth: 2,
    borderColor: "#cbd5e1",
    borderRadius: 8,
    paddingVertical: 18,
    alignItems: "center",
  },
  cardPressed: { opacity: 0.85 },
  cardText: {
    fontSize: 22,
    fontWeight: "700",
    color: "#3b82f6",
    letterSpacing: 1,
  },
  statusText: {
    textAlign: "center",
    color: "#475569",
    fontSize: 16,
    paddingVertical: 12,
  },
});

