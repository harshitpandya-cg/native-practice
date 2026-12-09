import { useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  TextInput,
  Alert,
  RefreshControl
} from "react-native";
import { useRouter, useFocusEffect } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function History() {
  const router = useRouter();

  const [history, setHistory] = useState([]);
  const [search, setSearch] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  useFocusEffect(
    useCallback(() => {
      loadHistory();
    }, [])
  );

  const loadHistory = async () => {
    try {
      const storedHistory = await AsyncStorage.getItem("scanHistory");

      const savedHistory = storedHistory
        ? JSON.parse(storedHistory)
        : [];

      setHistory(savedHistory);
    } catch (error) {
      Alert.alert("Error", "Unable to load scan history.");
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadHistory();
    setRefreshing(false);
  };

  const deleteScan = (id) => {
    Alert.alert(
      "Delete Scan",
      "Are you sure you want to delete this QR scan?",
      [
        {
          text: "Cancel",
          style: "cancel"
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              const updatedHistory = history.filter(
                (item) => item.id !== id
              );

              await AsyncStorage.setItem(
                "scanHistory",
                JSON.stringify(updatedHistory)
              );

              setHistory(updatedHistory);

              Alert.alert("Deleted", "Scan history record deleted.");
            } catch (error) {
              Alert.alert("Error", "Unable to delete scan.");
            }
          }
        }
      ]
    );
  };

  const clearAllHistory = () => {
    if (history.length === 0) {
      Alert.alert("History Empty", "There are no scans to delete.");
      return;
    }

    Alert.alert(
      "Clear All History",
      "Are you sure you want to delete all scanned QR codes?",
      [
        {
          text: "Cancel",
          style: "cancel"
        },
        {
          text: "Clear All",
          style: "destructive",
          onPress: async () => {
            try {
              await AsyncStorage.removeItem("scanHistory");

              setHistory([]);

              Alert.alert("Success", "All scan history has been cleared.");
            } catch (error) {
              Alert.alert("Error", "Unable to clear scan history.");
            }
          }
        }
      ]
    );
  };

  const getIcon = (type) => {
    switch (type) {
      case "URL":
        return "🌐";

      case "EMAIL":
        return "📧";

      case "PHONE":
        return "📞";

      default:
        return "📝";
    }
  };

  const filteredHistory = history.filter((item) => {
    const query = search.toLowerCase();

    return (
      item.content.toLowerCase().includes(query) ||
      item.type.toLowerCase().includes(query)
    );
  });

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.8}
      onPress={() => {
        router.push({
          pathname: "/result",
          params: {
            id: item.id
          }
        });
      }}
    >
      <View style={styles.cardTop}>
        <View style={styles.info}>
          <Text style={styles.icon}>
            {getIcon(item.type)}
          </Text>

          <View style={styles.textContainer}>
            <Text style={styles.type}>
              {item.type}
            </Text>

            <Text
              style={styles.content}
              numberOfLines={2}
            >
              {item.content}
            </Text>
          </View>
        </View>

        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => deleteScan(item.id)}
        >
          <Text style={styles.deleteText}>
            Delete
          </Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.date}>
        {new Date(item.scannedAt).toLocaleString()}
      </Text>

      <Text style={styles.viewDetails}>
        Tap to view details →
      </Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>
        Scan History
      </Text>

      <Text style={styles.subtitle}>
        View and manage your previously scanned QR codes.
      </Text>

      <View style={styles.summary}>
        <Text style={styles.summaryLabel}>
          Total Scans
        </Text>

        <Text style={styles.summaryCount}>
          {history.length}
        </Text>
      </View>

      <TextInput
        style={styles.searchInput}
        placeholder="Search QR content or type..."
        value={search}
        onChangeText={setSearch}
        autoCapitalize="none"
      />

      <View style={styles.listHeader}>
        <Text style={styles.listTitle}>
          Your Scans
        </Text>

        <TouchableOpacity
          onPress={clearAllHistory}
        >
          <Text style={styles.clearText}>
            Clear All
          </Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={filteredHistory}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
          />
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>
              {history.length === 0 ? "📭" : "🔍"}
            </Text>

            <Text style={styles.emptyTitle}>
              {history.length === 0
                ? "No Scan History"
                : "No Matching Results"}
            </Text>

            <Text style={styles.emptyText}>
              {history.length === 0
                ? "Your scanned QR codes will appear here."
                : "Try searching with another keyword."}
            </Text>

            {history.length === 0 && (
              <TouchableOpacity
                style={styles.scanButton}
                onPress={() => router.push("/scanner")}
              >
                <Text style={styles.scanButtonText}>
                  Start Scanning
                </Text>
              </TouchableOpacity>
            )}
          </View>
        }
      />

      <TouchableOpacity
        style={styles.backButton}
        onPress={() => router.replace("/Home")}
      >
        <Text style={styles.backText}>
          Back to Home
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f3f4f6",
    padding: 20,
    paddingTop: 45
  },

  heading: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#111827"
  },

  subtitle: {
    color: "#6b7280",
    marginTop: 7,
    marginBottom: 20,
    lineHeight: 21
  },

  summary: {
    backgroundColor: "#2563eb",
    padding: 18,
    borderRadius: 14,
    marginBottom: 18
  },

  summaryLabel: {
    color: "white",
    fontSize: 15
  },

  summaryCount: {
    color: "white",
    fontSize: 30,
    fontWeight: "bold",
    marginTop: 5
  },

  searchInput: {
    backgroundColor: "white",
    padding: 14,
    borderRadius: 10,
    fontSize: 15,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#e5e7eb"
  },

  listHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14
  },

  listTitle: {
    fontSize: 19,
    fontWeight: "bold",
    color: "#111827"
  },

  clearText: {
    color: "#dc2626",
    fontWeight: "bold"
  },

  list: {
    paddingBottom: 15,
    flexGrow: 1
  },

  card: {
    backgroundColor: "white",
    padding: 16,
    borderRadius: 14,
    marginBottom: 13,
    elevation: 2
  },

  cardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start"
  },

  info: {
    flex: 1,
    flexDirection: "row",
    alignItems: "flex-start",
    marginRight: 8
  },

  icon: {
    fontSize: 25,
    marginRight: 12
  },

  textContainer: {
    flex: 1
  },

  type: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#2563eb",
    marginBottom: 5
  },

  content: {
    fontSize: 14,
    color: "#374151",
    lineHeight: 20
  },

  deleteButton: {
    backgroundColor: "#fee2e2",
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 7
  },

  deleteText: {
    color: "#dc2626",
    fontSize: 12,
    fontWeight: "bold"
  },

  date: {
    fontSize: 12,
    color: "#9ca3af",
    marginTop: 14
  },

  viewDetails: {
    color: "#2563eb",
    fontSize: 13,
    fontWeight: "600",
    marginTop: 9
  },

  empty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 25
  },

  emptyIcon: {
    fontSize: 48,
    marginBottom: 15
  },

  emptyTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#111827"
  },

  emptyText: {
    color: "#6b7280",
    textAlign: "center",
    marginTop: 8,
    lineHeight: 22
  },

  scanButton: {
    backgroundColor: "#2563eb",
    padding: 13,
    borderRadius: 9,
    marginTop: 20
  },

  scanButtonText: {
    color: "white",
    fontWeight: "bold"
  },

  backButton: {
    backgroundColor: "#111827",
    padding: 14,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 10
  },

  backText: {
    color: "white",
    fontWeight: "bold"
  }
});