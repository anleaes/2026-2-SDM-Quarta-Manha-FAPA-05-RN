// NOTE: Login system only works in a browser since `localStorage` is a browser only function
// `localStorage` also does not encrypt the token, so it's visible to anyone with file system access

import { Ionicons } from '@expo/vector-icons';
import { DrawerScreenProps } from '@react-navigation/drawer';
import { useFocusEffect } from 'expo-router';
import React, { useCallback, useState, useEffect } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, TextInput, TouchableOpacity, View, Button } from 'react-native';
import { DrawerParamList } from '../../navigation/DrawerNavigator';
import { API_URL } from "../../api/client";

const LoginScreen = ({ navigation }: Props) => {

    const [username, setUsername] = useState<string>("");
    const [password, setPassword] = useState<string>("");
    const [token, setToken]       = useState<string | null>(localStorage.getItem("token"));
    const [error, setError]       = useState<string>("");
    const [loading, setLoading]   = useState(false);

    const login = async (): Promise<void> => {
        setLoading(true);
        const response = await fetch(`${API_URL}token-autenticacao/`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ username, password }),
        });
        const data = await response.json();
        localStorage.setItem("token", data.token);
        setToken(data.token);
        setLoading(false);
    };

    const logout = async(): Promise<void> => {
        localStorage.removeItem("token");
        setToken(null);
    };

    if (token) {
        return (
            <View style={styles.container}>
                <View style={styles.card}>
                    <Text style={styles.title}>Logado</Text>
                    <Button title="Sair" onPress={logout}/>
                </View>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Login</Text>
            <View style={styles.card}>
                <Text style={styles.label}>Usuário</Text>
                <TextInput
                    style={styles.input}
                    value={username}
                    onChangeText={setUsername}
                    autoCorrect={false}
                    autoCapitalize="none"
                />

                <Text style={styles.label}>Senha</Text>
                <TextInput
                    style={styles.input}
                    secureTextEntry
                    value={password}
                    onChangeText={setPassword}
                />

                {loading ? (
                    <ActivityIndicator size="large" color="#4B7BE5"/>
                ) : (
                    <TouchableOpacity
                        style={styles.editButton}
                        onPress={login}
                    >
                        <Text style={styles.editText}>Entrar</Text>
                    </TouchableOpacity>
                )}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
        paddingHorizontal: 16,
        paddingTop: 16,
    },
    title: {
        fontSize: 22,
        fontWeight: 'bold',
        marginBottom: 12,
        color: '#333',
        alignSelf: 'center',
    },
    card: {
        backgroundColor: '#f0f4ff',
        padding: 16,
        borderRadius: 10,
        marginBottom: 12,
        elevation: 2,
        shadowColor: '#000',
        shadowOpacity: 0.05,
        shadowOffset: { width: 0, height: 2 },
        shadowRadius: 4,
    },
    editButton: {
        backgroundColor: '#4B7BE5',
        padding: 8,
        borderRadius: 6,
    },
    editText: {
        color: '#fff',
        fontWeight: '500'
    },
    row: {
        flexDirection: 'row',
        marginTop: 8,
        alignSelf: 'flex-end'
    },
    input: {
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 8,
        padding: 10,
        marginBottom: 12,
    },
});

export default LoginScreen;
