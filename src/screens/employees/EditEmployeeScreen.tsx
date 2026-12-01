import { Ionicons } from '@expo/vector-icons';
import { DrawerScreenProps } from '@react-navigation/drawer';
import { useFocusEffect } from 'expo-router';
import React, { useCallback, useState, useEffect } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, TouchableOpacity, View, TextInput, Button, Switch } from 'react-native';
import { DrawerParamList } from '../../navigation/DrawerNavigator';
import { fetchAPI } from "../../api/client";

type Props = DrawerScreenProps<DrawerParamList, "EditEmployee">;

const EditEmployeeScreen = ({ route, navigation }: Props) => {

    const { employee } = route.params;

    const [name, setName]                 = useState("");
    const [registration, setRegistration] = useState("");
    const [email, setEmail]               = useState("");
    const [phone, setPhone]               = useState("");
    const [approval, setApproval]         = useState("");
    const [isactive, setIsActive]         = useState(false);
    const [saving, setSaving]             = useState(false);

    useEffect(() => {
            setName(employee.name);
            setRegistration(employee.registration);
            setEmail(employee.email);
            setPhone(employee.phone);
            setApproval(employee.approval);
            setIsActive(employee.isactive);
            setSaving(false);
        }, [employee]);

    const handleSave = async () => {
        setSaving(true);
        const response = await fetchAPI(`funcionarios/${employee.id}/`, {
            method  : "PATCH",
            headers : { "Content-Type" : "application/json" },
            body    : JSON.stringify({
                name         : name,
                registration : registration,
                email        : email,
                phone        : phone,
                approval     : approval,
                isactive     : isactive,
            }),
        });
        navigation.navigate("Employees");
        setSaving(false);
    };

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Funcionário</Text>

            <Text style={styles.label}>Nome</Text>
            <TextInput
                value={name}
                onChangeText={setName}
                style={styles.input}
            />

            <Text style={styles.label}>Matrícula</Text>
            <TextInput
                value={registration}
                onChangeText={setRegistration}
                style={styles.input}
            />

            <Text style={styles.label}>Email</Text>
            <TextInput
                value={email}
                onChangeText={setEmail}
                style={styles.input}
            />

            <Text style={styles.label}>Telefone</Text>
            <TextInput
                value={phone}
                onChangeText={setPhone}
                style={styles.input}
            />

            <Text style={styles.label}>Aprovado Em</Text>
            <TextInput
                value={approval}
                onChangeText={setApproval}
                style={styles.input}
            />

            <View style={styles.switchRow}>
                <Text style={styles.label}>Ativo</Text>
                <Switch value={isactive} onValueChange={setIsActive}/>
            </View>

            {saving
                ? <ActivityIndicator size="large" color="#4B7BE5" />
                : <Button title="Salvar" onPress={handleSave} color="#4B7BE5" />
            }
            <Button title="Voltar" onPress={() => navigation.navigate("Employees")} />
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
    Button: {
        marginVertical : 12,
    },
});

export default EditEmployeeScreen;
