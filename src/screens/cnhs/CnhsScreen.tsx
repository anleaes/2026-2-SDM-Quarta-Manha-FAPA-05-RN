import { Ionicons } from "@expo/vector-icons";
import { DrawerScreenProps } from "@react-navigation/drawer";
import { useFocusEffect } from "@react-navigation/native";
import { useCallback, useState } from "react";
import {
    ActivityIndicator,
    FlatList,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { fetchAPI } from "../../api/client";
import { DrawerParamList } from "../../navigation/DrawerNavigator";

type Props = DrawerScreenProps<DrawerParamList, "Cnhs">;

export type CNH = {
  id: number;
  client: number;
  number: string;
  category: string;
  expiration_date: string;
  document: string | null;
};

// Só o necessário do cliente para mostrar o nome
export type ClientOption = {
  id: number;
  name: string;
};

const CnhsScreen = ({ navigation }: Props) => {
  const [cnhs, setCnhs] = useState<CNH[]>([]);
  const [clients, setClients] = useState<ClientOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchCnhs = async () => {
    setLoading(true);
    const [resCnhs, resClients] = await Promise.all([
      fetchAPI("cnhs/"),
      fetchAPI("clientes/"),
    ]);
    if (resCnhs.ok && resClients.ok) {
      setCnhs(await resCnhs.json());
      setClients(await resClients.json());
    }
    setLoading(false);
  };

  useFocusEffect(
    useCallback(() => {
      fetchCnhs();
    }, []),
  );

  const handleDelete = async (id: number) => {
    setError("");
    const response = await fetchAPI(`cnhs/${id}/`, {
      method: "DELETE",
    });
    if (response.ok) {
      setCnhs((prev) => prev.filter((c) => c.id !== id));
    } else {
      const data = await response.json().catch(() => ({}));
      setError(data.detail ?? "Não foi possível excluir.");
    }
  };

  const getClientName = (id: number) => {
    return clients.find((c) => c.id === id)?.name ?? "-";
  };

  const renderItem = ({ item }: { item: CNH }) => (
    <View style={styles.card}>
      <Text style={styles.name}>{getClientName(item.client)}</Text>
      <Text style={styles.description}>Número: {item.number}</Text>
      <Text style={styles.description}>Categoria: {item.category}</Text>
      <Text style={styles.description}>Validade: {item.expiration_date}</Text>
      <Text style={styles.description}>
        {item.document ? "Documento anexado" : "Sem documento"}
      </Text>
      <View style={styles.row}>
        <TouchableOpacity
          style={styles.editButton}
          onPress={() => navigation.navigate("EditCnh", { cnh: item })}
        >
          <Text style={styles.editText}>Editar</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => handleDelete(item.id)}
        >
          <Text style={styles.editText}>Excluir</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>CNHs</Text>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {loading ? (
        <ActivityIndicator size="large" color="#4B7BE5" />
      ) : (
        <FlatList
          data={cnhs}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          contentContainerStyle={{ paddingBottom: 20 }}
        />
      )}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate("CreateCnh")}
      >
        <Ionicons name="add" size={28} color="#fff" />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 12,
    color: "#333",
    alignSelf: "center",
  },
  card: {
    backgroundColor: "#f0f4ff",
    padding: 16,
    borderRadius: 10,
    marginBottom: 12,
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
  },
  name: {
    fontSize: 18,
    fontWeight: "600",
    color: "#222",
  },
  description: {
    fontSize: 14,
    color: "#666",
    marginTop: 4,
  },
  row: {
    flexDirection: "row",
    marginTop: 8,
    alignSelf: "flex-end",
  },
  editButton: {
    backgroundColor: "#4B7BE5",
    padding: 8,
    borderRadius: 6,
    marginRight: 8,
  },
  deleteButton: {
    backgroundColor: "#E54848",
    padding: 8,
    borderRadius: 6,
  },
  editText: {
    color: "#fff",
    fontWeight: "500",
  },
  error: {
    color: "#E54848",
    marginBottom: 12,
    alignSelf: "center",
  },
  fab: {
    position: "absolute",
    right: 20,
    bottom: 20,
    backgroundColor: "#0D47A1",
    borderRadius: 28,
    padding: 14,
    elevation: 4,
  },
});

export default CnhsScreen;
