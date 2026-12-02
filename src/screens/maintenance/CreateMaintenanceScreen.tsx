import { Ionicons } from '@expo/vector-icons';
import { DrawerScreenProps } from '@react-navigation/drawer';
import { useFocusEffect } from 'expo-router';
import { Picker } from '@expo/ui';
import * as DocumentPicker from "expo-document-picker";
import React, { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, TouchableOpacity, View, TextInput, Button, Switch } from 'react-native';
import { DrawerParamList } from '../../navigation/DrawerNavigator';
import { fetchAPI } from "../../api/client";
import { Employee } from "../employees/EmployeesScreen"
import { Vehicle } from "../vehicles/VehiclesScreen"

const Status = [
    { label: "Em Andamento", value: "AND" },
    { label: "Realizada",    value: "REL" },
    { label: "Cancelada",    value: "CAN" },
];

type Props = DrawerScreenProps<DrawerParamList, "CreateMaintenance">;

const CreateMaintenanceScreen = ({ navigation }: Props) => {

    const [desc, setDesc]                   = useState("");
    const [type, setType]                   = useState("");
    const [expectedStart, setExpectedStart] = useState("");
    const [expectedEnd, setExpectedEnd]     = useState("");
    const [actualStart, setActualStart]     = useState("");
    const [actualEnd, setActualEnd]         = useState("");
    const [cost, setCost]                   = useState(0);
    const [status, setStatus]               = useState(Status[0].value);
    const [reports, setReports]             = useState<DocumentPicker.DocumentPickerAsset | null>(null);
    const [employee, setEmployee]           = useState(0);
    // TODO: Add vehicles
    // const [vehicle, setVehicles]            = useState(0);

    const [employees, setEmployees] = useState<Employee[]>([]);
    // const [vehicles, setVehicles]   = useState<Vehicle[]>([]);
    const [saving, setSaving]       = useState(false);

    const fetchData = async () => {
        const [resEmployees, resVehicles] = await Promise.all([
            fetchAPI("funcionarios/"),
            // fetchAPI("veiculos/")
        ])
        const dataEmployees   = await resEmployees.json();
        // const dataVehicles    = await resVehicles.json();
        setEmployees(dataEmployees);
        // setVehicles(dataVehicles);

        setEmployee(dataEmployees[0].id);
    };

    useFocusEffect(
        useCallback(() => {
            setDesc("");
            setType("");
            setExpectedStart("");
            setExpectedEnd("");
            setActualStart("");
            setActualEnd("");
            setCost(0);
            setStatus(Status[0].value);
            setReports(null);
            setEmployee(0);
            // setVehicle(0);
            setSaving(false);
            fetchData();
        }, [])
    );

    const handleSave = async () => {
        setSaving(true);
        const response = await fetchAPI("manutencoes/", {
            method  : "POST",
            headers : { "Content-Type" : "application/json" },
            body    : JSON.stringify({
                // TODO: This does not support files, se we can't send reports
                desc           : desc,
                type           : type,
                expected_start : expectedStart,
                expected_end   : expectedEnd,
                actual_start   : actualStart || null,
                actual_end     : actualEnd   || null,
                cost           : cost,
                status         : status,
                reports        : reports,
                employee       : employee,
                // vehicle     : vehicle,
            }),
        });
        navigation.navigate("Maintenance");
        setSaving(false);
    };

    return (
        <View style={styles.container}>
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

            {/* <Text style={styles.label}>Laudo</Text> */}
            {/* <TextInput */}
            {/*     value={status} */}
            {/*     onChangeText={setStatus} */}
            {/*     style={styles.input} */}
            {/* /> */}

            <Text style={styles.label}>Responsável</Text>
            <Picker selectedValue={employee} onValueChange={setEmployee}>
                {employees.map(e => (
                    <Picker.Item label={e.name} key={e.id} value={e.id}/>
                ))}
            </Picker>

            {/* <Text style={styles.label}>Veículo</Text> */}
            {/* <Picker selectedValue={vehicle} onValueChange={setVehicle}> */}
            {/*     {vehicles.map(v => ( */}
            {/*         <Picker.Item label={v.plate} key={v.id} value={v.id}/> */}
            {/*     ))} */}
            {/* </Picker> */}

            <View style={styles.submit}>
                {saving
                    ? <ActivityIndicator size="large" color="#4B7BE5" />
                    : <Button title="Salvar" onPress={handleSave} color="#4B7BE5" />
                }
                <Button title="Voltar" onPress={() => navigation.navigate("Employees")} />
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex            : 1,
        padding         : 16,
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
});

export default CreateMaintenanceScreen;
