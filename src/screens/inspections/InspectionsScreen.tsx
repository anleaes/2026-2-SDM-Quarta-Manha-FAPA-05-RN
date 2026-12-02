import { Ionicons } from '@expo/vector-icons';
import { DrawerScreenProps } from '@react-navigation/drawer';
import { useFocusEffect } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, TouchableOpacity, View, Linking } from 'react-native';
import { DrawerParamList } from '../../navigation/DrawerNavigator';
import { fetchAPI } from "../../api/client";
import { Employee } from "../employees/EmployeesScreen";
import { Rental } from "../rentals/RentalsScreen";

type Props = DrawerScreenProps<DrawerParamList, 'Inspection'>;

export type Inspection = {
    id              : number;
    type            : string;
    performed_at    : string;
    mileage         : string;
    fuel_percentage : number;
    notes           : string;
    photo           : string;
    employee        : number;
    rental          : number;
};

const Row = ({ label, value }) => {
    if (value === null) return null;
    return (<View style={styles.row}>
                <Text style={styles.label}>{label}</Text>
                {label === "Foto" ? (
                    <Text style={styles.link} onPress={() => Linking.openURL(value)}>{value}</Text>
                ) : (
                    <Text style={styles.value}>{value}</Text>
                )}
            </View>
    );
};

const InspectionsScreen = ({ navigation }: Props) => {

    const [inspections, setInspections] = useState<Inspection[]>([]);
    const [employees, setEmployees] = useState<Employee[]>([]);
    const [rentals, setRentals]     = useState<Rental[]>([]);
    const [loading, setLoading]     = useState(true);

    const fetchInspections = async () => {
        setLoading(true);
        const [resInspections, resEmployees, resRentals] = await Promise.all([
            fetchAPI("vistorias/"),
            fetchAPI("funcionarios/"),
            fetchAPI("locacoes/")
        ])
        const dataInspections = await resInspections.json();
        const dataEmployees   = await resEmployees.json();
        const dataRentals     = await resRentals.json();
        setInspections(dataInspections);
        setEmployees(dataEmployees);
        setRentals(dataRentals);
        setLoading(false);
    };

    useFocusEffect(
        useCallback(() => {
            fetchInspections();
        }, [])
    );

    const handleDelete = async (id: number) => {
        const res = await fetchAPI(`vistorias/${id}/`, {
            method: 'DELETE',
        });
        setInspections(prev => prev.filter(i => i.id !== id));
    };

    const getEmployee = (id: number) => {
        return employees.find((e) => e.id === id).name;
    }

    const renderItem = ({ item }: { item: Inspection }) => (
        <View style={styles.card}>
            <Text style={styles.name}>{item.desc}</Text>

            <Row label="Locação"       value={item.rental}/>
            <Row label="Tipo"          value={item.type}/>
            <Row label="Realizada Em"  value={item.performed_at}/>
            <Row label="Quilometragem" value={item.mileage}/>
            <Row label="Combustivel"   value={`${item.fuel_percentage}%`}/>
            <Row label="Observações"   value={item.notes}/>
            <Row label="Foto"          value={item.photo}/>
            <Row label="Funcionário"   value={getEmployee(item.employee)}/>

            <TouchableOpacity
                style={styles.editButton}
                onPress={() => navigation.navigate('EditInspection', { inspection: item })}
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
            <Text style={styles.title}>Vistorias</Text>
            {loading ? (
                <ActivityIndicator size="large" color="#4B7BE5" />
            ) : (
                <FlatList
                    data={inspections}
                    keyExtractor={(item) => item.id.toString()}
                    renderItem={renderItem}
                    contentContainerStyle={{ paddingBottom: 20 }}
                />
            )}
            <TouchableOpacity
                style={styles.fab}
                onPress={() => navigation.navigate('CreateInspection')}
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

export default InspectionsScreen;
