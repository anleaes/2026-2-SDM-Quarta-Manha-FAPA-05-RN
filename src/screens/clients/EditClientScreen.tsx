import { DrawerScreenProps } from "@react-navigation/drawer";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Button,
    ScrollView,
    StyleSheet,
    Switch,
    Text,
    TextInput,
    View,
} from "react-native";
import { fetchAPI } from "../../api/client";
import { DrawerParamList } from "../../navigation/DrawerNavigator";

type Props = DrawerScreenProps<DrawerParamList, "EditClient">;

const EditClientScreen = ({ route, navigation }: Props) => {
  const { client } = route.params;

  const [name, setName] = useState("");
  const [cpf, setCpf] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  // Preenche o formulário sempre que abrir com outro cliente
  useEffect(() => {
    setName(client.name);
    setCpf(client.cpf);
    setEmail(client.email);
    setPhone(client.phone);
    setBirthDate(client.birth_date);
    setIsActive(client.is_active);
    setError("");
    setSaving(false);
  }, [client]);

  const handleSave = async () => {
    setSaving(true);
    setError("");
    const response = await fetchAPI(`clientes/${client.id}/`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: name,
        cpf: cpf,
        email: email,
        phone: phone,
        birth_date: birthDate,
        is_active: isActive,
      }),
    });
    setSaving(false);
    if (response.ok) {
      navigation.navigate("Clients");
    } else {
      // Mostra a primeira mensagem do backend (ex.: CPF ou email já cadastrado)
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
      <Text style={styles.title}>Editar Cliente</Text>

      <Text style={styles.label}>Nome</Text>
      <TextInput value={name} onChangeText={setName} style={styles.input} />

      <Text style={styles.label}>CPF</Text>
      <TextInput
        value={cpf}
        onChangeText={setCpf}
        style={styles.input}
        keyboardType="number-pad"
        maxLength={11}
        placeholder="Somente números (11 dígitos)"
      />

      <Text style={styles.label}>Email</Text>
      <TextInput
        value={email}
        onChangeText={setEmail}
        style={styles.input}
        keyboardType="email-address"
        autoCapitalize="none"
      />

      <Text style={styles.label}>Telefone</Text>
      <TextInput
        value={phone}
        onChangeText={setPhone}
        style={styles.input}
        keyboardType="phone-pad"
        maxLength={20}
      />

      <Text style={styles.label}>Data de Nascimento</Text>
      <TextInput
        value={birthDate}
        onChangeText={setBirthDate}
        style={styles.input}
        maxLength={10}
        placeholder="dd/mm/aaaa"
      />

      <View style={styles.switchRow}>
        <Text style={styles.label}>Ativo</Text>
        <Switch value={isActive} onValueChange={setIsActive} />
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      {saving ? (
        <ActivityIndicator size="large" color="#4B7BE5" />
      ) : (
        <Button title="Salvar" onPress={handleSave} color="#4B7BE5" />
      )}
      <Button title="Voltar" onPress={() => navigation.navigate("Clients")} />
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
  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 12,
  },
  error: {
    color: "#E54848",
    marginBottom: 12,
  },
});

export default EditClientScreen;