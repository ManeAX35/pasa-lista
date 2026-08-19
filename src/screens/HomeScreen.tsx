import React, { useCallback, useMemo, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types/navigation';
import { Grupo } from '../types';
import { listarGrupos } from '../db/gruposRepo';
import { Paleta } from '../utils/theme';
import { useTheme } from '../context/ThemeContext';
import CrearGrupoModal from '../components/CrearGrupoModal';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

export default function HomeScreen({ navigation }: Props) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const styles = useMemo(() => crearEstilos(colors), [colors]);
  const [grupos, setGrupos] = useState<Grupo[]>([]);
  const [modalVisible, setModalVisible] = useState(false);

  const cargar = useCallback(() => {
    listarGrupos().then(setGrupos);
  }, []);

  useFocusEffect(cargar);

  return (
    <View style={styles.container}>
      <FlatList
        data={grupos}
        keyExtractor={(g) => String(g.id)}
        contentContainerStyle={[styles.lista, { paddingBottom: insets.bottom + 88 }]}
        ListEmptyComponent={<Text style={styles.vacio}>Sin grupos todavía. Crea uno con el botón +.</Text>}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.fila}
            onPress={() => navigation.navigate('GrupoDetalle', { grupoId: item.id, grupoNombre: item.nombre })}
          >
            <Text style={styles.nombreGrupo}>{item.nombre}</Text>
          </TouchableOpacity>
        )}
      />
      <TouchableOpacity
        style={[styles.fab, { bottom: 24 + insets.bottom }]}
        onPress={() => setModalVisible(true)}
      >
        <Text style={styles.fabTexto}>+</Text>
      </TouchableOpacity>
      <CrearGrupoModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onCreado={() => {
          setModalVisible(false);
          cargar();
        }}
      />
    </View>
  );
}

function crearEstilos(colors: Paleta) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.fondo },
    lista: { padding: 16 },
    vacio: { color: colors.textoSecundario, textAlign: 'center', marginTop: 40 },
    fila: {
      backgroundColor: colors.tarjeta,
      borderRadius: 12,
      padding: 16,
      marginBottom: 10,
      borderWidth: 1,
      borderColor: colors.borde,
    },
    nombreGrupo: { fontSize: 16, fontWeight: '600', color: colors.texto },
    fab: {
      position: 'absolute',
      right: 20,
      width: 56,
      height: 56,
      borderRadius: 28,
      backgroundColor: colors.primario,
      alignItems: 'center',
      justifyContent: 'center',
      elevation: 4,
    },
    fabTexto: { color: '#FFFFFF', fontSize: 28, lineHeight: 30 },
  });
}
