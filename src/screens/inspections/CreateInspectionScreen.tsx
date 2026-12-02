import { Ionicons } from '@expo/vector-icons';
import { DrawerScreenProps } from '@react-navigation/drawer';
import { useFocusEffect } from 'expo-router';
import { Picker } from '@expo/ui';
import * as DocumentPicker from "expo-document-picker";
import React, { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, TouchableOpacity, View, TextInput, Button, Switch, ScrollView } from 'react-native';
import { DrawerParamList } from '../../navigation/DrawerNavigator';
import { fetchAPI, uploadFile } from "../../api/client";
import { Employee } from "../employees/EmployeesScreen"
import { Rental } from "../rentals/RentalsScreen"

const Type = [
    { label: "Retirada",  value: "RETIRADA"  },
    { label: "Devolução", value: "DEVOLUCAO" },
];

type Props = DrawerScreenProps<DrawerParamList, "CreateInspection">;

// NOTE: Convert date to the format that the API expects
const nowLocal = () => {
    const d = new Date();
    const pad = (n: number) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

const CreateInspectionScreen = ({ navigation }: Props) => {

    const [type, setType]                     = useState(Type[0].value);
    const [performedAt, setPerformedAt]       = useState(nowLocal());
    const [mileage, setMileage]               = useState("");
    const [fuelPercentage, setFuelPercentage] = useState("");
    const [notes, setNotes]                   = useState("");
    const [photo, setPhoto]                   = useState<DocumentPicker.DocumentPickerAsset | null>(null);
    const [employee, setEmployee]             = useState(0);
    const [rental, setRental]                 = useState(0);

    const [employees, setEmployees] = useState<Employee[]>([]);
    const [rentals, setRentals]     = useState<Rental[]>([]);
    const [saving, setSaving]       = useState(false);

    const fetchData = async () => {
        const [resEmployees, resRentals] = await Promise.all([
            fetchAPI("funcionarios/"),
            fetchAPI("locacoes/")
        ])
        const dataEmployees = await resEmployees.json();
        const dataRentals   = await resRentals.json();
        setEmployees(dataEmployees);
        setRentals(dataRentals);

        // NOTE: Default values
        setEmployee(dataEmployees[0].id);
        setRental(dataRentals[0].id);
    };

    useFocusEffect(
        useCallback(() => {
            setType(Type[0].value);
            setPerformedAt(nowLocal());
            setMileage("");
            setFuelPercentage("");
            setNotes("");
            setPhoto(null);
            setEmployee(0);
            setRental(0);
            setSaving(false);
            fetchData();
        }, [])
    );

    const handleSave = async () => {
        setSaving(true);

        try {
            const form = new FormData();

            form.append("type", type);
            form.append("performed_at", performedAt);
            form.append("mileage", mileage);
            form.append("fuel_percentage", fuelPercentage);
            form.append("notes", notes);
            if (photo) {
                // NOTE: Web provides a file attribute
                if (photo.file) {
                    form.append("photo", photo.file);
                }
                else {
                    form.append("photo", {
                        uri  : photo.uri,
                        name : photo.name,
                        type : photo.mimeType ?? "image/jpeg",
                    } as any);
                }
            }
            form.append("employee", employee);
            form.append("rental", rental);

            const response = await fetchAPI("vistorias/", {
                method  : "POST",
                body    : form,
            });

            navigation.navigate("Inspections");

        } catch (e) {
            console.log(`ERROR: ${e}`);
        } finally {
            setSaving(false);
        }
    };

    return (
        <View style={styles.container}>
            <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>

                <Text style={styles.title}>Vistoria</Text>

                <Text style={styles.label}>Tipo</Text>
                <Picker selectedValue={type} onValueChange={setType}>
                    {Type.map(t => (
                        <Picker.Item label={t.label} key={t.value} value={t.value}/>
                    ))}
                </Picker>

                <Text style={styles.label}>Quilometragem</Text>
                <TextInput
                    value={mileage}
                    onChangeText={setMileage}
                    style={styles.input}
                />

                <Text style={styles.label}>Combustível %</Text>
                <TextInput
                    value={fuelPercentage}
                    onChangeText={setFuelPercentage}
                    style={styles.input}
                />

                <Text style={styles.label}>Observações</Text>
                <TextInput
                    value={notes}
                    onChangeText={setNotes}
                    style={styles.input}
                />

                <Text style={styles.label}>Foto</Text>
                <TouchableOpacity
                    style={styles.photo}
                    onPress={async () => {
                        const file = await uploadFile("image/*");
                        if (file) setPhoto(file);
                    }}
                >
                    <Text style={styles.photoName}>
                        {photo ? photo.name : "Carregar Arquivo"}
                    </Text>
                </TouchableOpacity>

                <Text style={styles.label}>Funcionário</Text>
                <Picker selectedValue={employee} onValueChange={setEmployee}>
                    {employees.map(e => (
                        <Picker.Item label={e.name} key={e.id} value={e.id}/>
                    ))}
                </Picker>

                <Text style={styles.label}>Locação</Text>
                <Picker selectedValue={rental} onValueChange={setRental}>
                    {rentals.map(r => (
                        <Picker.Item label={r.id} key={r.id} value={r.id}/>
                    ))}
                </Picker>

                <View style={styles.submit}>
                    {saving
                        ? <ActivityIndicator size="large" color="#4B7BE5" />
                        : <Button title="Salvar" onPress={handleSave} color="#4B7BE5" />
                    }
                    <Button title="Voltar" onPress={() => navigation.navigate("Inspections")} />
                </View>
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex            : 1,
        // TODO: Remove this on other views that use scroll so the bar goes to the far right
        // padding         : 16,
        backgroundColor : '#fff'
    },
    title: {
        fontSize     : 20,
        fontWeight   : 'bold',
        marginBottom : 12,
        alignSelf    : 'center' },
    label: {
        fontWeight   : '600',
        marginTop    : 12,
        marginBottom : 4
    },
    input: {
        borderWidth  : 1,
        borderColor  : '#ccc',
        borderRadius : 8,
        padding      : 10,
    },
    switchRow: {
        marginBottom : 12,
        alignItems   : "center",
    },
    submit: {
        marginTop: 16,
    },
    photoName: {
        color: "blue",
        paddingVertical: 7,
    },
    scroll: {
        flex            : 1,
        backgroundColor : '#fff',
    },
    content: {
        padding       : 16,
        paddingBottom : 40,
    },
});

export default CreateInspectionScreen;
