import { StatusBar } from 'expo-status-bar';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ThemeProvider, useTheme } from './src/context/ThemeContext';
import { RootStackParamList } from './src/types/navigation';
import HomeScreen from './src/screens/HomeScreen';
import GrupoDetalleScreen from './src/screens/GrupoDetalleScreen';
import TablaAsistenciaScreen from './src/screens/TablaAsistenciaScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

function Navegacion() {
  const { colors, esOscuro } = useTheme();
  const temaNav = {
    ...(esOscuro ? DarkTheme : DefaultTheme),
    colors: {
      ...(esOscuro ? DarkTheme.colors : DefaultTheme.colors),
      background: colors.fondo,
      card: colors.tarjeta,
      text: colors.texto,
      border: colors.borde,
      primary: colors.primario,
    },
  };

  return (
    <NavigationContainer theme={temaNav}>
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: colors.tarjeta },
          headerTintColor: colors.texto,
        }}
      >
        <Stack.Screen name="Home" component={HomeScreen} options={{ title: 'Pase de lista' }} />
        <Stack.Screen name="GrupoDetalle" component={GrupoDetalleScreen} options={{ title: 'Grupo' }} />
        <Stack.Screen name="TablaAsistencia" component={TablaAsistenciaScreen} options={{ title: 'Tabla de asistencia' }} />
      </Stack.Navigator>
      <StatusBar style={esOscuro ? 'light' : 'dark'} />
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <Navegacion />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
