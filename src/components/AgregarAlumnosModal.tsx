import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, Modal, TextInput, TouchableOpacity, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { agregarAlumnosMasivo } from '../db/alumnosRepo';
import { Paleta } from '../utils/theme';
import { useTheme } from '../context/ThemeContext';

interface Props {
  visible: boolean;
  grupoId: number;
  onClose: () => void;
  onAgregado: () => void;
}

export default function AgregarAlumnosModal({ visible, grupoId, onClose, onAgregado }: Props) {
  const { colors } = useTheme();
  const styles = useMemo(() => crearEstilos(colors), [colors]);
  const [texto, setTexto] = useState('');

  async function guardar() {
    if (!texto.trim()) {
      Alert.alert('Sin nombres', 'Escribe o pega al menos un nombre.');
      return;
    }
    await agregarAlumnosMasivo(grupoId, texto);
    setTexto('');
    onAgregado();
  }

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.overlay}>
        <View style={styles.card}>
          <Text style={styles.titulo}>Agregar alumnos</Text>
          <Text style={styles.ayuda}>Un nombre por línea. Pega la lista completa si quieres.</Text>
          <TextInput
            style={styles.textarea}
            placeholder={'Juan Pérez\nMaría López\n...'}
            placeholderTextColor={colors.textoSecundario}
            value={texto}
            onChangeText={setTexto}
            multiline
            autoFocus
          />
          <View style={styles.botones}>
            <TouchableOpacity style={styles.botonSecundario} onPress={onClose}>
              <Text style={styles.textoBotonSecundario}>Cancelar</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.botonPrimario} onPress={guardar}>
              <Text style={styles.textoBotonPrimario}>Agregar</Text>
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
    card: { backgroundColor: colors.tarjeta, borderRadius: 16, padding: 20, maxHeight: '80%' },
    titulo: { fontSize: 18, fontWeight: '700', color: colors.texto, marginBottom: 4 },
    ayuda: { color: colors.textoSecundario, marginBottom: 12, fontSize: 13 },
    textarea: {
      borderWidth: 1,
      borderColor: colors.borde,
      borderRadius: 10,
      padding: 12,
      color: colors.texto,
      fontSize: 15,
      minHeight: 160,
      textAlignVertical: 'top',
    },
    botones: { flexDirection: 'row', justifyContent: 'flex-end', marginTop: 16, gap: 10 },
    botonPrimario: { backgroundColor: colors.primario, paddingVertical: 10, paddingHorizontal: 18, borderRadius: 10 },
    textoBotonPrimario: { color: '#FFFFFF', fontWeight: '600' },
    botonSecundario: { paddingVertical: 10, paddingHorizontal: 18, borderRadius: 10 },
    textoBotonSecundario: { color: colors.textoSecundario, fontWeight: '600' },
  });
}
