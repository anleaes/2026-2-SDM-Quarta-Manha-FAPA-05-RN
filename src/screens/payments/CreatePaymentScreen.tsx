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
    { label: "Pix",      value: "PIX" },
    { label: "Cartão",   value: "CAR" },
    { label: "Dinheiro", value: "DIN" },
];

const Status = [
    { label: "Confirmado",   value: "CON" },
    { label: "Cancelado",    value: "CAN" },
    { label: "Reembolsado",  value: "REE" },
    { label: "Em Andamento", value: "AND" },
];

type Props = DrawerScreenProps<DrawerParamList, "CreatePayment">;

// NOTE: Convert date to the format that the API expects
const nowLocal = () => {
    const d = new Date();
    const pad = (n: number) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

const CreatePaymentScreen = ({ navigation }: Props) => {

    const [cost, setCost]          = useState("0");
    const [type, setType]          = useState(Type[0].value);
    const [status, setStatus]      = useState(Status[0].value);
    const [cratedAt, setCreatedAt] = useState(nowLocal());
    const [approved, setApproved]  = useState("");
    const [receipt, setReceipt]    = useState<DocumentPicker.DocumentPickerAsset | null>(null);
    const [employee, setEmployee]  = useState(0);
    const [rental, setRental]      = useState(0);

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
            setCost("0");
            setType(Type[0].value);
            setStatus(Status[0].value);
            setCreatedAt(nowLocal());
            setApproved("");
            setReceipt(null);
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

            form.append("cost", cost);
            form.append("type", type);
            form.append("status", status);
            form.append("approved", approved);
            if (receipt) {
                // NOTE: Web provides a file attribute
                if (receipt.file) {
                    form.append("receipt", receipt.file);
                }
                else {
                    form.append("receipt", {
                        uri  : receipt.uri,
                        name : receipt.name,
                        type : receipt.mimeType ?? "application/octet-stream",
                    } as any);
                }
            }
            form.append("employee", employee);
            form.append("rental", rental);

            const response = await fetchAPI("pagamentos/", {
                method  : "POST",
                body    : form,
            });

            navigation.navigate("Payments");

        } catch (e) {
            console.log(`ERROR: ${e}`);
        } finally {
            setSaving(false);
        }
    };

    return (
        <View style={styles.container}>
            <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>

                <Text style={styles.title}>Pagamentos</Text>

                <Text style={styles.label}>Valor</Text>
                <TextInput
                    value={cost}
                    onChangeText={setCost}
                    style={styles.input}
                />

                <Text style={styles.label}>Forma</Text>
                <Picker selectedValue={type} onValueChange={setType}>
                    {Type.map(t => (
                        <Picker.Item label={t.label} key={t.value} value={t.value}/>
                    ))}
                </Picker>

                <Text style={styles.label}>Status</Text>
                <Picker selectedValue={status} onValueChange={setStatus}>
                    {Status.map(s => (
                        <Picker.Item label={s.label} key={s.value} value={s.value}/>
                    ))}
                </Picker>

                <Text style={styles.label}>Confirmado Em</Text>
                <TextInput
                    value={approved}
                    onChangeText={setApproved}
                    style={styles.input}
                />

                <Text style={styles.label}>Comprovante</Text>
                <TouchableOpacity
                    style={styles.receipt}
                    onPress={async () => {
                        const file = await uploadFile();
                        if (file) setReceipt(file);
                    }}
                >
                    <Text style={styles.receiptName}>
                        {receipt ? receipt.name : "Carregar Arquivo"}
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
                    <Button title="Voltar" onPress={() => navigation.navigate("Payments")} />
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
    receiptName: {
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

export default CreatePaymentScreen;
