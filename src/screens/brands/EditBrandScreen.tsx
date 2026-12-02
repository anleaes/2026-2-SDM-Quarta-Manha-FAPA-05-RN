import { DrawerScreenProps } from "@react-navigation/drawer";
import { useEffect, useState } from "react";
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

type Props = DrawerScreenProps<DrawerParamList, "EditBrand">;

const EditBrandScreen = ({ route, navigation }: Props) => {
  const { brand } = route.params;

  const [name, setName] = useState("");
  const [countryOrigin, setCountryOrigin] = useState("");
  const [description, setDescription] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setName(brand.name);
    setCountryOrigin(brand.country_origin);
    setDescription(brand.description);
    setIsActive(brand.is_active);
    setError("");
    setSaving(false);
  }, [brand]);

  const handleSave = async () => {
    setSaving(true);
    setError("");
    const response = await fetchAPI(`marcas/${brand.id}/`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: name,
        country_origin: countryOrigin,
        description: description,
        is_active: isActive,
      }),
    });
    setSaving(false);
    if (response.ok) {
      navigation.navigate("Brands");
    } else {
      setError("Não foi possível salvar. Confira os campos.");
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Editar Marca</Text>

      <Text style={styles.label}>Nome</Text>
      <TextInput value={name} onChangeText={setName} style={styles.input} />

      <Text style={styles.label}>País de Origem</Text>
      <TextInput
        value={countryOrigin}
        onChangeText={setCountryOrigin}
        style={styles.input}
      />

      <Text style={styles.label}>Descrição</Text>
      <TextInput
        value={description}
        onChangeText={setDescription}
        style={[styles.input, { height: 100 }]}
        multiline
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
      <Button title="Voltar" onPress={() => navigation.navigate("Brands")} />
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

export default EditBrandScreen;
