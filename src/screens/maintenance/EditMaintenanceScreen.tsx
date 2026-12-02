import { Ionicons } from '@expo/vector-icons';
import { DrawerScreenProps } from '@react-navigation/drawer';
import { useFocusEffect } from 'expo-router';
import { Picker } from '@expo/ui';
import * as DocumentPicker from "expo-document-picker";
import React, { useCallback, useState, useEffect } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, TouchableOpacity, View, TextInput, Button, Switch, ScrollView } from 'react-native';
import { DrawerParamList } from '../../navigation/DrawerNavigator';
import { fetchAPI, uploadFile } from "../../api/client";
import { Employee } from "../employees/EmployeesScreen"
import { Vehicle } from "../vehicles/VehiclesScreen"

const Status = [
    { label: "Em Andamento", value: "AND" },
    { label: "Realizada",    value: "REL" },
    { label: "Cancelada",    value: "CAN" },
];

type Props = DrawerScreenProps<DrawerParamList, "EditMaintenance">;

const EditMaintenanceScreen = ({ route, navigation }: Props) => {

    const { maintenance } = route.params;

    const [desc, setDesc]                   = useState("");
    const [type, setType]                   = useState("");
    const [expectedStart, setExpectedStart] = useState("");
    const [expectedEnd, setExpectedEnd]     = useState("");
    const [actualStart, setActualStart]     = useState("");
    const [actualEnd, setActualEnd]         = useState("");
    const [cost, setCost]                   = useState("0");
    const [status, setStatus]               = useState(Status[0].value);
    const [reports, setReports]             = useState<DocumentPicker.DocumentPickerAsset | null>(null);
    const [employee, setEmployee]           = useState(0);
    const [vehicle, setVehicle]            = useState(0);

    const [employees, setEmployees] = useState<Employee[]>([]);
    const [vehicles, setVehicles]   = useState<Vehicle[]>([]);
    const [saving, setSaving]       = useState(false);

    const fetchData = async () => {
        const [resEmployees, resVehicles] = await Promise.all([
            fetchAPI("funcionarios/"),
            fetchAPI("veiculos/")
        ])
        const dataEmployees = await resEmployees.json();
        const dataVehicles  = await resVehicles.json();
        setEmployees(dataEmployees);
        setVehicles(dataVehicles);
    };

    useEffect(() => {
        setDesc(maintenance.desc);
        setType(maintenance.type);
        setExpectedStart(maintenance.expected_start);
        setExpectedEnd(maintenance.expected_end);
        setActualStart(maintenance.actual_start ?? "");
        setActualEnd(maintenance.actual_end ?? "");
        setCost(String(maintenance.cost));
        setStatus(maintenance.status);
        setReports(null);
        setEmployee(maintenance.employee);
        setVehicle(maintenance.vehicle);
        setSaving(false);
        fetchData();
    }, [maintenance])

    const handleSave = async () => {
        setSaving(true);

        try {
            const form = new FormData();

            form.append("desc", desc);
            form.append("type", type);
            form.append("expected_start", expectedStart);
            form.append("expected_end", expectedEnd);
            if (actualStart) form.append("actual_start", actualStart);
            if (actualEnd)   form.append("actual_end", actualEnd);
            form.append("cost", cost);
            form.append("status", status);
            if (reports) {
                // NOTE: Web provides a file attribute
                if (reports.file) {
                    form.append("reports", reports.file);
                }
                else {
                    form.append("reports", {
                        uri  : reports.uri,
                        name : reports.name,
                        type : reports.mimeType ?? "application/octet-stream",
                    } as any);
                }
            }
            form.append("employee", employee);
            form.append("vehicle", vehicle);

            const response = await fetchAPI(`manutencoes/${maintenance.id}/`, {
                method  : "PATCH",
                body    : form,
            });

            navigation.navigate("Maintenance");

        } catch (e) {
            console.log(`ERROR: ${e}`);
        } finally {
            setSaving(false);
        }
    };

    return (
        <View style={styles.container}>
            <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>

                <Text style={styles.title}>Manutenção</Text>

                <Text style={styles.label}>Descrição</Text>
                <TextInput
                    value={desc}
                    onChangeText={setDesc}
                    style={styles.input}
                />

                <Text style={styles.label}>Tipo</Text>
                <TextInput
                    value={type}
                    onChangeText={setType}
                    style={styles.input}
                />

                <Text style={styles.label}>Início Previsto</Text>
                <TextInput
                    value={expectedStart}
                    onChangeText={setExpectedStart}
                    style={styles.input}
                />

                <Text style={styles.label}>Fim Previsto</Text>
                <TextInput
                    value={expectedEnd}
                    onChangeText={setExpectedEnd}
                    style={styles.input}
                />

                <Text style={styles.label}>Início Real</Text>
                <TextInput
                    value={actualStart}
                    onChangeText={setActualStart}
                    style={styles.input}
                />

                <Text style={styles.label}>Fim Real</Text>
                <TextInput
                    value={actualEnd}
                    onChangeText={setActualEnd}
                    style={styles.input}
                />

                <Text style={styles.label}>Custo</Text>
                <TextInput
                    value={cost}
                    onChangeText={setCost}
                    style={styles.input}
                />

                <Text style={styles.label}>Status</Text>
                <Picker selectedValue={status} onValueChange={setStatus}>
                    {Status.map(s => (
                        <Picker.Item label={s.label} key={s.value} value={s.value}/>
                    ))}
                </Picker>

                <Text style={styles.label}>Laudo</Text>
                <TouchableOpacity
                    style={styles.reports}
                    onPress={async () => {
                        const file = await uploadFile();
                        if (file) setReports(file);
                    }}
                >
                    <Text style={styles.reportsName}>
                        {reports ? reports.name : "Carregar Arquivo"}
                    </Text>
                </TouchableOpacity>

                <Text style={styles.label}>Responsável</Text>
                <Picker selectedValue={employee} onValueChange={setEmployee}>
                    {employees.map(e => (
                        <Picker.Item label={e.name} key={e.id} value={e.id}/>
                    ))}
                </Picker>

                <Text style={styles.label}>Veículo</Text>
                <Picker selectedValue={vehicle} onValueChange={setVehicle}>
                    {vehicles.map(v => (
                        <Picker.Item label={v.plate} key={v.id} value={v.id}/>
                    ))}
                </Picker>

                <View style={styles.submit}>
                    {saving
                        ? <ActivityIndicator size="large" color="#4B7BE5" />
                        : <Button title="Salvar" onPress={handleSave} color="#4B7BE5" />
                    }
                    <Button title="Voltar" onPress={() => navigation.navigate("Employees")} />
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
    reportsName: {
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

export default EditMaintenanceScreen;
