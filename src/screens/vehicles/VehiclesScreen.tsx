import { Ionicons } from "@expo/vector-icons";
import { DrawerScreenProps } from "@react-navigation/drawer";
import { useFocusEffect } from "@react-navigation/native";
import { useCallback, useState } from "react";
import {
    ActivityIndicator,
    FlatList,
    Image,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { fetchAPI } from "../../api/client";
import { DrawerParamList } from "../../navigation/DrawerNavigator";
import { VehicleModel } from "../vehicleModels/VehicleModelsScreen";

type Props = DrawerScreenProps<DrawerParamList, "Vehicles">;

export type Vehicle = {
  id: number;
  vehicle_model: number;
  plate: string;
  renavam: string;
  year: number;
  color: string;
  current_km: number;
  photo: string | null;
  is_active: boolean;
};

const VehiclesScreen = ({ navigation }: Props) => {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [vehicleModels, setVehicleModels] = useState<VehicleModel[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchVehicles = async () => {
    setLoading(true);
    const [resVehicles, resModels] = await Promise.all([
      fetchAPI("veiculos/"),
      fetchAPI("modelos/"),
    ]);
    if (resVehicles.ok && resModels.ok) {
      setVehicles(await resVehicles.json());
      setVehicleModels(await resModels.json());
    }
    setLoading(false);
  };

  useFocusEffect(
    useCallback(() => {
      fetchVehicles();
    }, []),
  );

  const handleDelete = async (id: number) => {
    setError("");
    const response = await fetchAPI(`veiculos/${id}/`, {
      method: "DELETE",
    });
    if (response.ok) {
      setVehicles((prev) => prev.filter((v) => v.id !== id));
    } else {
      const data = await response.json().catch(() => ({}));
      setError(data.detail ?? "Não foi possível excluir.");
    }
  };

  const getModelName = (id: number) => {
    return vehicleModels.find((m) => m.id === id)?.name ?? "-";
  };

  const renderItem = ({ item }: { item: Vehicle }) => (
    <View style={styles.card}>
      {item.photo ? (
        <Image source={{ uri: item.photo }} style={styles.photo} />
      ) : null}
      <Text style={styles.name}>
        {getModelName(item.vehicle_model)} - {item.plate}
      </Text>
      <Text style={styles.description}>
        Ano: {item.year} | Cor: {item.color}
      </Text>
      <Text style={styles.description}>Renavam: {item.renavam}</Text>
      <Text style={styles.description}>
        Quilometragem: {item.current_km} km
      </Text>
      <Text style={styles.description}>
        {item.is_active ? "Ativo" : "Inativo"}
      </Text>
      <View style={styles.row}>
        <TouchableOpacity
          style={styles.editButton}
          onPress={() => navigation.navigate("EditVehicle", { vehicle: item })}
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
      <Text style={styles.title}>Veículos</Text>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {loading ? (
        <ActivityIndicator size="large" color="#4B7BE5" />
      ) : (
        <FlatList
          data={vehicles}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          contentContainerStyle={{ paddingBottom: 20 }}
        />
      )}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate("CreateVehicle")}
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
  photo: {
    width: "100%",
    height: 160,
    borderRadius: 8,
    marginBottom: 8,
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

export default VehiclesScreen;
