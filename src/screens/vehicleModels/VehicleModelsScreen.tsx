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
import { Brand } from "../brands/BrandsScreen";
import { Category } from "../categories/CategoriesScreen";

type Props = DrawerScreenProps<DrawerParamList, "VehicleModels">;

export type VehicleModel = {
  id: number;
  brand: number;
  category: number;
  name: string;
  engine: string;
  transmission: string;
  seats: number;
  average_km_per_liter: string;
  is_active: boolean;
};

const VehicleModelsScreen = ({ navigation }: Props) => {
  const [vehicleModels, setVehicleModels] = useState<VehicleModel[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const fetchVehicleModels = async () => {
    setLoading(true);
    const [resModels, resBrands, resCategories] = await Promise.all([
      fetchAPI("modelos/"),
      fetchAPI("marcas/"),
      fetchAPI("categorias/"),
    ]);
    if (resModels.ok && resBrands.ok && resCategories.ok) {
      setVehicleModels(await resModels.json());
      setBrands(await resBrands.json());
      setCategories(await resCategories.json());
    }
    setLoading(false);
  };

  useFocusEffect(
    useCallback(() => {
      fetchVehicleModels();
    }, []),
  );

  const handleDelete = async (id: number) => {
    setError("");
    const response = await fetchAPI(`modelos/${id}/`, {
      method: "DELETE",
    });
    if (response.ok) {
      setVehicleModels((prev) => prev.filter((m) => m.id !== id));
    } else {
      const data = await response.json().catch(() => ({}));
      setError(data.detail ?? "Não foi possível excluir.");
    }
  };

  const getBrandName = (id: number) => {
    return brands.find((b) => b.id === id)?.name ?? "-";
  };

  const getCategoryName = (id: number) => {
    return categories.find((c) => c.id === id)?.name ?? "-";
  };

  const renderItem = ({ item }: { item: VehicleModel }) => (
    <View style={styles.card}>
      <Text style={styles.name}>
        {getBrandName(item.brand)} {item.name}
      </Text>
      <Text style={styles.description}>
        Categoria: {getCategoryName(item.category)}
      </Text>
      <Text style={styles.description}>
        Motor: {item.engine} | Câmbio: {item.transmission}
      </Text>
      <Text style={styles.description}>
        {item.seats} lugares | {item.average_km_per_liter} km/l
      </Text>
      <Text style={styles.description}>
        {item.is_active ? "Ativo" : "Inativo"}
      </Text>
      <View style={styles.row}>
        <TouchableOpacity
          style={styles.editButton}
          onPress={() =>
            navigation.navigate("EditVehicleModel", { vehicleModel: item })
          }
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
      <Text style={styles.title}>Modelos de Veículos</Text>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {loading ? (
        <ActivityIndicator size="large" color="#4B7BE5" />
      ) : (
        <FlatList
          data={vehicleModels}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          contentContainerStyle={{ paddingBottom: 20 }}
        />
      )}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate("CreateVehicleModel")}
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
  fab: {
    position: "absolute",
    right: 20,
    bottom: 20,
    backgroundColor: "#0D47A1",
    borderRadius: 28,
    padding: 14,
    elevation: 4,
  },
  error: {
    color: "#E54848",
    marginBottom: 12,
    alignSelf: "center",
  },
});

export default VehicleModelsScreen;
