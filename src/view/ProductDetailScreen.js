import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  Image,
  Pressable,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { getProductById } from "../api/api";
import {
  getProductImageSource,
  getRatingValue,
  getSalesOrReviewCount,
} from "../utils/productDisplay";

export default function ProductDetailScreen({ navigation, route, onAddToCart }) {
  const paramProduct = route?.params?.product;
  const productId = route?.params?.id ?? paramProduct?.id;

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorText, setErrorText] = useState("");

  useEffect(() => {
    if (productId == null) {
      setLoading(false);
      setErrorText("");
      setProduct(null);
      return;
    }

    let isMounted = true;

    async function load() {
      setLoading(true);
      setErrorText("");
      try {
        const data = await getProductById(productId);
        if (isMounted) {
          setProduct(data);
        }
      } catch (e) {
        if (isMounted) {
          setErrorText("商品详情加载失败，请稍后重试");
          setProduct(null);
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
  }, [productId]);

  useEffect(() => {
    const title =
      product?.title ?? paramProduct?.title ?? paramProduct?.namecn ?? paramProduct?.name ?? "产品详情";
    navigation.setOptions({ title });
  }, [navigation, product, paramProduct]);

  if (productId == null) {
    return (
      <View style={styles.centered}>
        <Text style={styles.emptyText}>未找到商品信息</Text>
        <Pressable style={styles.btn} onPress={() => navigation.goBack()}>
          <Text style={styles.btnText}>返回</Text>
        </Pressable>
      </View>
    );
  }

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#4b9fe3" />
        <Text style={styles.statusText}>加载中...</Text>
      </View>
    );
  }

  if (errorText || !product) {
    return (
      <View style={styles.centered}>
        <Text style={styles.emptyText}>{errorText || "未找到商品信息"}</Text>
        <Pressable style={styles.btn} onPress={() => navigation.goBack()}>
          <Text style={styles.btnText}>返回</Text>
        </Pressable>
      </View>
    );
  }

  const imageSource = getProductImageSource(product);

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        {imageSource ? (
          <Image source={imageSource} style={styles.heroImage} resizeMode="cover" />
        ) : (
          <View style={styles.heroImage} />
        )}

        <Text style={styles.title}>
          {product.title ?? product.namecn ?? product.name}
        </Text>

        <View style={styles.statsRow}>
          <Text style={styles.statsText}>销量：{getSalesOrReviewCount(product)}</Text>
          <Text style={styles.statsText}>评分：{getRatingValue(product)}</Text>
          <Text style={styles.statsText}>
            价格：￥{Number(product.price).toFixed(2)}
          </Text>
        </View>

        <View style={styles.actionsRow}>
          <Pressable
            style={({ pressed }) => [styles.smallBtn, pressed && styles.pressed]}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.smallBtnText}>返回</Text>
          </Pressable>
          <Pressable
            style={({ pressed }) => [styles.smallBtn, pressed && styles.pressed]}
            onPress={() => {
              onAddToCart?.(product);
              navigation.getParent()?.navigate("CartTab");
            }}
          >
            <Text style={styles.smallBtnText}>加入购物车</Text>
          </Pressable>
        </View>

        <Text style={styles.descLabel}>描述：</Text>
        <View style={styles.descBox}>
          <Text style={styles.descText}>{product.description ?? "暂无描述"}</Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f3f4f6" },
  centered: {
    flex: 1,
    backgroundColor: "#f3f4f6",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  content: { padding: 12, paddingBottom: 24 },
  heroImage: {
    width: "100%",
    height: 240,
    borderRadius: 10,
    backgroundColor: "#e5e7eb",
    borderWidth: 2,
    borderColor: "#cbd5e1",
  },
  title: { marginTop: 10, fontWeight: "800", fontSize: 16, color: "#111827" },
  statsRow: {
    marginTop: 10,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  statsText: { color: "#6b7280" },
  actionsRow: { marginTop: 14, flexDirection: "row", gap: 12 },
  smallBtn: {
    flex: 1,
    backgroundColor: "#4b9fe3",
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: "center",
  },
  smallBtnText: { color: "#0b2d4a", fontWeight: "800" },
  pressed: { opacity: 0.85 },
  descLabel: { marginTop: 14, fontWeight: "700", color: "#111827" },
  descBox: {
    marginTop: 8,
    borderWidth: 2,
    borderColor: "#cbd5e1",
    borderRadius: 10,
    backgroundColor: "#ffffff",
    padding: 10,
  },
  descText: { color: "#6b7280", lineHeight: 20 },
  emptyText: { color: "#64748b", fontSize: 16, marginBottom: 12, textAlign: "center" },
  statusText: { marginTop: 8, color: "#64748b", fontSize: 14 },
  btn: {
    backgroundColor: "#4b9fe3",
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 10,
  },
  btnText: { color: "#0b2d4a", fontWeight: "800" },
});
