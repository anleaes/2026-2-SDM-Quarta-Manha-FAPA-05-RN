import DrawerNavigator from '@/navigation/DrawerNavigator';
import { NavigationContainer, NavigationIndependentTree } from '@react-navigation/native';
import { registerRootComponent } from 'expo';

export default function App () {
    return (
        <NavigationIndependentTree>
            <NavigationContainer>
                <DrawerNavigator />
            </NavigationContainer>
        </NavigationIndependentTree>
    )
};

// registerRootComponent(App);
