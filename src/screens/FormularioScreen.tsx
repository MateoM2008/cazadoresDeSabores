
import {
    StyleSheet,
    Text,
    View,
    TouchableOpacity,
    Image,
    TextInput,
    Alert,
    ScrollView,
    KeyboardAvoidingView,
    Platform
} from 'react-native';

import { useSQLiteContext } from 'expo-sqlite';
import React, { useState, useEffect } from 'react';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';

export default function FormularioScreen({ navigation, route }: any) {

    const db = useSQLiteContext();

    // Recibir datos cuando vamos a editar
    const idEdicion = route.params?.id;

    const tituloEdicion = route.params?.tituloActual || '';

    const califEdicion =
        route.params?.calificacionActual?.toString() || '';

    const comenEdicion = route.params?.comentariosActuales || '';

    const fotoEdicion = route.params?.fotoActual || '';

    // Estados
    const [titulo, setTitulo] = useState(tituloEdicion);

    const [calificacion, setCalificacion] = useState(califEdicion);

    const [comentarios, setComentarios] = useState(comenEdicion);

    const [fotoPreview, setFotoPreview] = useState<string | null>(
        fotoEdicion || null
    );

    const [guardando, setGuardando] = useState(false);

    // Cargar datos cuando se abre otro registro
    useEffect(() => {

        setTitulo(tituloEdicion);
        setCalificacion(califEdicion);
        setComentarios(comenEdicion);
        setFotoPreview(fotoEdicion || null);

    }, [idEdicion, tituloEdicion, califEdicion, comenEdicion, fotoEdicion]);

    // ABRIR CAMARA
    const abrirCamara = async () => {

        const { status } =
            await ImagePicker.requestCameraPermissionsAsync();

        if (status !== 'granted') {

            Alert.alert(
                'Permiso denegado',
                'Necesitamos permiso para utilizar la cámara.'
            );

            return;
        }

        const resultado = await ImagePicker.launchCameraAsync({

            base64: true,

            quality: 0.3,

            allowsEditing: true,

            aspect: [4, 3]

        });

        if (
            !resultado.canceled &&
            resultado.assets[0].base64
        ) {

            setFotoPreview(resultado.assets[0].base64);

        }

    };

    // GUARDAR O ACTUALIZAR
    const guardarFormulario = async () => {

        if (
            !titulo.trim() ||
            !calificacion.trim() ||
            !comentarios.trim() ||
            !fotoPreview
        ) {

            Alert.alert(
                'Campos incompletos',
                'Ingresa todos los datos y toma una fotografía.'
            );

            return;
        }

        const nota = Number(calificacion);

        if (
            !Number.isInteger(nota) ||
            nota < 0 ||
            nota > 10
        ) {

            Alert.alert(
                'Calificación incorrecta',
                'La calificación debe estar entre 0 y 10.'
            );

            return;
        }

        setGuardando(true);

        try {

            const fechaActual = new Date().toLocaleDateString('es-EC');

            if (idEdicion) {

                // ACTUALIZAR REGISTRO
                await db.runAsync(

                    `UPDATE registros
                    SET titulo = ?,
                        calificacion = ?,
                        comentarios = ?,
                        fotoBase64 = ?,
                        fecha = ?
                    WHERE id = ?`,

                    [
                        titulo.trim(),
                        nota,
                        comentarios.trim(),
                        fotoPreview,
                        fechaActual,
                        idEdicion
                    ]

                );

                Alert.alert(
                    'Éxito',
                    'Formulario actualizado correctamente.'
                );

            } else {

                // INSERTAR REGISTRO
                await db.runAsync(

                    `INSERT INTO registros
                    (titulo, calificacion, comentarios, fotoBase64, fecha)
                    VALUES (?, ?, ?, ?, ?)`,

                    [
                        titulo.trim(),
                        nota,
                        comentarios.trim(),
                        fotoPreview,
                        fechaActual
                    ]

                );

                Alert.alert(
                    'Éxito',
                    'Formulario guardado correctamente.'
                );

            }

            navigation.goBack();

        } catch (error) {

            console.log(error);

            Alert.alert(
                'Error',
                'No se pudo guardar el formulario.'
            );

        } finally {

            setGuardando(false);

        }

    };

    return (

        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >

            <ScrollView
                contentContainerStyle={styles.contenido}
                keyboardShouldPersistTaps="handled"
            >

                <Text style={styles.tituloPrincipal}>
                    {idEdicion
                        ? 'Editar descubrimiento'
                        : 'Nuevo descubrimiento'}
                </Text>

                <Text style={styles.subtitulo}>
                    Registra tus experiencias gastronómicas
                </Text>

                {/* FOTOGRAFIA */}

                <Text style={styles.label}>
                    Fotografía del plato
                </Text>

                <View style={styles.contenedorFoto}>

                    {fotoPreview ? (

                        <Image
                            source={{
                                uri: `data:image/jpeg;base64,${fotoPreview}`
                            }}
                            style={styles.imagen}
                        />

                    ) : (

                        <View style={styles.fotoVacia}>

                            <Ionicons
                                name="camera-outline"
                                size={60}
                                color="#E63946"
                            />

                            <Text style={styles.textoFoto}>
                                Aún no tienes una fotografía
                            </Text>

                        </View>

                    )}

                </View>

                <TouchableOpacity
                    style={styles.botonCamara}
                    onPress={abrirCamara}
                >

                    <Ionicons
                        name="camera"
                        size={22}
                        color="#FFFFFF"
                    />

                    <Text style={styles.textoBoton}>
                        {fotoPreview
                            ? 'Tomar otra fotografía'
                            : 'Tomar fotografía'}
                    </Text>

                </TouchableOpacity>

                {/* TITULO */}

                <Text style={styles.label}>
                    Nombre del plato o sabor
                </Text>

                <TextInput
                    style={styles.input}
                    placeholder="Ej: Encebollado"
                    value={titulo}
                    onChangeText={setTitulo}
                />

                {/* CALIFICACION */}

                <Text style={styles.label}>
                    Calificación (0 - 10)
                </Text>

                <View style={styles.inputConIcono}>

                    <Ionicons
                        name="star"
                        size={22}
                        color="#F4B400"
                    />

                    <TextInput
                        style={styles.inputCalificacion}
                        placeholder="Ingresa una calificación"
                        value={calificacion}
                        onChangeText={setCalificacion}
                        keyboardType="number-pad"
                        maxLength={2}
                    />

                </View>

                {/* COMENTARIOS */}

                <Text style={styles.label}>
                    Comentarios
                </Text>

                <TextInput
                    style={styles.inputComentarios}
                    placeholder="Describe tu experiencia..."
                    value={comentarios}
                    onChangeText={setComentarios}
                    multiline
                    numberOfLines={5}
                    textAlignVertical="top"
                />

                {/* GUARDAR */}

                <TouchableOpacity
                    style={styles.botonGuardar}
                    onPress={guardarFormulario}
                    disabled={guardando}
                >

                    <Ionicons
                        name="save-outline"
                        size={23}
                        color="#FFFFFF"
                    />

                    <Text style={styles.textoGuardar}>
                        {guardando
                            ? 'Guardando...'
                            : idEdicion
                                ? 'Actualizar formulario'
                                : 'Guardar formulario'}
                    </Text>

                </TouchableOpacity>

            </ScrollView>

        </KeyboardAvoidingView>

    );

}

const styles = StyleSheet.create({

    container: {
        flex: 1,
        backgroundColor: '#F5F5F5'
    },

    contenido: {
        padding: 20,
        paddingBottom: 40
    },

    tituloPrincipal: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#222222'
    },

    subtitulo: {
        fontSize: 14,
        color: '#888888',
        marginTop: 5,
        marginBottom: 20
    },

    label: {
        fontSize: 15,
        fontWeight: 'bold',
        color: '#333333',
        marginBottom: 8,
        marginTop: 15
    },

    contenedorFoto: {
        height: 220,
        backgroundColor: '#FFFFFF',
        borderRadius: 15,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: '#DDDDDD'
    },

    fotoVacia: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center'
    },

    imagen: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover'
    },

    textoFoto: {
        color: '#888888',
        marginTop: 10,
        fontSize: 14
    },

    botonCamara: {
        flexDirection: 'row',
        backgroundColor: '#333333',
        padding: 14,
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 12,
        gap: 10
    },

    textoBoton: {
        color: '#FFFFFF',
        fontSize: 15,
        fontWeight: 'bold'
    },

    input: {
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#DDDDDD',
        borderRadius: 10,
        padding: 14,
        fontSize: 15
    },

    inputConIcono: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#DDDDDD',
        borderRadius: 10,
        paddingHorizontal: 14
    },

    inputCalificacion: {
        flex: 1,
        padding: 14,
        marginLeft: 8,
        fontSize: 15
    },

    inputComentarios: {
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#DDDDDD',
        borderRadius: 10,
        padding: 14,
        height: 120,
        fontSize: 15
    },

    botonGuardar: {
        flexDirection: 'row',
        backgroundColor: '#E63946',
        padding: 16,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 30,
        gap: 10
    },

    textoGuardar: {
        color: '#FFFFFF',
        fontWeight: 'bold',
        fontSize: 16
    }

});
