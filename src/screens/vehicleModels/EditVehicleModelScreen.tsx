import { Picker } from "@react-native-picker/picker";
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
import { Brand } from "../brands/BrandsScreen";
import { Category } from "../categories/CategoriesScreen";

type Props = DrawerScreenProps<DrawerParamList, "EditVehicleModel">;

const EditVehicleModelScreen = ({ route, navigation }: Props) => {
  const { vehicleModel } = route.params;

  const [brands, setBrands] = useState<Brand[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [brand, setBrand] = useState("");
  const [category, setCategory] = useState("");
  const [name, setName] = useState("");
  const [engine, setEngine] = useState("");
  const [transmission, setTransmission] = useState("");
  const [seats, setSeats] = useState("");
  const [averageKmPerLiter, setAverageKmPerLiter] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const fetchOptions = async () => {
    const [resBrands, resCategories] = await Promise.all([
      fetchAPI("marcas/"),
      fetchAPI("categorias/"),
    ]);
    if (resBrands.ok && resCategories.ok) {
      setBrands(await resBrands.json());
      setCategories(await resCategories.json());
    }
  };

  useEffect(() => {
    fetchOptions();
    setBrand(vehicleModel.brand.toString());
    setCategory(vehicleModel.category.toString());
    setName(vehicleModel.name);
    setEngine(vehicleModel.engine);
    setTransmission(vehicleModel.transmission);
    setSeats(vehicleModel.seats.toString());
    setAverageKmPerLiter(vehicleModel.average_km_per_liter);
    setIsActive(vehicleModel.is_active);
    setError("");
    setSaving(false);
  }, [vehicleModel]);

  const handleSave = async () => {
    setSaving(true);
    setError("");
    const response = await fetchAPI(`modelos/${vehicleModel.id}/`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        brand: Number(brand),
        category: Number(category),
        name: name,
        engine: engine,
        transmission: transmission,
        seats: parseInt(seats),
        average_km_per_liter: averageKmPerLiter.replace(",", "."),
        is_active: isActive,
      }),
    });
    setSaving(false);
    if (response.ok) {
      navigation.navigate("VehicleModels");
    } else {
      setError("Não foi possível salvar. Confira os campos.");
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Editar Modelo</Text>

      <Text style={styles.label}>Marca</Text>
      <Picker
        selectedValue={brand}
        onValueChange={(value) => setBrand(value)}
        style={styles.input}
      >
        <Picker.Item label="Selecione uma marca" value="" />
        {brands.map((b) => (
          <Picker.Item key={b.id} label={b.name} value={b.id.toString()} />
        ))}
      </Picker>

      <Text style={styles.label}>Categoria</Text>
      <Picker
        selectedValue={category}
        onValueChange={(value) => setCategory(value)}
        style={styles.input}
      >
        <Picker.Item label="Selecione uma categoria" value="" />
        {categories.map((c) => (
          <Picker.Item key={c.id} label={c.name} value={c.id.toString()} />
        ))}
      </Picker>

      <Text style={styles.label}>Nome</Text>
      <TextInput value={name} onChangeText={setName} style={styles.input} />

      <Text style={styles.label}>Motor</Text>
      <TextInput
        value={engine}
        onChangeText={setEngine}
        style={styles.input}
        placeholder="Ex: 1.0 Turbo"
      />

      <Text style={styles.label}>Câmbio</Text>
      <TextInput
        value={transmission}
        onChangeText={setTransmission}
        style={styles.input}
        placeholder="Ex: Automático"
      />

      <Text style={styles.label}>Assentos</Text>
      <TextInput
        value={seats}
        onChangeText={setSeats}
        style={styles.input}
        keyboardType="number-pad"
      />

      <Text style={styles.label}>Consumo Médio (km/l)</Text>
      <TextInput
        value={averageKmPerLiter}
        onChangeText={setAverageKmPerLiter}
        style={styles.input}
        keyboardType="decimal-pad"
        placeholder="Ex: 12,5"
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
        onPress={() => navigation.navigate("VehicleModels")}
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

export default EditVehicleModelScreen;
