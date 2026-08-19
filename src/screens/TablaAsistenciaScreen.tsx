import React, { useCallback, useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types/navigation';
import { obtenerTablaAsistencia, TablaAsistencia } from '../db/asistenciasRepo';
import { exportarTablaAExcel } from '../utils/exportExcel';
import { Paleta } from '../utils/theme';
import { useTheme } from '../context/ThemeContext';

type Props = NativeStackScreenProps<RootStackParamList, 'TablaAsistencia'>;

const ANCHO_NOMBRE = 130;
const ANCHO_CELDA = 64;

export default function TablaAsistenciaScreen({ route }: Props) {
  const { grupoId, grupoNombre } = route.params;
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const styles = useMemo(() => crearEstilos(colors), [colors]);
  const [tabla, setTabla] = useState<TablaAsistencia | null>(null);
  const [exportando, setExportando] = useState(false);

  useFocusEffect(
    useCallback(() => {
      obtenerTablaAsistencia(grupoId).then(setTabla);
    }, [grupoId])
  );

  async function exportar() {
    if (!tabla) return;
    setExportando(true);
    try {
      await exportarTablaAExcel(grupoNombre, tabla);
    } catch (e) {
      Alert.alert('No se pudo exportar', e instanceof Error ? e.message : String(e));
    } finally {
      setExportando(false);
    }
  }

  if (!tabla) return <View style={[styles.container, { paddingBottom: 12 + insets.bottom }]} />;

  if (tabla.fechas.length === 0) {
    return (
      <View style={[styles.container, { paddingBottom: 12 + insets.bottom }]}>
        <Text style={styles.vacio}>Todavía no hay asistencias registradas para este grupo.</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingBottom: 12 + insets.bottom }]}>
      {/* ponytail: una sola tabla con scroll horizontal+vertical, sin columna fija;
          alcanza para grupos de tamaño normal, congelar columna si se vuelve molesto. */}
      <ScrollView horizontal>
        <ScrollView>
          <View>
            <View style={styles.fila}>
              <View style={[styles.celdaNombre, styles.celdaHeader]}>
                <Text style={styles.textoHeader}>Alumno</Text>
              </View>
              {tabla.fechas.map((fecha) => (
                <View key={fecha} style={[styles.celda, styles.celdaHeader]}>
                  <Text style={styles.textoHeader}>{fecha.slice(5)}</Text>
                </View>
              ))}
              <View style={[styles.celdaPorcentaje, styles.celdaHeader]}>
                <Text style={styles.textoHeader}>%</Text>
              </View>
            </View>

            {tabla.filas.map(({ alumno, presentePorFecha, porcentaje }) => (
              <View key={alumno.id} style={styles.fila}>
                <View style={styles.celdaNombre}>
                  <Text style={styles.textoNombre} numberOfLines={1}>
                    {alumno.nombre}
                  </Text>
                </View>
                {tabla.fechas.map((fecha) => (
                  <View
                    key={fecha}
                    style={[styles.celda, presentePorFecha[fecha] ? styles.celdaPresente : styles.celdaAusente]}
                  />
                ))}
                <View style={styles.celdaPorcentaje}>
                  <Text style={styles.textoPorcentaje}>{porcentaje}%</Text>
                </View>
              </View>
            ))}
          </View>
        </ScrollView>
      </ScrollView>

      <TouchableOpacity style={styles.botonExportar} onPress={exportar} disabled={exportando}>
        <Text style={styles.textoBotonExportar}>{exportando ? 'Exportando…' : 'Exportar a Excel'}</Text>
      </TouchableOpacity>
    </View>
  );
}

function crearEstilos(colors: Paleta) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.fondo, padding: 12 },
    vacio: { color: colors.textoSecundario, textAlign: 'center', marginTop: 40 },
    fila: { flexDirection: 'row' },
    celdaHeader: { backgroundColor: colors.tarjeta },
    celdaNombre: {
      width: ANCHO_NOMBRE,
      paddingHorizontal: 10,
      paddingVertical: 12,
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: colors.borde,
    },
    textoNombre: { color: colors.texto, fontSize: 13, fontWeight: '600' },
    textoHeader: { color: colors.textoSecundario, fontSize: 12, fontWeight: '700', textAlign: 'center' },
    celda: {
      width: ANCHO_CELDA,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: colors.borde,
    },
    celdaPresente: { backgroundColor: colors.exito },
    celdaAusente: { backgroundColor: colors.tarjeta },
    celdaPorcentaje: {
      width: ANCHO_CELDA,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: colors.borde,
    },
    textoPorcentaje: { color: colors.texto, fontSize: 13, fontWeight: '700' },
    botonExportar: {
      backgroundColor: colors.primario,
      borderRadius: 10,
      paddingVertical: 14,
      alignItems: 'center',
      marginTop: 12,
    },
    textoBotonExportar: { color: '#FFFFFF', fontWeight: '700' },
  });
}
