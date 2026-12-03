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
import { Employee } from "../employees/EmployeesScreen";
import { formatMoney } from "../protections/ProtectionsScreen";
import {
    formatDateTime,
    Reservation,
} from "../reservations/ReservationsScreen";
import { Vehicle } from "../vehicles/VehiclesScreen";

type Props = DrawerScreenProps<DrawerParamList, "Rentals">;

export type Rental = {
  id: number;
  pickup_date: string;
  return_date: string | null;
  gas_fee: string;
  damage_fee: string;
  fees_justification: string;
  final_cost: string | null;
  status: string;
  contract: string | null;
  opened_by: number;
  closed_by: number | null;
  reservation: number;
};

export const RENTAL_STATUS: Record<string, string> = {
  CON: "Aberta",
  ATE: "Encerrada",
  CAN: "Cancelada",
};

const RentalsScreen = ({ navigation }: Props) => {
  const [rentals, setRentals] = useState<Rental[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchRentals = async () => {
    setLoading(true);
    const [resRentals, resReservations, resClients, resVehicles, resEmployees] =
      await Promise.all([
        fetchAPI("locacoes/"),
        fetchAPI("reservas/"),
        fetchAPI("clientes/"),
        fetchAPI("veiculos/"),
        fetchAPI("funcionarios/"),
      ]);
    if (
      resRentals.ok &&
      resReservations.ok &&
      resClients.ok &&
      resVehicles.ok &&
      resEmployees.ok
    ) {
      setRentals(await resRentals.json());
      setReservations(await resReservations.json());
      setClients(await resClients.json());
      setVehicles(await resVehicles.json());
      setEmployees(await resEmployees.json());
    }
    setLoading(false);
  };

  useFocusEffect(
    useCallback(() => {
      fetchRentals();
    }, []),
  );

  const handleDelete = async (id: number) => {
    setError("");
    const response = await fetchAPI(`locacoes/${id}/`, {
      method: "DELETE",
    });
    if (response.ok) {
      setRentals((prev) => prev.filter((r) => r.id !== id));
    } else {
      const data = await response.json().catch(() => ({}));
      setError(data.detail ?? "Não foi possível excluir.");
    }
  };

  const getReservationLabel = (id: number) => {
    const reservation = reservations.find((r) => r.id === id);
    if (!reservation) {
      return `#${id}`;
    }
    const client = clients.find((c) => c.id === reservation.client);
    const vehicle = vehicles.find((v) => v.id === reservation.vehicle);
    return `#${id} - ${client?.name ?? "-"} (${vehicle?.plate ?? "-"})`;
  };

  const getEmployeeName = (id: number | null) =>
    employees.find((e) => e.id === id)?.name ?? "-";

  const renderItem = ({ item }: { item: Rental }) => (
    <View style={styles.card}>
      <Text style={styles.name}>Locação #{item.id}</Text>
      <Text style={styles.description}>
        Reserva: {getReservationLabel(item.reservation)}
      </Text>
      <Text style={styles.description}>
        Aberta por: {getEmployeeName(item.opened_by)}
      </Text>
      <Text style={styles.description}>
        Retirada: {formatDateTime(item.pickup_date)}
      </Text>
      {item.return_date ? (
        <Text style={styles.description}>
          Devolução: {formatDateTime(item.return_date)}
        </Text>
      ) : null}
      {item.closed_by ? (
        <Text style={styles.description}>
          Encerrada por: {getEmployeeName(item.closed_by)}
        </Text>
      ) : null}
      <Text style={styles.description}>
        Combustível: {formatMoney(item.gas_fee)} | Avarias:{" "}
        {formatMoney(item.damage_fee)}
      </Text>
      {item.fees_justification ? (
        <Text style={styles.description}>
          Justificativa: {item.fees_justification}
        </Text>
      ) : null}
      <Text style={styles.description}>
        {item.contract ? "Contrato anexado" : "Sem contrato"}
      </Text>
      <Text style={styles.status}>
        Situação: {RENTAL_STATUS[item.status] ?? item.status}
      </Text>
      {item.final_cost ? (
        <Text style={styles.total}>
          Valor final: {formatMoney(item.final_cost)}
        </Text>
      ) : null}
      <View style={styles.row}>
        <TouchableOpacity
          style={styles.editButton}
          onPress={() => navigation.navigate("EditRental", { rental: item })}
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
      <Text style={styles.title}>Locações</Text>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {loading ? (
        <ActivityIndicator size="large" color="#4B7BE5" />
      ) : (
        <FlatList
          data={rentals}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          contentContainerStyle={{ paddingBottom: 20 }}
        />
      )}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate("CreateRental")}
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

export default RentalsScreen;