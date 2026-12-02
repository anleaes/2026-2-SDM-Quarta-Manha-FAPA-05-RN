import { Ionicons } from '@expo/vector-icons';
import { DrawerScreenProps } from '@react-navigation/drawer';
import { useFocusEffect } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, TouchableOpacity, View, Linking } from 'react-native';
import { DrawerParamList } from '../../navigation/DrawerNavigator';
import { fetchAPI } from "../../api/client";
import { Employee } from "../employees/EmployeesScreen";
import { Vehicle } from "../vehicles/VehiclesScreen";

type Props = DrawerScreenProps<DrawerParamList, 'Maintenance'>;

export type Maintenance = {
    id             : number;
    desc           : string;
    type           : string;
    expected_start : string;
    expected_end   : string;
    actual_start   : string | null;
    actual_end     : string | null;
    cost           : number;
    status         : string;
    reports        : string | null;
    employee       : number;
    vehicle        : number;
};

const Row = ({ label, value }) => {
    if (value === null) return null;
    return (<View style={styles.row}>
                <Text style={styles.label}>{label}</Text>
                {label === "Laudo" ? (
                    <Text style={styles.link} onPress={() => Linking.openURL(value)}>{value}</Text>
                ) : (
                    <Text style={styles.value}>{value}</Text>
                )}
            </View>
    );
};

const MaintenanceScreen = ({ navigation }: Props) => {

    const [maintenance, setMaintenance] = useState<Maintenance[]>([]);
    const [employees, setEmployees]     = useState<Employee[]>([]);
    const [vehicles, setVehicles]       = useState<Vehicle[]>([]);
    const [loading, setLoading]         = useState(true);

    const fetchMaintenance = async () => {
        setLoading(true);
        const [resMaintenance, resEmployees, resVehicles] = await Promise.all([
            fetchAPI("manutencoes/"),
            fetchAPI("funcionarios/"),
            fetchAPI("veiculos/")
        ])
        const dataMaintenance = await resMaintenance.json();
        const dataEmployees   = await resEmployees.json();
        const dataVehicles    = await resVehicles.json();
        setMaintenance(dataMaintenance);
        setEmployees(dataEmployees);
        setVehicles(dataVehicles);
        setLoading(false);
    };

    useFocusEffect(
        useCallback(() => {
            fetchMaintenance();
        }, [])
    );

    const handleDelete = async (id: number) => {
        const res = await fetchAPI(`manutencoes/${id}/`, {
            method: 'DELETE',
        });
        setMaintenance(prev => prev.filter(m => m.id !== id));
    };

    const getEmployee = (id: number) => {
        return employees.find((e) => e.id === id).name;
    }

    const getPlate = (id: number) => {
        return vehicles.find((v) => v.id === id).plate;
    }

    const renderItem = ({ item }: { item: Maintenance }) => (
        <View style={styles.card}>
            <Text style={styles.name}>{item.desc}</Text>

            <Row label="Tipo"            value={item.type}/>
            <Row label="Início Previsto" value={item.expected_start}/>
            <Row label="Fim Previsto"    value={item.expected_end}/>
            <Row label="Início Real"     value={item.actual_start}/>
            <Row label="Fim Real"        value={item.actual_end}/>
            <Row label="Custo"           value={item.cost}/>
            <Row label="Status"          value={item.status}/>
            <Row label="Laudo"           value={item.reports}/>
            <Row label="Responsável"     value={getEmployee(item.employee)}/>
            <Row label="Placa"           value={getPlate(item.vehicle)}/>

            <TouchableOpacity
                style={styles.editButton}
                onPress={() => navigation.navigate('EditMaintenance', { maintenance: item })}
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
            <Text style={styles.title}>Manutenções</Text>
            {loading ? (
                <ActivityIndicator size="large" color="#4B7BE5" />
            ) : (
                <FlatList
                    data={maintenance}
                    keyExtractor={(item) => item.id.toString()}
                    renderItem={renderItem}
                    contentContainerStyle={{ paddingBottom: 20 }}
                />
            )}
            <TouchableOpacity
                style={styles.fab}
                onPress={() => navigation.navigate('CreateMaintenance')}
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

export default MaintenanceScreen;
