import { Ionicons } from '@expo/vector-icons';
import { DrawerScreenProps } from '@react-navigation/drawer';
import { useFocusEffect } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, TouchableOpacity, View, Linking } from 'react-native';
import { DrawerParamList } from '../../navigation/DrawerNavigator';
import { fetchAPI } from "../../api/client";
import { Employee } from "../employees/EmployeesScreen";
import { Rental } from "../rentals/RentalsScreen";

type Props = DrawerScreenProps<DrawerParamList, 'Payment'>;

export type Payment = {
    id         : number;
    cost       : number;
    type       : string;
    status     : string;
    created_at : string;
    approved   : string;
    receipt    : string;
    employee   : number;
    rental     : number;
};

const Row = ({ label, value }) => {
    if (value === null) return null;
    return (<View style={styles.row}>
                <Text style={styles.label}>{label}</Text>
                {label === "Comprovante" ? (
                    <Text style={styles.link} onPress={() => Linking.openURL(value)}>{value}</Text>
                ) : (
                    <Text style={styles.value}>{value}</Text>
                )}
            </View>
    );
};

const PaymentsScreen = ({ navigation }: Props) => {

    const [payments, setPayments]   = useState<Payment[]>([]);
    const [employees, setEmployees] = useState<Employee[]>([]);
    const [rentals, setRentals]     = useState<Rental[]>([]);
    const [loading, setLoading]     = useState(true);

    const fetchPayments = async () => {
        setLoading(true);
        const [resPayments, resEmployees, resRentals] = await Promise.all([
            fetchAPI("pagamentos/"),
            fetchAPI("funcionarios/"),
            fetchAPI("locacoes/")
        ])
        const dataPayments  = await resPayments.json();
        const dataEmployees = await resEmployees.json();
        const dataRentals   = await resRentals.json();
        setPayments(dataPayments);
        setEmployees(dataEmployees);
        setRentals(dataRentals);
        setLoading(false);
    };

    useFocusEffect(
        useCallback(() => {
            fetchPayments();
        }, [])
    );

    const handleDelete = async (id: number) => {
        const res = await fetchAPI(`pagamentos/${id}/`, {
            method: 'DELETE',
        });
        setPayments(prev => prev.filter(p => p.id !== id));
    };

    const getEmployee = (id: number) => {
        return employees.find((e) => e.id === id).name;
    }

    const renderItem = ({ item }: { item: Payment }) => (
        <View style={styles.card}>
            <Text style={styles.name}>{item.desc}</Text>

            <Row label="Custo"         value={item.cost}/>
            <Row label="Forma"         value={item.type}/>
            <Row label="Status"        value={item.status}/>
            <Row label="Registrado Em" value={item.created_at}/>
            <Row label="Confirmado Em" value={item.approved}/>
            <Row label="Comprovante"   value={item.receipt}/>
            <Row label="Funcionário"   value={getEmployee(item.employee)}/>
            <Row label="Locação"       value={item.rental}/>

            <TouchableOpacity
                style={styles.editButton}
                onPress={() => navigation.navigate('EditPayment', { payment: item })}
            >
                <Text style={styles.editText}>Editar</Text>
            </TouchableOpacity>
            <TouchableOpacity
                style={styles.deleteButton}
                onPress={() => handleDelete(item.id)}
            >
                <Text style={styles.editText}>Excluir</Text>
            </TouchableOpacity>
        </View>
    );

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Pagamentos</Text>
            {loading ? (
                <ActivityIndicator size="large" color="#4B7BE5" />
            ) : (
                <FlatList
                    data={payments}
                    keyExtractor={(item) => item.id.toString()}
                    renderItem={renderItem}
                    contentContainerStyle={{ paddingBottom: 20 }}
                />
            )}
            <TouchableOpacity
                style={styles.fab}
                onPress={() => navigation.navigate('CreatePayment')}
            >
                <Ionicons name="add" size={28} color="#fff"  />
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex              : 1,
        backgroundColor   : '#fff',
        paddingHorizontal : 16,
        paddingTop        : 16,
    },
    title: {
        fontSize     : 22,
        fontWeight   : 'bold',
        marginBottom : 12,
        color        : '#333',
        alignSelf    : 'center',
    },
    card: {
        backgroundColor : '#f0f4ff',
        padding         : 16,
        borderRadius    : 10,
        marginBottom    : 12,
        elevation       : 2,
        shadowColor     : '#000',
        shadowOpacity   : 0.05,
        shadowOffset    : { width : 0, height : 2 },
        shadowRadius    : 4,
    },
    name: {
        fontSize   : 18,
        fontWeight : '600',
        color      : '#222',
    },
    description: {
        fontSize  : 14,
        color     : '#666',
        marginTop : 4,
    },
    editButton: {
        backgroundColor : '#4B7BE5',
        padding         : 8,
        borderRadius    : 6,
        marginRight     : 8,
        marginTop       : 12,
    },
    editText: {
        color      : '#fff',
        fontWeight : '500'
    },
    fab: {
        position        : 'absolute',
        right           : 20,
        bottom          : 20,
        backgroundColor : '#0D47A1',
        borderRadius    : 28,
        padding         : 14,
        elevation       : 4,
    },
    deleteButton: {
        backgroundColor : '#E54848',
        padding         : 8,
        borderRadius    : 6,
        marginRight     : 8,
    },
    row: {
        flexDirection : 'row',
        marginTop     : 8,
        // alignSelf     : 'flex-end'
    },
    label: {
        width: 150,
    },
    link: {
        color: "blue",
    },
});

export default PaymentsScreen;
