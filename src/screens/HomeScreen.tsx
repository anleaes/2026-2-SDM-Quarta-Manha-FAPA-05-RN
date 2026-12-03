import { DrawerScreenProps } from '@react-navigation/drawer';
import React from 'react';
import { Text, View, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import { DrawerParamList } from 'navigation/DrawerNavigator';
import { useNavigation } from '@react-navigation/native';
import { LoginScreen} from "accounts/LoginScreen";

type Props = DrawerScreenProps<DrawerParamList, 'Home'>;

const HomeScreen = ({ navigation }: Props) => {
    const routes = navigation.getState().routeNames.filter(
        (name: string) => name != "Home" && !name.startsWith("Edit") && !name.startsWith("Create")
    );

    return (
        <View style={styles.container}>
            <Text style={styles.title}>CarRentalApp</Text>
            <FlatList
                data={routes}
                keyExtractor={(item) => item}
                renderItem={({item}) => (
                    <TouchableOpacity onPress={() => navigation.navigate(item)}>
                        <Text style={styles.label}>{item}</Text>
                    </TouchableOpacity>
                )}
                contentContainerStyle={{ paddingBottom: 20 }}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex            : 1,
        alignItems      : "center",
        justifyContent  : "center",
        paddingVertical : 6,
    },
    title: {
        paddingBottom : 12,
        fontSize      : 40,
        fontWeight    : "bold",
    },
    label: {
        padding    : 6,
        textAlign  : "center",
        fontWeight : '600',
    },
    labelHovered: {
        color: "red",
    },
});

export default HomeScreen;
