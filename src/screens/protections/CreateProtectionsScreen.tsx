import { DrawerScreenProps } from "@react-navigation/drawer";
import { useFocusEffect } from "@react-navigation/native";
import { useCallback, useState } from "react";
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

type Props = DrawerScreenProps<DrawerParamList, "CreateProtection">;

const CreateProtectionScreen = ({ navigation }: Props) => {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [dailyRate, setDailyRate] = useState("");
  const [deductible, setDeductible] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useFocusEffect(
    useCallback(() => {
      setName("");
      setDescription("");
      setDailyRate("");
      setDeductible("");
      setIsActive(true);
      setError("");
      setSaving(false);
    }, []),
  );

  const handleSave = async () => {
    setSaving(true);
    setError("");
    const response = await fetchAPI("protecoes/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: name,
        description: description,
        // Aceita "45,90" ou "45.90": o backend espera ponto
        daily_rate: dailyRate.replace(",", "."),
        deductible: deductible.replace(",", "."),
        is_active: isActive,
      }),
    });
    setSaving(false);
    if (response.ok) {
      navigation.navigate("Protections");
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
      <Text style={styles.title}>Nova Proteção</Text>

      <Text style={styles.label}>Nome</Text>
      <TextInput
        value={name}
        onChangeText={setName}
        style={styles.input}
        maxLength={50}
      />

      <Text style={styles.label}>Descrição</Text>
      <TextInput
        value={description}
        onChangeText={setDescription}
        style={[styles.input, { height: 100 }]}
        multiline
      />

      <Text style={styles.label}>Valor Diário (R$)</Text>
      <TextInput
        value={dailyRate}
        onChangeText={setDailyRate}
        style={styles.input}
        keyboardType="decimal-pad"
        placeholder="Ex.: 45,90"
      />

      <Text style={styles.label}>Franquia (R$)</Text>
      <TextInput
        value={deductible}
        onChangeText={setDeductible}
        style={styles.input}
        keyboardType="decimal-pad"
        placeholder="Ex.: 1500,00"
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
      <Button
        title="Voltar"
        onPress={() => navigation.navigate("Protections")}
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

export default CreateProtectionScreen;