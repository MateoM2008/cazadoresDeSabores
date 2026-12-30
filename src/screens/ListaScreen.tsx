
import {
    StyleSheet,
    Text,
    View,
    TouchableOpacity,
    Image,
    FlatList,
    Alert
} from 'react-native';

import { useSQLiteContext } from 'expo-sqlite';
import { useState, useEffect } from 'react';
import { Ionicons } from '@expo/vector-icons';

type Formulario = {
    id: number;
    titulo: string;
    calificacion: number;
    comentarios: string;
    fotoBase64: string;
    fecha: string;
};

export default function ListaScreen({ navigation }: any) {

    const db = useSQLiteContext();

    const [formularios, setFormularios] = useState<Formulario[]>([]);

    // Cargar registros de SQLite
    const cargarFormularios = async () => {

        const resultado = await db.getAllAsync<Formulario>(
            'SELECT * FROM registros ORDER BY id DESC'
        );

        setFormularios(resultado);
    };

    // Actualizar lista cuando regresamos a esta pantalla
    useEffect(() => {

        const unsuscribe = navigation.addListener('focus', () => {
            cargarFormularios();
        });

        return unsuscribe;

    }, [navigation]);

    // Eliminar formulario
    const borrarFormulario = (id: number) => {

        Alert.alert(
            'Eliminar registro',
            '¿Estás seguro de eliminar este formulario?',
            [
                {
                    text: 'Cancelar',
                    style: 'cancel'
                },
                {
                    text: 'Eliminar',
                    style: 'destructive',
                    onPress: async () => {

                        await db.runAsync(
                            'DELETE FROM registros WHERE id = ?',
                            [id]
                        );

                        cargarFormularios();
                    }
                }
            ]
        );
    };

    // Abrir formulario para editar
    const editarFormulario = (item: Formulario) => {

        navigation.navigate('NuevoFormulario', {
            id: item.id,
            tituloActual: item.titulo,
            calificacionActual: item.calificacion,
            comentariosActuales: item.comentarios,
            fotoActual: item.fotoBase64
        });

    };

    return (

        <View style={styles.container}>

            <View style={styles.encabezado}>
                <Text style={styles.tituloPrincipal}>
                    Mis descubrimientos
                </Text>

                <Text style={styles.subtitulo}>
                    Tus sabores favoritos
                </Text>
            </View>

            <FlatList

                data={formularios}

                keyExtractor={(item) => item.id.toString()}

                contentContainerStyle={styles.lista}

                ListEmptyComponent={

                    <View style={styles.vacio}>

                        <Ionicons
                            name="restaurant-outline"
                            size={65}
                            color="#BBBBBB"
                        />

                        <Text style={styles.textoVacio}>
                            Aún no tienes formularios
                        </Text>

                        <Text style={styles.textoSecundario}>
                            Agrega tu primer descubrimiento
                        </Text>

                    </View>

                }

                renderItem={({ item }) => (

                    <View style={styles.card}>

                        <Image
                            source={{
                                uri: `data:image/jpeg;base64,${item.fotoBase64}`
                            }}
                            style={styles.imagen}
                        />

                        <View style={styles.contenido}>

                            <Text style={styles.nombre}>
                                {item.titulo}
                            </Text>

                            <View style={styles.calificacion}>

                                <Ionicons
                                    name="star"
                                    size={17}
                                    color="#F4B400"
                                />

                                <Text style={styles.textoCalificacion}>
                                    {item.calificacion}/10
                                </Text>

                            </View>

                            <Text style={styles.comentarios}>
                                {item.comentarios}
                            </Text>

                            <Text style={styles.fecha}>
                                {item.fecha}
                            </Text>

                            <View style={styles.botones}>

                                <TouchableOpacity
                                    style={styles.botonEditar}
                                    onPress={() => editarFormulario(item)}
                                >
                                    <Ionicons
                                        name="create-outline"
                                        size={23}
                                        color="#FFFFFF"
                                    />
                                </TouchableOpacity>

                                <TouchableOpacity
                                    style={styles.botonEliminar}
                                    onPress={() => borrarFormulario(item.id)}
                                >
                                    <Ionicons
                                        name="trash-outline"
                                        size={23}
                                        color="#FFFFFF"
                                    />
                                </TouchableOpacity>

                            </View>

                        </View>

                    </View>

                )}

            />

            {/* Botón flotante */}

            <TouchableOpacity

                style={styles.botonFlotante}

                onPress={() => navigation.navigate('NuevoFormulario')}

            >
                <Ionicons
                    name="add"
                    size={35}
                    color="#FFFFFF"
                />
            </TouchableOpacity>

        </View>
    );
}

const styles = StyleSheet.create({

    container: {
        flex: 1,
        backgroundColor: '#F5F5F5'
    },

    encabezado: {
        padding: 20,
        backgroundColor: '#FFFFFF'
    },

    tituloPrincipal: {
        fontSize: 23,
        fontWeight: 'bold',
        color: '#222222'
    },

    subtitulo: {
        fontSize: 14,
        color: '#888888',
        marginTop: 5
    },

    lista: {
        padding: 15,
        paddingBottom: 100
    },

    card: {
        flexDirection: 'row',
        backgroundColor: '#FFFFFF',
        borderRadius: 15,
        padding: 12,
        marginBottom: 15,
        elevation: 3
    },

    imagen: {
        width: 100,
        height: 120,
        borderRadius: 12
    },

    contenido: {
        flex: 1,
        marginLeft: 12
    },

    nombre: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#222222'
    },

    calificacion: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 5
    },

    textoCalificacion: {
        marginLeft: 5,
        color: '#555555',
        fontWeight: 'bold'
    },

    comentarios: {
        color: '#666666',
        marginTop: 7,
        fontSize: 13
    },

    fecha: {
        color: '#999999',
        fontSize: 11,
        marginTop: 7
    },

    botones: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        marginTop: 10,
        gap: 10
    },

    botonEditar: {
        backgroundColor: '#3498DB',
        padding: 8,
        borderRadius: 8
    },

    botonEliminar: {
        backgroundColor: '#E63946',
        padding: 8,
        borderRadius: 8
    },

    botonFlotante: {
        position: 'absolute',
        bottom: 25,
        right: 25,
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: '#E63946',
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 6
    },

    vacio: {
        alignItems: 'center',
        marginTop: 100
    },

    textoVacio: {
        fontSize: 17,
        fontWeight: 'bold',
        color: '#555555',
        marginTop: 15
    },

    textoSecundario: {
        color: '#999999',
        marginTop: 5
    }

});
