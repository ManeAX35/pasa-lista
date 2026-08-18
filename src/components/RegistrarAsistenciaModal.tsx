import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, FlatList } from 'react-native';
import { obtenerOCrearAsistenciaDeHoy, listarRegistros, marcarPresente, RegistroConAlumno } from '../db/asistenciasRepo';
import { hoyLocalISO } from '../utils/tiempo';
import { Paleta } from '../utils/theme';
import { useTheme } from '../context/ThemeContext';

interface Props {
  visible: boolean;
  grupoId: number;
  onClose: () => void;
}

export default function RegistrarAsistenciaModal({ visible, grupoId, onClose }: Props) {
  const { colors } = useTheme();
  const styles = useMemo(() => crearEstilos(colors), [colors]);
  const [asistenciaId, setAsistenciaId] = useState<number | null>(null);
  const [registros, setRegistros] = useState<RegistroConAlumno[]>([]);

  useEffect(() => {
    if (!visible) return;
    (async () => {
      const asistencia = await obtenerOCrearAsistenciaDeHoy(grupoId);
      setAsistenciaId(asistencia.id);
      setRegistros(await listarRegistros(asistencia.id));
    })();
  }, [visible, grupoId]);

  async function toggle(reg: RegistroConAlumno) {
    if (asistenciaId == null) return;
    const nuevoValor = reg.presente === 0;
    await marcarPresente(asistenciaId, reg.alumno_id, nuevoValor);
    setRegistros((prev) =>
      prev.map((r) => (r.alumno_id === reg.alumno_id ? { ...r, presente: nuevoValor ? 1 : 0 } : r))
    );
  }

  const presentes = registros.filter((r) => r.presente === 1).length;

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.card}>
          <Text style={styles.titulo}>Asistencia — {hoyLocalISO()}</Text>
          <Text style={styles.subtitulo}>
            {presentes} de {registros.length} presentes. Toca a quien SÍ vino.
          </Text>
          <FlatList
            data={registros}
            keyExtractor={(r) => String(r.alumno_id)}
            style={{ maxHeight: 420 }}
            renderItem={({ item }) => (
              <TouchableOpacity style={styles.fila} onPress={() => toggle(item)}>
                <View style={[styles.check, item.presente === 1 && styles.checkMarcado]} />
                <Text style={styles.nombre}>{item.alumno_nombre}</Text>
              </TouchableOpacity>
            )}
          />
          <TouchableOpacity style={styles.botonPrimario} onPress={onClose}>
            <Text style={styles.textoBotonPrimario}>Guardar</Text>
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
    titulo: { fontSize: 18, fontWeight: '700', color: colors.texto },
    subtitulo: { color: colors.textoSecundario, fontSize: 13, marginTop: 4, marginBottom: 12 },
    fila: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 10,
      borderBottomWidth: 1,
      borderBottomColor: colors.borde,
      gap: 12,
    },
    check: {
      width: 22,
      height: 22,
      borderRadius: 6,
      borderWidth: 2,
      borderColor: colors.borde,
    },
    checkMarcado: { backgroundColor: colors.exito, borderColor: colors.exito },
    nombre: { color: colors.texto, fontSize: 15 },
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
