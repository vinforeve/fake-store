import { StatusBar } from "expo-status-bar";
import React, { useLayoutEffect, useMemo, useState } from "react";
import {
  NavigationContainer,
  useNavigation,
  useNavigationState,
} from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import CategoriesScreen from "./view/CategoriesScreen";
import ProductListScreen from "./view/ProductListScreen";
import ProductDetailScreen from "./view/ProductDetailScreen";
import CartScreen from "./view/CartScreen";
import OrdersScreen from "./view/OrdersScreen";
import ProfileScreen from "./view/ProfileScreen";
import { Ionicons } from "@expo/vector-icons";

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

/** Home 内嵌 Stack 里，只有这些路由显示底部 Tab；其余路由默认隐藏，新增页面不用再来改逻辑 */
const HOME_STACK_SHOW_TAB_BAR = new Set(["Categories"]);

function ShopStack({ onAddToCart }) {
  return (
    <Stack.Navigator
      initialRouteName="Categories"
      screenOptions={{
        headerStyle: { backgroundColor: "#4b9fe3" },
        headerTitleStyle: { color: "#ffffff", fontWeight: "800" },
        headerTintColor: "#ffffff",
        headerTitleAlign: "center",
        contentStyle: { backgroundColor: "#f3f4f6" },
      }}
    >
      <Stack.Screen
        name="Categories"
        component={CategoriesScreen}
        options={{ title: "类别" }}
      />
      <Stack.Screen
        name="ProductList"
        component={ProductListScreen}
        options={({ route }) => ({ title: route?.params?.title ?? "商品列表" })}
        initialParams={{ category: "electronics", title: "电子" }}
      />
      <Stack.Screen name="ProductDetail" options={{ title: "产品详情" }}>
        {(props) => <ProductDetailScreen {...props} onAddToCart={onAddToCart} />}
      </Stack.Screen>
    </Stack.Navigator>
  );
}

function HomeTabContent({ onAddToCart }) {
  const navigation = useNavigation();

  const nestedRouteName = useNavigationState((state) => {
    const home = state?.routes?.find((r) => r.name === "HomeTab");
    const stackState = home?.state;
    if (!stackState?.routes?.length) {
      return "Categories";
    }
    const idx = stackState.index ?? 0;
    return stackState.routes[idx]?.name ?? "Categories";
  });

  useLayoutEffect(() => {
    const showTab = HOME_STACK_SHOW_TAB_BAR.has(nestedRouteName);
    navigation.setOptions({
      tabBarStyle: showTab
        ? { backgroundColor: "#ffffff" }
        : { display: "none", height: 0 },
    });
  }, [navigation, nestedRouteName]);

  return <ShopStack onAddToCart={onAddToCart} />;
}

export default function App() {
  const [cartItems, setCartItems] = useState([]);

  const handleAddToCart = (product) => {
    const productExists = cartItems.find((item) => item.id === product.id);
    if (productExists) {
      setCartItems(
        cartItems.map((item) =>
          item.id === product.id
            ? { ...productExists, quantity: productExists.quantity + 1 }
            : item
        )
      );
    } else {
      setCartItems([...cartItems, { ...product, quantity: 1 }]);
    }
  };

  const handleRemoveFromCart = (product) => {
    const productExists = cartItems.find((item) => item.id === product.id);
    if (productExists.quantity > 1) {
      setCartItems(
        cartItems.map((item) =>
          item.id === product.id
            ? { ...productExists, quantity: productExists.quantity - 1 }
            : item
        )
      );
    } else {
      setCartItems(cartItems.filter((item) => item.id !== product.id));
    }
  };

  const handleClearCart = () => {
    setCartItems([]);
  };

  const cartBadgeCount = useMemo(() => {
    const total = cartItems.reduce((sum, item) => sum + (item.quantity ?? 0), 0);
    return total > 0 ? total : undefined;
  }, [cartItems]);

  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerStyle: { backgroundColor: "#4b9fe3" },
          headerTitleStyle: { color: "#ffffff", fontWeight: "800" },
          headerTintColor: "#ffffff",
          headerTitleAlign: "center",
          tabBarActiveTintColor: "#2563eb",
          tabBarInactiveTintColor: "#6b7280",
          tabBarStyle: { backgroundColor: "#ffffff" },
          tabBarIcon: ({ color, size }) => {
            const name =
              route.name === "HomeTab"
                ? "home"
                : route.name === "CartTab"
                  ? "cart"
                  : route.name === "OrdersTab"
                    ? "gift"
                    : "person";
            return <Ionicons name={name} size={size} color={color} />;
          },
        })}
      >
        <Tab.Screen name="HomeTab" options={{ title: "Home", headerShown: false }}>
          {() => <HomeTabContent onAddToCart={handleAddToCart} />}
        </Tab.Screen>

        <Tab.Screen
          name="CartTab"
          options={{ title: "MyCart", tabBarBadge: cartBadgeCount }}
        >
          {() => (
            <CartScreen
              cartItems={cartItems}
              onAdd={handleAddToCart}
              onRemove={handleRemoveFromCart}
              onClearCart={handleClearCart}
            />
          )}
        </Tab.Screen>

        <Tab.Screen
          name="OrdersTab"
          component={OrdersScreen}
          options={{ title: "MyOrders" }}
        />

        <Tab.Screen
          name="ProfileTab"
          component={ProfileScreen}
          options={{ title: "MyProfile" }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}

