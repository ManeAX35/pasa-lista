import React, { useCallback, useMemo, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types/navigation';
import { Alumno } from '../types';
import { listarAlumnosActivos } from '../db/alumnosRepo';
import { Paleta } from '../utils/theme';
import { useTheme } from '../context/ThemeContext';
import AgregarAlumnosModal from '../components/AgregarAlumnosModal';
import EditarAlumnosModal from '../components/EditarAlumnosModal';
import RegistrarAsistenciaModal from '../components/RegistrarAsistenciaModal';

type Props = NativeStackScreenProps<RootStackParamList, 'GrupoDetalle'>;

export default function GrupoDetalleScreen({ route, navigation }: Props) {
  const { grupoId, grupoNombre } = route.params;
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const styles = useMemo(() => crearEstilos(colors), [colors]);
  const [alumnos, setAlumnos] = useState<Alumno[]>([]);
  const [modalAgregar, setModalAgregar] = useState(false);
  const [modalEditar, setModalEditar] = useState(false);
  const [modalAsistencia, setModalAsistencia] = useState(false);

  const cargar = useCallback(() => {
    listarAlumnosActivos(grupoId).then(setAlumnos);
  }, [grupoId]);

  useFocusEffect(cargar);

  React.useEffect(() => {
    navigation.setOptions({ title: grupoNombre });
  }, [grupoNombre]);

  return (
    <View style={styles.container}>
      <View style={styles.acciones}>
        <TouchableOpacity style={styles.boton} onPress={() => setModalAgregar(true)}>
          <Text style={styles.botonTexto}>Agregar alumnos</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.boton} onPress={() => setModalEditar(true)}>
          <Text style={styles.botonTexto}>Editar alumnos</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={alumnos}
        keyExtractor={(a) => String(a.id)}
        contentContainerStyle={styles.lista}
        ListEmptyComponent={<Text style={styles.vacio}>Sin alumnos. Agrégalos con el botón de arriba.</Text>}
        renderItem={({ item }) => (
          <View style={styles.fila}>
            <Text style={styles.nombre}>{item.nombre}</Text>
          </View>
        )}
      />

      <View style={[styles.footer, { paddingBottom: 16 + insets.bottom }]}>
        <TouchableOpacity
          style={styles.botonSecundario}
          onPress={() => navigation.navigate('TablaAsistencia', { grupoId, grupoNombre })}
        >
          <Text style={styles.botonSecundarioTexto}>Ver tabla</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.botonPrimario} onPress={() => setModalAsistencia(true)}>
          <Text style={styles.botonPrimarioTexto}>Registrar asistencia</Text>
        </TouchableOpacity>
      </View>

      <AgregarAlumnosModal
        visible={modalAgregar}
        grupoId={grupoId}
        onClose={() => setModalAgregar(false)}
        onAgregado={() => {
          setModalAgregar(false);
          cargar();
        }}
      />
      <EditarAlumnosModal
        visible={modalEditar}
        grupoId={grupoId}
        onClose={() => setModalEditar(false)}
        onCambiado={cargar}
      />
      <RegistrarAsistenciaModal
        visible={modalAsistencia}
        grupoId={grupoId}
        onClose={() => setModalAsistencia(false)}
      />
    </View>
  );
}

function crearEstilos(colors: Paleta) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.fondo },
    acciones: { flexDirection: 'row', gap: 10, padding: 16, paddingBottom: 0 },
    boton: {
      flex: 1,
      borderWidth: 1,
      borderColor: colors.borde,
      borderRadius: 10,
      paddingVertical: 10,
      alignItems: 'center',
    },
    botonTexto: { color: colors.texto, fontWeight: '600', fontSize: 13 },
    lista: { padding: 16 },
    vacio: { color: colors.textoSecundario, textAlign: 'center', marginTop: 40 },
    fila: {
      backgroundColor: colors.tarjeta,
      borderRadius: 10,
      padding: 14,
      marginBottom: 8,
      borderWidth: 1,
      borderColor: colors.borde,
    },
    nombre: { color: colors.texto, fontSize: 15 },
    footer: {
      flexDirection: 'row',
      gap: 10,
      padding: 16,
      borderTopWidth: 1,
      borderTopColor: colors.borde,
    },
    botonSecundario: {
      flex: 1,
      borderWidth: 1,
      borderColor: colors.primario,
      borderRadius: 10,
      paddingVertical: 12,
      alignItems: 'center',
    },
    botonSecundarioTexto: { color: colors.primario, fontWeight: '600' },
    botonPrimario: { flex: 2, backgroundColor: colors.primario, borderRadius: 10, paddingVertical: 12, alignItems: 'center' },
    botonPrimarioTexto: { color: '#FFFFFF', fontWeight: '700' },
  });
}
