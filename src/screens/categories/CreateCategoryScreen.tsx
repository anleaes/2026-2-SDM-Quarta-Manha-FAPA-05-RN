import { DrawerScreenProps } from "@react-navigation/drawer";
import { useFocusEffect } from "@react-navigation/native";
import { useCallback, useState } from "react";
import {
    ActivityIndicator,
    Button,
    StyleSheet,
    Switch,
    Text,
    TextInput,
    View,
} from "react-native";
import { fetchAPI } from "../../api/client";
import { DrawerParamList } from "../../navigation/DrawerNavigator";

type Props = DrawerScreenProps<DrawerParamList, "CreateCategory">;

const CreateCategoryScreen = ({ navigation }: Props) => {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [defaultDailyRate, setDefaultDailyRate] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useFocusEffect(
    useCallback(() => {
      setName("");
      setDescription("");
      setDefaultDailyRate("");
      setIsActive(true);
      setError("");
      setSaving(false);
    }, []),
  );

  const handleSave = async () => {
    setSaving(true);
    setError("");
    const response = await fetchAPI("categorias/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: name,
        description: description,
        default_daily_rate: defaultDailyRate.replace(",", "."),
        is_active: isActive,
      }),
    });
    setSaving(false);
    if (response.ok) {
      navigation.navigate("Categories");
    } else {
      setError("Não foi possível salvar. Confira os campos.");
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Nova Categoria</Text>

      <Text style={styles.label}>Nome</Text>
      <TextInput value={name} onChangeText={setName} style={styles.input} />

      <Text style={styles.label}>Descrição</Text>
      <TextInput
        value={description}
        onChangeText={setDescription}
        style={[styles.input, { height: 100 }]}
        multiline
      />

      <Text style={styles.label}>Valor Padrão da Diária (R$)</Text>
      <TextInput
        value={defaultDailyRate}
        onChangeText={setDefaultDailyRate}
        style={styles.input}
        keyboardType="decimal-pad"
        placeholder="Ex: 150,00"
      />

      <View style={styles.switchRow}>
        <Text style={styles.label}>Ativa</Text>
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
        onPress={() => navigation.navigate("Categories")}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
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

export default CreateCategoryScreen;
