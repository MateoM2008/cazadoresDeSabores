
import { Text, View, ActivityIndicator, StyleSheet } from 'react-native';
import { SQLiteProvider } from 'expo-sqlite';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { NavigationContainer } from '@react-navigation/native';
import { useEffect, useState } from 'react';

import { initDatabase } from './src/database/db';
import ListaScreen from './src/screens/ListaScreen';
import FormularioScreen from './src/screens/FormularioScreen';

const Stack = createNativeStackNavigator();

export default function App() {

  const [dbLista, setDbLista] = useState(false);

  useEffect(() => {

    const preparaDb = async () => {
      try {
        await initDatabase();
        setDbLista(true);
      } catch (error) {
        console.log('Error al iniciar la base de datos:', error);
      }
    };

    preparaDb();

  }, []);

  if (!dbLista) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#E63946" />
        <Text style={styles.loadingText}>
          Cargando base de datos...
        </Text>
      </View>
    );
  }

  return (
    <SQLiteProvider databaseName="casadores.db">

      <NavigationContainer>

        <Stack.Navigator
          screenOptions={{
            headerStyle: {
              backgroundColor: '#1B1B1B'
            },
            headerTintColor: '#FFFFFF',
            headerTitleStyle: {
              fontWeight: 'bold'
            }
          }}
        >

          <Stack.Screen
            name="Lista formularios"
            component={ListaScreen}
            options={{
              title: 'Cazador de Sabores'
            }}
          />

          <Stack.Screen
            name="NuevoFormulario"
            component={FormularioScreen}
            options={{
              title: 'Registrar formulario'
            }}
          />

        </Stack.Navigator>

      </NavigationContainer>

    </SQLiteProvider>
  );
}

const styles = StyleSheet.create({

  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F5F5'
  },

  loadingText: {
    marginTop: 15,
    fontSize: 16,
    color: '#333'
  }

});
