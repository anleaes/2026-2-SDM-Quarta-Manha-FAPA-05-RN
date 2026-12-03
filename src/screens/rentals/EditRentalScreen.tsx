import { DrawerScreenProps } from "@react-navigation/drawer";
import * as DocumentPicker from "expo-document-picker";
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
import { RENTAL_STATUS } from "./RentalsScreen";

type Props = DrawerScreenProps<DrawerParamList, "EditRental">;

const EditRentalScreen = ({ route, navigation }: Props) => {
  const { rental } = route.params;

  const [gasFee, setGasFee] = useState("");
  const [damageFee, setDamageFee] = useState("");
  const [justification, setJustification] = useState("");
  const [contract, setContract] =
    useState<DocumentPicker.DocumentPickerAsset | null>(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const isOpen = rental.status === "CON";

  useEffect(() => {
    setGasFee(rental.gas_fee);
    setDamageFee(rental.damage_fee);
    setJustification(rental.fees_justification);
    setContract(null);
    setError("");
    setSaving(false);
  }, [rental]);

  const pickContract = async () => {
    const result = await DocumentPicker.getDocumentAsync({
      type: ["application/pdf", "image/*"],
    });
    if (!result.canceled) {
      setContract(result.assets[0]);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setError("");

    const formData = new FormData();
    formData.append("gas_fee", gasFee.replace(",", "."));
    formData.append("damage_fee", damageFee.replace(",", "."));
    formData.append("fees_justification", justification);
    if (contract?.file) {
      formData.append("contract", contract.file);
    } else if (contract) {
      formData.append("contract", {
        uri: contract.uri,
        name: contract.name,
        type: contract.mimeType ?? "application/octet-stream",
      } as any);
    }

    const response = await fetchAPI(`locacoes/${rental.id}/`, {
      method: "PATCH",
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
      <Text style={styles.title}>Editar Locação #{rental.id}</Text>
      <Text style={styles.status}>
        Situação: {RENTAL_STATUS[rental.status] ?? rental.status}
      </Text>

      <Text style={styles.label}>Taxa de Combustível (R$)</Text>
      <TextInput
        value={gasFee}
        onChangeText={setGasFee}
        style={styles.input}
        keyboardType="decimal-pad"
        editable={isOpen}
      />

      <Text style={styles.label}>Taxa de Avarias (R$)</Text>
      <TextInput
        value={damageFee}
        onChangeText={setDamageFee}
        style={styles.input}
        keyboardType="decimal-pad"
        editable={isOpen}
      />

      <Text style={styles.label}>Justificativa das Taxas</Text>
      <TextInput
        value={justification}
        onChangeText={setJustification}
        style={[styles.input, { height: 100 }]}
        maxLength={200}
        multiline
        editable={isOpen}
      />

      <Text style={styles.label}>Contrato</Text>
      {isOpen ? <Button title="Trocar arquivo" onPress={pickContract} /> : null}
      <Text style={styles.fileName}>
        {contract
          ? contract.name
          : rental.contract
            ? "Mantendo o contrato atual"
            : "Sem contrato"}
      </Text>

      {!isOpen ? (
        <Text style={styles.error}>
          Esta locação já foi encerrada e não pode ser alterada.
        </Text>
      ) : null}
      {error ? <Text style={styles.error}>{error}</Text> : null}

      {saving ? (
        <ActivityIndicator size="large" color="#4B7BE5" />
      ) : isOpen ? (
        <Button title="Salvar" onPress={handleSave} color="#4B7BE5" />
      ) : null}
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
    marginBottom: 4,
    alignSelf: "center",
  },
  status: {
    color: "#0D47A1",
    fontWeight: "600",
    alignSelf: "center",
    marginBottom: 12,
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

export default EditRentalScreen;