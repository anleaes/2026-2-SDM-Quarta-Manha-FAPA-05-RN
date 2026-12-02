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
    TextInput,
} from "react-native";
import { fetchAPI } from "../../api/client";
import { DrawerParamList } from "../../navigation/DrawerNavigator";
import { ClientOption } from "./CnhsScreen";

type Props = DrawerScreenProps<DrawerParamList, "CreateCnh">;

const CATEGORIES = ["A", "B", "AB", "C", "D", "E"];

const CreateCnhScreen = ({ navigation }: Props) => {
  const [clients, setClients] = useState<ClientOption[]>([]);
  const [client, setClient] = useState("");
  const [number, setNumber] = useState("");
  const [category, setCategory] = useState("");
  const [expirationDate, setExpirationDate] = useState("");
  const [document, setDocument] =
    useState<DocumentPicker.DocumentPickerAsset | null>(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const fetchOptions = async () => {
    const response = await fetchAPI("clientes/");
    if (response.ok) {
      setClients(await response.json());
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchOptions();
      setClient("");
      setNumber("");
      setCategory("");
      setExpirationDate("");
      setDocument(null);
      setError("");
      setSaving(false);
    }, []),
  );

  const pickDocument = async () => {
    const result = await DocumentPicker.getDocumentAsync({
      type: ["application/pdf", "image/*"],
    });
    if (!result.canceled) {
      setDocument(result.assets[0]);
    }
  };

  const handleSave = async () => {
    if (!document) {
      setError("Selecione o arquivo da CNH.");
      return;
    }
    setSaving(true);
    setError("");

    const formData = new FormData();
    formData.append("client", client);
    formData.append("number", number);
    formData.append("category", category);
    formData.append("expiration_date", expirationDate);
    if (document.file) {
      // Navegador: o picker já devolve um File
      formData.append("document", document.file);
    } else {
      // Celular: o arquivo é enviado pela uri
      formData.append("document", {
        uri: document.uri,
        name: document.name,
        type: document.mimeType ?? "application/octet-stream",
      } as any);
    }

    const response = await fetchAPI("cnhs/", {
      method: "POST",
      body: formData,
    });
    setSaving(false);
    if (response.ok) {
      navigation.navigate("Cnhs");
    } else {
      setError("Não foi possível salvar. Confira os campos.");
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Nova CNH</Text>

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

      <Text style={styles.label}>Número de Registro</Text>
      <TextInput
        value={number}
        onChangeText={setNumber}
        style={styles.input}
        keyboardType="number-pad"
        maxLength={11}
        placeholder="11 dígitos"
      />

      <Text style={styles.label}>Categoria</Text>
      <Picker
        selectedValue={category}
        onValueChange={(value) => setCategory(value)}
        style={styles.input}
      >
        <Picker.Item label="Selecione uma categoria" value="" />
        {CATEGORIES.map((c) => (
          <Picker.Item key={c} label={c} value={c} />
        ))}
      </Picker>

      <Text style={styles.label}>Data de Validade</Text>
      <TextInput
        value={expirationDate}
        onChangeText={setExpirationDate}
        style={styles.input}
        maxLength={10}
        placeholder="dd/mm/aaaa"
      />

      <Text style={styles.label}>Arquivo da CNH</Text>
      <Button
        title={document ? "Trocar arquivo" : "Escolher arquivo"}
        onPress={pickDocument}
      />
      {document ? <Text style={styles.fileName}>{document.name}</Text> : null}

      {error ? <Text style={styles.error}>{error}</Text> : null}

      {saving ? (
        <ActivityIndicator size="large" color="#4B7BE5" />
      ) : (
        <Button title="Salvar" onPress={handleSave} color="#4B7BE5" />
      )}
      <Button title="Voltar" onPress={() => navigation.navigate("Cnhs")} />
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

export default CreateCnhScreen;
