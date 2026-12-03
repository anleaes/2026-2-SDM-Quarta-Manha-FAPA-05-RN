import { Picker } from "@react-native-picker/picker";
import { DrawerScreenProps } from "@react-navigation/drawer";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Button,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
} from "react-native";
import { fetchAPI } from "../../api/client";
import { DrawerParamList } from "../../navigation/DrawerNavigator";
import { Client } from "../clients/ClientsScreen";
import { Employee } from "../employees/EmployeesScreen";
import { Protection } from "../protections/ProtectionsScreen";
import { Vehicle } from "../vehicles/VehiclesScreen";
import { toApiDateTime } from "./CreateReservationScreen";

type Props = DrawerScreenProps<DrawerParamList, "EditReservation">;

const toFormDateTime = (value: string) => {
  const date = new Date(value);
  const pad = (n: number) => n.toString().padStart(2, "0");
  const day = pad(date.getDate());
  const month = pad(date.getMonth() + 1);
  const year = date.getFullYear();
  const hours = pad(date.getHours());
  const minutes = pad(date.getMinutes());
  return `${day}/${month}/${year} ${hours}:${minutes}`;
};

const EditReservationScreen = ({ route, navigation }: Props) => {
  const { reservation } = route.params;

  const [clients, setClients] = useState<Client[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [protections, setProtections] = useState<Protection[]>([]);
  const [client, setClient] = useState("");
  const [vehicle, setVehicle] = useState("");
  const [employee, setEmployee] = useState("");
  const [protection, setProtection] = useState("");
  const [expectedPickup, setExpectedPickup] = useState("");
  const [expectedReturn, setExpectedReturn] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const fetchOptions = async () => {
    const [resClients, resVehicles, resEmployees, resProtections] =
      await Promise.all([
        fetchAPI("clientes/"),
        fetchAPI("veiculos/"),
        fetchAPI("funcionarios/"),
        fetchAPI("protecoes/"),
      ]);
    if (resClients.ok) {
      const data: Client[] = await resClients.json();
      setClients(
        data.filter((c) => c.is_active || c.id === reservation.client),
      );
    }
    if (resVehicles.ok) {
      const data: Vehicle[] = await resVehicles.json();
      setVehicles(
        data.filter((v) => v.is_active || v.id === reservation.vehicle),
      );
    }
    if (resEmployees.ok) {
      const data: Employee[] = await resEmployees.json();
      setEmployees(
        data.filter((e) => e.isactive || e.id === reservation.employee),
      );
    }
    if (resProtections.ok) {
      const data: Protection[] = await resProtections.json();
      setProtections(
        data.filter((p) => p.is_active || p.id === reservation.protection),
      );
    }
  };

  useEffect(() => {
    fetchOptions();
    setClient(reservation.client.toString());
    setVehicle(reservation.vehicle.toString());
    setEmployee(reservation.employee.toString());
    setProtection(reservation.protection.toString());
    setExpectedPickup(toFormDateTime(reservation.expected_pickup));
    setExpectedReturn(toFormDateTime(reservation.expected_return));
    setNotes(reservation.notes);
    setError("");
    setSaving(false);
  }, [reservation]);

  const handleSave = async () => {
    if (!client || !vehicle || !employee || !protection) {
      setError("Selecione cliente, veículo, funcionário e proteção.");
      return;
    }
    setSaving(true);
    setError("");
    const response = await fetchAPI(`reservas/${reservation.id}/`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        client: Number(client),
        vehicle: Number(vehicle),
        employee: Number(employee),
        protection: Number(protection),
        expected_pickup: toApiDateTime(expectedPickup),
        expected_return: toApiDateTime(expectedReturn),
        notes: notes,
      }),
    });
    setSaving(false);
    if (response.ok) {
      navigation.navigate("Reservations");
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
      <Text style={styles.title}>Editar Reserva</Text>

      <Text style={styles.label}>Cliente</Text>
      <Picker
        selectedValue={client}
        onValueChange={(value) => setClient(value)}
        style={styles.input}
      >
        <Picker.Item label="Selecione um cliente" value="" />
        {clients.map((c) => (
          <Picker.Item key={c.id} label={c.name} value={c.id.toString()} />
        ))}
      </Picker>

      <Text style={styles.label}>Veículo</Text>
      <Picker
        selectedValue={vehicle}
        onValueChange={(value) => setVehicle(value)}
        style={styles.input}
      >
        <Picker.Item label="Selecione um veículo" value="" />
        {vehicles.map((v) => (
          <Picker.Item key={v.id} label={v.plate} value={v.id.toString()} />
        ))}
      </Picker>

      <Text style={styles.label}>Funcionário</Text>
      <Picker
        selectedValue={employee}
        onValueChange={(value) => setEmployee(value)}
        style={styles.input}
      >
        <Picker.Item label="Selecione um funcionário" value="" />
        {employees.map((e) => (
          <Picker.Item key={e.id} label={e.name} value={e.id.toString()} />
        ))}
      </Picker>

      <Text style={styles.label}>Proteção</Text>
      <Picker
        selectedValue={protection}
        onValueChange={(value) => setProtection(value)}
        style={styles.input}
      >
        <Picker.Item label="Selecione uma proteção" value="" />
        {protections.map((p) => (
          <Picker.Item key={p.id} label={p.name} value={p.id.toString()} />
        ))}
      </Picker>

      <Text style={styles.label}>Retirada Prevista</Text>
      <TextInput
        value={expectedPickup}
        onChangeText={setExpectedPickup}
        style={styles.input}
        maxLength={16}
        placeholder="dd/mm/aaaa hh:mm"
      />

      <Text style={styles.label}>Devolução Prevista</Text>
      <TextInput
        value={expectedReturn}
        onChangeText={setExpectedReturn}
        style={styles.input}
        maxLength={16}
        placeholder="dd/mm/aaaa hh:mm"
      />

      <Text style={styles.label}>Observações</Text>
      <TextInput
        value={notes}
        onChangeText={setNotes}
        style={[styles.input, { height: 100 }]}
        multiline
      />

      {error ? <Text style={styles.error}>{error}</Text> : null}

      {saving ? (
        <ActivityIndicator size="large" color="#4B7BE5" />
      ) : (
        <Button title="Salvar" onPress={handleSave} color="#4B7BE5" />
      )}
      <Button
        title="Voltar"
        onPress={() => navigation.navigate("Reservations")}
      />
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
  error: {
    color: "#E54848",
    marginTop: 12,
    marginBottom: 12,
  },
});

export default EditReservationScreen;