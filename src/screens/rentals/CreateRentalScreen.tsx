import { Picker } from "@react-native-picker/picker";
import { DrawerScreenProps } from "@react-navigation/drawer";
import { useFocusEffect } from "@react-navigation/native";
import * as DocumentPicker from "expo-document-picker";
import { useCallback, useState } from "react";
import {
    ActivityIndicator,
    Button,
    ScrollView,
    StyleSheet,
    Text,
} from "react-native";
import { fetchAPI } from "../../api/client";
import { DrawerParamList } from "../../navigation/DrawerNavigator";
import { Client } from "../clients/ClientsScreen";
import { Employee } from "../employees/EmployeesScreen";
import { Reservation } from "../reservations/ReservationsScreen";
import { Vehicle } from "../vehicles/VehiclesScreen";
import { Rental } from "./RentalsScreen";

type Props = DrawerScreenProps<DrawerParamList, "CreateRental">;

const CreateRentalScreen = ({ navigation }: Props) => {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [reservation, setReservation] = useState("");
  const [openedBy, setOpenedBy] = useState("");
  const [contract, setContract] =
    useState<DocumentPicker.DocumentPickerAsset | null>(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const fetchOptions = async () => {
    const [resRentals, resReservations, resClients, resVehicles, resEmployees] =
      await Promise.all([
        fetchAPI("locacoes/"),
        fetchAPI("reservas/"),
        fetchAPI("clientes/"),
        fetchAPI("veiculos/"),
        fetchAPI("funcionarios/"),
      ]);
    if (resRentals.ok && resReservations.ok) {
      const rentals: Rental[] = await resRentals.json();
      const data: Reservation[] = await resReservations.json();
      const used = rentals.map((r) => r.reservation);
      setReservations(
        data.filter((r) => r.status === "CONFIRMADA" && !used.includes(r.id)),
      );
    }
    if (resClients.ok) {
      setClients(await resClients.json());
    }
    if (resVehicles.ok) {
      setVehicles(await resVehicles.json());
    }
    if (resEmployees.ok) {
      const data: Employee[] = await resEmployees.json();
      setEmployees(data.filter((e) => e.isactive));
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchOptions();
      setReservation("");
      setOpenedBy("");
      setContract(null);
      setError("");
      setSaving(false);
    }, []),
  );

  const getReservationLabel = (item: Reservation) => {
    const client = clients.find((c) => c.id === item.client);
    const vehicle = vehicles.find((v) => v.id === item.vehicle);
    return `#${item.id} - ${client?.name ?? "-"} (${vehicle?.plate ?? "-"})`;
  };

  const pickContract = async () => {
    const result = await DocumentPicker.getDocumentAsync({
      type: ["application/pdf", "image/*"],
    });
    if (!result.canceled) {
      setContract(result.assets[0]);
    }
  };

  const handleSave = async () => {
    if (!reservation || !openedBy) {
      setError("Selecione a reserva e o funcionário.");
      return;
    }
    setSaving(true);
    setError("");

    const formData = new FormData();
    formData.append("reservation", reservation);
    formData.append("opened_by", openedBy);
    if (contract?.file) {
      formData.append("contract", contract.file);
    } else if (contract) {
      formData.append("contract", {
        uri: contract.uri,
        name: contract.name,
        type: contract.mimeType ?? "application/octet-stream",
      } as any);
    }

    const response = await fetchAPI("locacoes/", {
      method: "POST",
      body: formData,
    });
    setSaving(false);
    if (response.ok) {
      navigation.navigate("Rentals");
    } else {
      const data = await response.json().catch(() => ({}));
      const first = Object.values(data)[0];
      setError(
        Array.isArray(first)
          ? String(first[0])
          : "Não foi possível salvar. Confira os campos.",
      );
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Nova Locação</Text>

      <Text style={styles.label}>Reserva</Text>
      <Picker
        selectedValue={reservation}
        onValueChange={(value) => setReservation(value)}
        style={styles.input}
      >
        <Picker.Item label="Selecione uma reserva" value="" />
        {reservations.map((r) => (
          <Picker.Item
            key={r.id}
            label={getReservationLabel(r)}
            value={r.id.toString()}
          />
        ))}
      </Picker>

      <Text style={styles.label}>Aberta por</Text>
      <Picker
        selectedValue={openedBy}
        onValueChange={(value) => setOpenedBy(value)}
        style={styles.input}
      >
        <Picker.Item label="Selecione um funcionário" value="" />
        {employees.map((e) => (
          <Picker.Item key={e.id} label={e.name} value={e.id.toString()} />
        ))}
      </Picker>

      <Text style={styles.label}>Contrato (opcional)</Text>
      <Button title="Escolher arquivo" onPress={pickContract} />
      <Text style={styles.fileName}>
        {contract ? contract.name : "Nenhum arquivo selecionado"}
      </Text>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      {saving ? (
        <ActivityIndicator size="large" color="#4B7BE5" />
      ) : (
        <Button title="Salvar" onPress={handleSave} color="#4B7BE5" />
      )}
      <Button title="Voltar" onPress={() => navigation.navigate("Rentals")} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 16,
    backgroundColor: "#fff",
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 12,
    alignSelf: "center",
  },
  label: {
    fontWeight: "600",
    marginTop: 12,
    marginBottom: 4,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 10,
  },
  fileName: {
    color: "#666",
    marginTop: 4,
    marginBottom: 12,
  },
  error: {
    color: "#E54848",
    marginTop: 12,
    marginBottom: 12,
  },
});

export default CreateRentalScreen;