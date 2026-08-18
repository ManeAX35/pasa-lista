import * as XLSX from 'xlsx';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { TablaAsistencia } from '../db/asistenciasRepo';

/** Arma el grid (nombres, fechas como headers, Sí/No, columna % final) y lo comparte como .xlsx. */
export async function exportarTablaAExcel(grupoNombre: string, tabla: TablaAsistencia): Promise<void> {
  const encabezado = ['Alumno', ...tabla.fechas, '%'];
  const filas = tabla.filas.map((fila) => [
    fila.alumno.nombre,
    ...tabla.fechas.map((f) => (fila.presentePorFecha[f] ? 'Sí' : 'No')),
    `${fila.porcentaje}%`,
  ]);

  const hoja = XLSX.utils.aoa_to_sheet([encabezado, ...filas]);
  const libro = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(libro, hoja, 'Asistencia');

  const base64 = XLSX.write(libro, { type: 'base64', bookType: 'xlsx' });
  const nombreArchivo = `asistencia_${grupoNombre.replace(/[^a-z0-9]+/gi, '_')}.xlsx`;
  const uri = FileSystem.cacheDirectory + nombreArchivo;

  await FileSystem.writeAsStringAsync(uri, base64, { encoding: FileSystem.EncodingType.Base64 });

  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(uri, {
      mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      dialogTitle: 'Exportar asistencia',
    });
  }
}
