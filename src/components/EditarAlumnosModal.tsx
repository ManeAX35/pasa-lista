import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, Modal, TextInput, TouchableOpacity, FlatList, Alert } from 'react-native';
import { listarAlumnosActivos, renombrarAlumno, desactivarAlumno, reordenarAlumnos } from '../db/alumnosRepo';
import { Alumno } from '../types';
import { Paleta } from '../utils/theme';
import { useTheme } from '../context/ThemeContext';

interface Props {
  visible: boolean;
  grupoId: number;
  onClose: () => void;
  onCambiado: () => void;
}

export default function EditarAlumnosModal({ visible, grupoId, onClose, onCambiado }: Props) {
  const { colors } = useTheme();
  const styles = useMemo(() => crearEstilos(colors), [colors]);
  const [alumnos, setAlumnos] = useState<Alumno[]>([]);
  const [editandoId, setEditandoId] = useState<number | null>(null);
  const [nombreEdit, setNombreEdit] = useState('');

  useEffect(() => {
    if (visible) recargar();
  }, [visible]);

  function recargar() {
    listarAlumnosActivos(grupoId).then(setAlumnos);
  }

  async function guardarRenombre(id: number) {
    if (!nombreEdit.trim()) return;
    await renombrarAlumno(id, nombreEdit);
    setEditandoId(null);
    recargar();
    onCambiado();
  }

  function confirmarDesactivar(alumno: Alumno) {
    Alert.alert('Quitar alumno', `¿Quitar a "${alumno.nombre}" de la lista? Su historial de asistencias se conserva.`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Quitar',
        style: 'destructive',
        onPress: async () => {
          await desactivarAlumno(alumno.id);
          recargar();
          onCambiado();
        },
      },
    ]);
  }

  async function mover(index: number, direccion: -1 | 1) {
    const destino = index + direccion;
    if (destino < 0 || destino >= alumnos.length) return;
    const copia = [...alumnos];
    [copia[index], copia[destino]] = [copia[destino], copia[index]];
    setAlumnos(copia);
    await reordenarAlumnos(copia.map((a) => a.id));
    onCambiado();
  }

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.card}>
          <Text style={styles.titulo}>Editar alumnos</Text>
          <FlatList
            data={alumnos}
            keyExtractor={(a) => String(a.id)}
            style={{ maxHeight: 420 }}
            renderItem={({ item, index }) => (
              <View style={styles.fila}>
                {editandoId === item.id ? (
                  <TextInput
                    style={styles.inputInline}
                    value={nombreEdit}
                    onChangeText={setNombreEdit}
                    autoFocus
                    onSubmitEditing={() => guardarRenombre(item.id)}
                  />
                ) : (
                  <Text style={styles.nombre}>{item.nombre}</Text>
                )}
                <View style={styles.acciones}>
                  <TouchableOpacity onPress={() => mover(index, -1)} style={styles.iconBoton}>
                    <Text style={styles.iconTexto}>↑</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => mover(index, 1)} style={styles.iconBoton}>
                    <Text style={styles.iconTexto}>↓</Text>
                  </TouchableOpacity>
                  {editandoId === item.id ? (
                    <TouchableOpacity onPress={() => guardarRenombre(item.id)} style={styles.iconBoton}>
                      <Text style={styles.iconTexto}>✓</Text>
                    </TouchableOpacity>
                  ) : (
                    <TouchableOpacity
                      onPress={() => {
                        setEditandoId(item.id);
                        setNombreEdit(item.nombre);
                      }}
                      style={styles.iconBoton}
                    >
                      <Text style={styles.iconTexto}>✎</Text>
                    </TouchableOpacity>
                  )}
                  <TouchableOpacity onPress={() => confirmarDesactivar(item)} style={styles.iconBoton}>
                    <Text style={[styles.iconTexto, { color: colors.peligro }]}>✕</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}
          />
          <TouchableOpacity style={styles.botonPrimario} onPress={onClose}>
            <Text style={styles.textoBotonPrimario}>Listo</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

function crearEstilos(colors: Paleta) {
  return StyleSheet.create({
    overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 24 },
    card: { backgroundColor: colors.tarjeta, borderRadius: 16, padding: 20 },
    titulo: { fontSize: 18, fontWeight: '700', color: colors.texto, marginBottom: 12 },
    fila: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: 10,
      borderBottomWidth: 1,
      borderBottomColor: colors.borde,
    },
    nombre: { color: colors.texto, fontSize: 15, flex: 1 },
    inputInline: {
      flex: 1,
      color: colors.texto,
      fontSize: 15,
      borderBottomWidth: 1,
      borderBottomColor: colors.primario,
      paddingVertical: 2,
    },
    acciones: { flexDirection: 'row', gap: 6 },
    iconBoton: { paddingHorizontal: 6, paddingVertical: 4 },
    iconTexto: { fontSize: 16, color: colors.primario },
    botonPrimario: {
      backgroundColor: colors.primario,
      paddingVertical: 12,
      borderRadius: 10,
      marginTop: 16,
      alignItems: 'center',
    },
    textoBotonPrimario: { color: '#FFFFFF', fontWeight: '600' },
  });
}
