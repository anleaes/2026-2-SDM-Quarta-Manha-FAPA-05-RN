import { Ionicons } from "@expo/vector-icons";
import { createDrawerNavigator } from "@react-navigation/drawer";
import CustomDrawerContent from "../components/CustomDrawerContent";
import LoginScreen from "../screens/accounts/LoginScreen";

import ClientsScreen, { Client } from "../screens/clients/ClientsScreen";
import CreateClientScreen from "../screens/clients/CreateClientScreen";
import EditClientScreen from "../screens/clients/EditClientScreen";

import BrandsScreen, { Brand } from "../screens/brands/BrandsScreen";
import CreateBrandScreen from "../screens/brands/CreateBrandScreen";
import EditBrandScreen from "../screens/brands/EditBrandScreen";

import CategoriesScreen, {
  Category,
} from "../screens/categories/CategoriesScreen";
import CreateCategoryScreen from "../screens/categories/CreateCategoryScreen";
import EditCategoryScreen from "../screens/categories/EditCategoryScreen";

import CnhsScreen, { CNH } from "../screens/cnhs/CnhsScreen";
import CreateCnhScreen from "../screens/cnhs/CreateCnhScreen";
import EditCnhScreen from "../screens/cnhs/EditCnhScreen";

import CreateEmployeeScreen from "../screens/employees/CreateEmployeeScreen";
import EditEmployeeScreen from "../screens/employees/EditEmployeeScreen";
import EmployeesScreen, {
  Employee,
} from "../screens/employees/EmployeesScreen";

import HomeScreen from "../screens/HomeScreen";

import CreateVehicleModelScreen from "../screens/vehicleModels/CreateVehicleModelScreen";
import EditVehicleModelScreen from "../screens/vehicleModels/EditVehicleModelScreen";
import VehicleModelsScreen, {
  VehicleModel,
} from "../screens/vehicleModels/VehicleModelsScreen";

import CreateVehicleScreen from "../screens/vehicles/CreateVehicleScreen";
import EditVehicleScreen from "../screens/vehicles/EditVehicleScreen";
import VehiclesScreen, { Vehicle } from "../screens/vehicles/VehiclesScreen";

import CreateMaintenanceScreen from "../screens/maintenance/CreateMaintenanceScreen";
import EditMaintenanceScreen from "../screens/maintenance/EditMaintenanceScreen";
import MaintenanceScreen, {
  Maintenance,
} from "../screens/maintenance/MaintenanceScreen";

import CreateInspectionScreen from "../screens/inspections/CreateInspectionScreen";
import EditInspectionScreen from "../screens/inspections/EditInspectionScreen";
import InspectionsScreen, {
  Inspection,
} from "../screens/inspections/InspectionsScreen";

import CreatePaymentScreen from "../screens/payments/CreatePaymentScreen";
import EditPaymentScreen from "../screens/payments/EditPaymentScreen";
import PaymentsScreen, { Payment } from "../screens/payments/PaymentsScreen";

import CreateProtectionScreen from "../screens/protections/CreateProtectionsScreen";
import EditProtectionScreen from "../screens/protections/EditProtectionScreen";
import ProtectionsScreen, { Protection } from "../screens/protections/ProtectionsScreen";

import CreateReservationScreen from "../screens/reservations/CreateReservationScreen";
import EditReservationScreen from "../screens/reservations/EditReservationScreen";
import ReservationsScreen, { Reservation } from "../screens/reservations/ReservationsScreen";

import CreateRentalScreen from "../screens/rentals/CreateRentalScreen";
import EditRentalScreen from "../screens/rentals/EditRentalScreen";
import RentalsScreen, { Rental } from "../screens/rentals/RentalsScreen";

export type DrawerParamList = {
  Home                : undefined;
  Login: undefined;


  Employees           : undefined;
  CreateEmployee      : undefined;
  EditEmployee        : { employee: Employee };


  Brands              : undefined;
  CreateBrand         : undefined;
  EditBrand           : { brand: Brand };


  Categories          : undefined;
  CreateCategory      : undefined;
  EditCategory        : { category: Category };


  VehicleModels       : undefined;
  CreateVehicleModel  : undefined;
  EditVehicleModel    : { vehicleModel: VehicleModel };


  Vehicles            : undefined;
  CreateVehicle       : undefined;
  EditVehicle         : { vehicle: Vehicle };


  Cnhs                : undefined;
  CreateCnh           : undefined;
  EditCnh             : { cnh: CNH };


  Maintenance         : undefined;
  CreateMaintenance   : undefined;
  EditMaintenance     : { maintenance: Maintenance };


  Inspections         : undefined;
  CreateInspection    : undefined;
  EditInspection      : { inspection: Inspection };


  Payments            : undefined;
  CreatePayment       : undefined;
  EditPayment         : { payment: Payment };


  Clients             : undefined;
  CreateClient        : undefined;
  EditClient          : { client: Client };

  Protections         : undefined;
  CreateProtection    : undefined;
  EditProtection      : { protection: Protection };

  Reservations        : undefined;
  CreateReservation   : undefined;
  EditReservation     : { reservation: Reservation };

  Rentals             : undefined;
  CreateRental        : undefined;
  EditRental          : { rental: Rental };
};

const Drawer = createDrawerNavigator<DrawerParamList>();

const DrawerNavigator = () => {
  return (
    <Drawer.Navigator
      initialRouteName="Home"
      drawerContent={(props) => <CustomDrawerContent {...props} />}
      screenOptions={{
        drawerActiveTintColor: "#4B7BE5",
        drawerLabelStyle: { marginLeft: 0, fontSize: 16 },
        drawerStyle: { backgroundColor: "#fff", width: 250 },
        headerStyle: { backgroundColor: "#4B7BE5" },
        headerTintColor: "#fff",
      }}
    >
      <Drawer.Screen
        name="Home"
        component={HomeScreen}
        options={{
          drawerIcon: ({ color, size }) => (
            <Ionicons name="home-outline" size={size} color={color} />
          ),
          title: "Início",
        }}
      />

      <Drawer.Screen
        name="Login"
        component={LoginScreen}
        options={{
          drawerIcon: ({ color, size }) => (
            <Ionicons name="id-card-outline" size={size} color={color} />
          ),
          title: "Login",
        }}
      />

      <Drawer.Screen
        name="Employees"
        component={EmployeesScreen}
        options={{
          drawerIcon: ({ color, size }) => (
            <Ionicons name="person-outline" size={size} color={color} />
          ),
          title: "Funcionários",
        }}
      />

      <Drawer.Screen
        name="CreateEmployee"
        component={CreateEmployeeScreen}
        options={{
          title: "Criar Funcionário",
          drawerItemStyle: { display: "none" },
        }}
      />

      <Drawer.Screen
        name="EditEmployee"
        component={EditEmployeeScreen}
        options={{
          title: "Editar Funcionário",
          drawerItemStyle: { display: "none" },
        }}
      />

      <Drawer.Screen
        name="Brands"
        component={BrandsScreen}
        options={{
          drawerIcon: ({ color, size }) => (
            <Ionicons name="pricetag-outline" size={size} color={color} />
          ),
          title: "Marcas",
        }}
      />

      <Drawer.Screen
        name="CreateBrand"
        component={CreateBrandScreen}
        options={{
          title: "Criar Marca",
          drawerItemStyle: { display: "none" },
        }}
      />

      <Drawer.Screen
        name="EditBrand"
        component={EditBrandScreen}
        options={{
          title: "Editar Marca",
          drawerItemStyle: { display: "none" },
        }}
      />

      <Drawer.Screen
        name="Categories"
        component={CategoriesScreen}
        options={{
          drawerIcon: ({ color, size }) => (
            <Ionicons name="list-outline" size={size} color={color} />
          ),
          title: "Categorias",
        }}
      />

      <Drawer.Screen
        name="CreateCategory"
        component={CreateCategoryScreen}
        options={{
          title: "Criar Categoria",
          drawerItemStyle: { display: "none" },
        }}
      />
      <Drawer.Screen
        name="EditCategory"
        component={EditCategoryScreen}
        options={{
          title: "Editar Categoria",
          drawerItemStyle: { display: "none" },
        }}
      />

      <Drawer.Screen
        name="VehicleModels"
        component={VehicleModelsScreen}
        options={{
          drawerIcon: ({ color, size }) => (
            <Ionicons name="car-outline" size={size} color={color} />
          ),
          title: "Modelos de Veículos",
        }}
      />

      <Drawer.Screen
        name="CreateVehicleModel"
        component={CreateVehicleModelScreen}
        options={{
          title: "Criar Modelo de Veículo",
          drawerItemStyle: { display: "none" },
        }}
      />

      <Drawer.Screen
        name="EditVehicleModel"
        component={EditVehicleModelScreen}
        options={{
          title: "Editar Modelo de Veículo",
          drawerItemStyle: { display: "none" },
        }}
      />

      <Drawer.Screen
        name="Vehicles"
        component={VehiclesScreen}
        options={{
          drawerIcon: ({ color, size }) => (
            <Ionicons name="car-sport-outline" size={size} color={color} />
          ),
          title: "Veículos",
        }}
      />

      <Drawer.Screen
        name="CreateVehicle"
        component={CreateVehicleScreen}
        options={{
          title: "Criar Veículo",
          drawerItemStyle: { display: "none" },
        }}
      />

      <Drawer.Screen
        name="EditVehicle"
        component={EditVehicleScreen}
        options={{
          title: "Editar Veículo",
          drawerItemStyle: { display: "none" },
        }}
      />

      <Drawer.Screen
        name="Cnhs"
        component={CnhsScreen}
        options={{
          drawerIcon: ({ color, size }) => (
            <Ionicons name="card-outline" size={size} color={color} />
          ),
          title: "CNHs",
        }}
      />

      <Drawer.Screen
        name="CreateCnh"
        component={CreateCnhScreen}
        options={{
          title: "Criar CNH",
          drawerItemStyle: { display: "none" },
        }}
      />

      <Drawer.Screen
        name="EditCnh"
        component={EditCnhScreen}
        options={{
          title: "Editar CNH",
          drawerItemStyle: { display: "none" },
        }}
      />

      <Drawer.Screen
        name="Maintenance"
        component={MaintenanceScreen}
        options={{
          drawerIcon: ({ color, size }) => (
            <Ionicons name="build-outline" size={size} color={color} />
          ),
          title: "Manutenções",
        }}
      />

      <Drawer.Screen
        name="CreateMaintenance"
        component={CreateMaintenanceScreen}
        options={{
          title: "Criar Manutenção",
          drawerItemStyle: { display: "none" },
        }}
      />

      <Drawer.Screen
        name="EditMaintenance"
        component={EditMaintenanceScreen}
        options={{
          title: "Editar Manutenção",
          drawerItemStyle: { display: "none" },
        }}
      />

      <Drawer.Screen
        name="Inspections"
        component={InspectionsScreen}
        options={{
          drawerIcon: ({ color, size }) => (
            <Ionicons name="settings-outline" size={size} color={color} />
          ),
          title: "Vistorias",
        }}
      />

      <Drawer.Screen
        name="CreateInspection"
        component={CreateInspectionScreen}
        options={{
          title: "Criar Vistoria",
          drawerItemStyle: { display: "none" },
        }}
      />

      <Drawer.Screen
        name="EditInspection"
        component={EditInspectionScreen}
        options={{
          title: "Editar Vistoria",
          drawerItemStyle: { display: "none" },
        }}
      />

      <Drawer.Screen
        name="Payments"
        component={PaymentsScreen}
        options={{
          drawerIcon: ({ color, size }) => (
            <Ionicons name="wallet-outline" size={size} color={color} />
          ),
          title: "Pagamentos",
        }}
      />

      <Drawer.Screen
        name="CreatePayment"
        component={CreatePaymentScreen}
        options={{
          title: "Criar Pagamento",
          drawerItemStyle: { display: "none" },
        }}
      />

      <Drawer.Screen
        name="EditPayment"
        component={EditPaymentScreen}
        options={{
          title: "Editar Pagamento",
          drawerItemStyle: { display: "none" },
        }}
      />

      <Drawer.Screen
        name="Clients"
        component={ClientsScreen}
        options={{
          drawerIcon: ({ color, size }) => (
            <Ionicons name="people-outline" size={size} color={color} />
          ),
          title: "Clientes",
        }}
      />

      <Drawer.Screen
        name="CreateClient"
        component={CreateClientScreen}
        options={{
          title: "Criar Cliente",
          drawerItemStyle: { display: "none" },
        }}
      />

      <Drawer.Screen
        name="EditClient"
        component={EditClientScreen}
        options={{
          title: "Editar Cliente",
          drawerItemStyle: { display: "none" },
        }}
      />

      <Drawer.Screen
        name="Protections"
        component={ProtectionsScreen}
        options={{
          drawerIcon: ({ color, size }) => (
            <Ionicons name="shield-checkmark-outline" size={size} color={color} />
          ),
          title: "Proteções",
        }}
      />

      <Drawer.Screen
        name="CreateProtection"
        component={CreateProtectionScreen}
        options={{
          title: "Criar Proteção",
          drawerItemStyle: { display: "none" },
        }}
      />

      <Drawer.Screen
        name="EditProtection"
        component={EditProtectionScreen}
        options={{
          title: "Editar Proteção",
          drawerItemStyle: { display: "none" },
        }}
      />

      <Drawer.Screen
        name="Reservations"
        component={ReservationsScreen}
        options={{
          drawerIcon: ({ color, size }) => (
            <Ionicons name="calendar-outline" size={size} color={color} />
          ),
          title: "Reservas",
        }}
      />

      <Drawer.Screen
        name="CreateReservation"
        component={CreateReservationScreen}
        options={{
          title: "Criar Reserva",
          drawerItemStyle: { display: "none" },
        }}
      />

      <Drawer.Screen
        name="EditReservation"
        component={EditReservationScreen}
        options={{
          title: "Editar Reserva",
          drawerItemStyle: { display: "none" },
        }}
      />

      <Drawer.Screen
        name="Rentals"
        component={RentalsScreen}
        options={{
          drawerIcon: ({ color, size }) => (
            <Ionicons name="car-sport-outline" size={size} color={color} />
          ),
          title: "Locações",
        }}
      />

      <Drawer.Screen
        name="CreateRental"
        component={CreateRentalScreen}
        options={{
          title: "Criar Locação",
          drawerItemStyle: { display: "none" },
        }}
      />

      <Drawer.Screen
        name="EditRental"
        component={EditRentalScreen}
        options={{
          title: "Editar Locação",
          drawerItemStyle: { display: "none" },
        }}
      />
      
    </Drawer.Navigator>
  );
};

export default DrawerNavigator;
