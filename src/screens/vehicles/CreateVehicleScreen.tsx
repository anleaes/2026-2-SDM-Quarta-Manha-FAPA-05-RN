import { Picker } from "@react-native-picker/picker";
import { DrawerScreenProps } from "@react-navigation/drawer";
import { useFocusEffect } from "@react-navigation/native";
import * as ImagePicker from "expo-image-picker";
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
import { VehicleModel } from "../vehicleModels/VehicleModelsScreen";

type Props = DrawerScreenProps<DrawerParamList, "CreateVehicle">;

const CreateVehicleScreen = ({ navigation }: Props) => {
  const [vehicleModels, setVehicleModels] = useState<VehicleModel[]>([]);
  const [vehicleModel, setVehicleModel] = useState("");
  const [plate, setPlate] = useState("");
  const [renavam, setRenavam] = useState("");
  const [year, setYear] = useState("");
  const [color, setColor] = useState("");
  const [currentKm, setCurrentKm] = useState("");
  const [photo, setPhoto] = useState<ImagePicker.ImagePickerAsset | null>(null);
  const [isActive, setIsActive] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const fetchOptions = async () => {
    const response = await fetchAPI("modelos/");
    if (response.ok) {
      setVehicleModels(await response.json());
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchOptions();
      setVehicleModel("");
      setPlate("");
      setRenavam("");
      setYear("");
      setColor("");
      setCurrentKm("");
      setPhoto(null);
      setIsActive(true);
      setError("");
      setSaving(false);
    }, []),
  );

  const pickPhoto = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 0.7,
    });
    if (!result.canceled) {
      setPhoto(result.assets[0]);
    }
  };

  const handleSave = async () => {
    if (!photo) {
      setError("Selecione uma foto do veículo.");
      return;
    }
    setSaving(true);
    setError("");

    const formData = new FormData();
    formData.append("vehicle_model", vehicleModel);
    formData.append("plate", plate.toUpperCase().replace("-", ""));
    formData.append("renavam", renavam);
    formData.append("year", year);
    formData.append("color", color);
    formData.append("current_km", currentKm);
    formData.append("is_active", isActive ? "true" : "false");
    if (photo.file) {
      // Navegador: o picker já devolve um File
      formData.append("photo", photo.file);
    } else {
      // Celular: o arquivo é enviado pela uri
      formData.append("photo", {
        uri: photo.uri,
        name: photo.fileName ?? "foto.jpg",
        type: photo.mimeType ?? "image/jpeg",
      } as any);
    }

    const response = await fetchAPI("veiculos/", {
      method: "POST",
      body: formData,
    });
    setSaving(false);
    if (response.ok) {
      navigation.navigate("Vehicles");
    } else {
      setError("Não foi possível salvar. Confira os campos.");
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Novo Veículo</Text>

      <Text style={styles.label}>Modelo</Text>
      <Picker
        selectedValue={vehicleModel}
        onValueChange={(value) => setVehicleModel(value)}
        style={styles.input}
      >
        <Picker.Item label="Selecione um modelo" value="" />
        {vehicleModels.map((m) => (
          <Picker.Item key={m.id} label={m.name} value={m.id.toString()} />
        ))}
      </Picker>

      <Text style={styles.label}>Placa</Text>
      <TextInput
        value={plate}
        onChangeText={setPlate}
        style={styles.input}
        autoCapitalize="characters"
        maxLength={8}
        placeholder="Ex: ABC1D23"
      />

      <Text style={styles.label}>Renavam</Text>
      <TextInput
        value={renavam}
        onChangeText={setRenavam}
        style={styles.input}
        keyboardType="number-pad"
        maxLength={11}
      />

      <Text style={styles.label}>Ano</Text>
      <TextInput
        value={year}
        onChangeText={setYear}
        style={styles.input}
        keyboardType="number-pad"
        maxLength={4}
      />

      <Text style={styles.label}>Cor</Text>
      <TextInput value={color} onChangeText={setColor} style={styles.input} />

      <Text style={styles.label}>Quilometragem Atual (km)</Text>
      <TextInput
        value={currentKm}
        onChangeText={setCurrentKm}
        style={styles.input}
        keyboardType="number-pad"
      />

      <Text style={styles.label}>Foto</Text>
      <Button
        title={photo ? "Trocar foto" : "Escolher foto"}
        onPress={pickPhoto}
      />
      {photo ? (
        <Text style={styles.fileName}>
          {photo.fileName ?? "Foto selecionada"}
        </Text>
      ) : null}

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
      <Button title="Voltar" onPress={() => navigation.navigate("Vehicles")} />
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

export default CreateVehicleScreen;
