import { Ionicons } from '@expo/vector-icons';
import { createDrawerNavigator } from '@react-navigation/drawer';
import React from 'react';
import CustomDrawerContent from '../components/CustomDrawerContent';
import EmployeesScreen, { Employee } from '../screens/employees/EmployeesScreen';
import CreateEmployeeScreen from '../screens/employees/CreateEmployeeScreen';
import EditEmployeeScreen from '../screens/employees/EditEmployeeScreen';
import LoginScreen, { Login } from '../screens/accounts/LoginScreen';
import HomeScreen from '../screens/HomeScreen';

export type DrawerParamList = {
    Home           : undefined;
    Employee       : undefined;
    CreateEmployee : undefined;
    EditEmployee   : { employee: Employee };
};

const Drawer = createDrawerNavigator<DrawerParamList>();

const DrawerNavigator = () => {
    return (
        <Drawer.Navigator
            initialRouteName="Home"
            drawerContent={(props) => <CustomDrawerContent {...props} />}
            screenOptions={{
                drawerActiveTintColor : '#4B7BE5',
                drawerLabelStyle      : { marginLeft: 0, fontSize: 16 },
                drawerStyle           : { backgroundColor: '#fff', width: 250 },
                headerStyle           : { backgroundColor: '#4B7BE5' },
                headerTintColor       : '#fff',
            }}
        >

            <Drawer.Screen
                name="Home"
                component={HomeScreen}
                options={{
                    drawerIcon : ({ color, size }) => <Ionicons name="home-outline" size={size} color={color}  />,
                    title      : 'Início',
                }}
            />

            <Drawer.Screen
                name="Login"
                component={LoginScreen}
                options={{
                    drawerIcon : ({ color, size }) => <Ionicons name="settings-outline" size={size} color={color} />,
                    title      : "Login",
                }}
            />

            <Drawer.Screen
                name="Employees"
                component={EmployeesScreen}
                options={{
                    drawerIcon : ({ color, size }) => <Ionicons name="settings-outline" size={size} color={color} />,
                    title      : "Funcionários",
                }}
            />

            <Drawer.Screen
                name="CreateEmployee"
                component={CreateEmployeeScreen}
                options={{
                    title           : "Criar Funcionário",
                    drawerItemStyle : { display : "none" },
                }}
            />

            <Drawer.Screen
                name="EditEmployee"
                component={EditEmployeeScreen}
                options={{
                    title           : "Editar Funcionário",
                    drawerItemStyle : { display : "none" },
                }}
            />

        </Drawer.Navigator>
    );
};

export default DrawerNavigator;
