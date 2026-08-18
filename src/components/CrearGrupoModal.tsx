import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, Modal, TextInput, TouchableOpacity, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { crearGrupo } from '../db/gruposRepo';
import { Paleta } from '../utils/theme';
import { useTheme } from '../context/ThemeContext';

interface Props {
  visible: boolean;
  onClose: () => void;
  onCreado: () => void;
}

export default function CrearGrupoModal({ visible, onClose, onCreado }: Props) {
  const { colors } = useTheme();
  const styles = useMemo(() => crearEstilos(colors), [colors]);
  const [nombre, setNombre] = useState('');

  async function guardar() {
    if (!nombre.trim()) {
      Alert.alert('Falta el nombre', 'Escribe un nombre para el grupo.');
      return;
    }
    await crearGrupo(nombre);
    setNombre('');
    onCreado();
  }

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.overlay}>
        <View style={styles.card}>
          <Text style={styles.titulo}>Nuevo grupo</Text>
          <TextInput
            style={styles.input}
            placeholder="Nombre del grupo"
            placeholderTextColor={colors.textoSecundario}
            value={nombre}
            onChangeText={setNombre}
            autoFocus
          />
          <View style={styles.botones}>
            <TouchableOpacity style={styles.botonSecundario} onPress={onClose}>
              <Text style={styles.textoBotonSecundario}>Cancelar</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.botonPrimario} onPress={guardar}>
              <Text style={styles.textoBotonPrimario}>Crear</Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

function crearEstilos(colors: Paleta) {
  return StyleSheet.create({
    overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 24 },
    card: { backgroundColor: colors.tarjeta, borderRadius: 16, padding: 20 },
    titulo: { fontSize: 18, fontWeight: '700', color: colors.texto, marginBottom: 12 },
    input: {
      borderWidth: 1,
      borderColor: colors.borde,
      borderRadius: 10,
      padding: 12,
      color: colors.texto,
      fontSize: 16,
    },
    botones: { flexDirection: 'row', justifyContent: 'flex-end', marginTop: 16, gap: 10 },
    botonPrimario: { backgroundColor: colors.primario, paddingVertical: 10, paddingHorizontal: 18, borderRadius: 10 },
    textoBotonPrimario: { color: '#FFFFFF', fontWeight: '600' },
    botonSecundario: { paddingVertical: 10, paddingHorizontal: 18, borderRadius: 10 },
    textoBotonSecundario: { color: colors.textoSecundario, fontWeight: '600' },
  });
}
