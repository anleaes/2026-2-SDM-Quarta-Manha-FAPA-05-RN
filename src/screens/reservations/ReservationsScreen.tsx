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
import { Client } from "../clients/ClientsScreen";
import { formatMoney, Protection } from "../protections/ProtectionsScreen";
import { Vehicle } from "../vehicles/VehiclesScreen";

type Props = DrawerScreenProps<DrawerParamList, "Reservations">;

export type Reservation = {
  id: number;
  client: number;
  vehicle: number;
  employee: number;
  protection: number;
  created_at: string;
  expected_pickup: string;
  expected_return: string;
  status: string;
  notes: string;
  contracted_daily_rate: string;
  contracted_protection_rate: string;
  contracted_deductible: string;
  estimated_total: string;
};

export const formatDateTime = (value: string) =>
  new Date(value).toLocaleString("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  });

const ReservationsScreen = ({ navigation }: Props) => {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [protections, setProtections] = useState<Protection[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchReservations = async () => {
    setLoading(true);
    const [resReservations, resClients, resVehicles, resProtections] =
      await Promise.all([
        fetchAPI("reservas/"),
        fetchAPI("clientes/"),
        fetchAPI("veiculos/"),
        fetchAPI("protecoes/"),
      ]);
    if (
      resReservations.ok &&
      resClients.ok &&
      resVehicles.ok &&
      resProtections.ok
    ) {
      setReservations(await resReservations.json());
      setClients(await resClients.json());
      setVehicles(await resVehicles.json());
      setProtections(await resProtections.json());
    }
    setLoading(false);
  };

  useFocusEffect(
    useCallback(() => {
      fetchReservations();
    }, []),
  );

  const handleDelete = async (id: number) => {
    setError("");
    const response = await fetchAPI(`reservas/${id}/`, {
      method: "DELETE",
    });
    if (response.ok) {
      setReservations((prev) => prev.filter((r) => r.id !== id));
    } else {
      const data = await response.json().catch(() => ({}));
      setError(data.detail ?? "Não foi possível excluir.");
    }
  };

  const getClientName = (id: number) =>
    clients.find((c) => c.id === id)?.name ?? "-";

  const getVehiclePlate = (id: number) =>
    vehicles.find((v) => v.id === id)?.plate ?? "-";

  const getProtectionName = (id: number) =>
    protections.find((p) => p.id === id)?.name ?? "-";

  const renderItem = ({ item }: { item: Reservation }) => (
    <View style={styles.card}>
      <Text style={styles.name}>
        Reserva #{item.id} - {getClientName(item.client)}
      </Text>
      <Text style={styles.description}>
        Veículo: {getVehiclePlate(item.vehicle)}
      </Text>
      <Text style={styles.description}>
        Proteção: {getProtectionName(item.protection)}
      </Text>
      <Text style={styles.description}>
        Retirada: {formatDateTime(item.expected_pickup)}
      </Text>
      <Text style={styles.description}>
        Devolução: {formatDateTime(item.expected_return)}
      </Text>
      {item.notes ? (
        <Text style={styles.description}>Obs.: {item.notes}</Text>
      ) : null}
      <Text style={styles.status}>Situação: {item.status}</Text>
      <Text style={styles.total}>
        Total estimado: {formatMoney(item.estimated_total)}
      </Text>
      <View style={styles.row}>
        <TouchableOpacity
          style={styles.editButton}
          onPress={() =>
            navigation.navigate("EditReservation", { reservation: item })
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
      <Text style={styles.title}>Reservas</Text>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {loading ? (
        <ActivityIndicator size="large" color="#4B7BE5" />
      ) : (
        <FlatList
          data={reservations}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          contentContainerStyle={{ paddingBottom: 20 }}
        />
      )}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate("CreateReservation")}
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
  status: {
    fontSize: 14,
    color: "#0D47A1",
    fontWeight: "600",
    marginTop: 4,
  },
  total: {
    fontSize: 15,
    color: "#2E7D32",
    fontWeight: "600",
    marginTop: 6,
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

export default ReservationsScreen;