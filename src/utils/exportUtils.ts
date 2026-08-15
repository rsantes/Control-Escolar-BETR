import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { Group, ScheduleCell, SchoolInfo, Subject, Teacher, TimeSlot, DayOfWeek, DAYS_OF_WEEK } from '../types';
import { STANDARD_TIME_SLOTS, getTimeSlotsForSemester } from '../data/initialData';

export function exportGroupToPdf(
  group: Group,
  cells: ScheduleCell[],
  subjects: Subject[],
  teachers: Teacher[],
  schoolInfo: SchoolInfo,
  timeSlots?: TimeSlot[]
) {
  const effectiveSlots = timeSlots || getTimeSlotsForSemester(group.semester as (1 | 3 | 5));

  // Create landscape PDF (A4)
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4'
  });

  const teacherMap = new Map(teachers.map(t => [t.id, t]));
  const subjectMap = new Map(subjects.map(s => [s.id, s]));

  // Header institutional styling
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(30, 41, 59);
  doc.text(schoolInfo.secretariat.toUpperCase(), 148, 12, { align: 'center' });
  
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(schoolInfo.underSecretariat, 148, 17, { align: 'center' });
  doc.text(schoolInfo.direction, 148, 21, { align: 'center' });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(15, 23, 42);
  doc.text(schoolInfo.institutionName.toUpperCase(), 148, 27, { align: 'center' });

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text(schoolInfo.cct, 148, 32, { align: 'center' });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text(`HORARIO DE CLASES POR MATERIA`, 148, 38, { align: 'center' });
  doc.setFontSize(9);
  doc.text(`${schoolInfo.cycle} / ${schoolInfo.semesterTerm}`, 148, 43, { align: 'center' });

  // Metadata Box (Turno, Semestre, Grupo)
  doc.setDrawColor(148, 163, 184);
  doc.setLineWidth(0.3);
  doc.rect(14, 25, 45, 18);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.text('TURNO:', 16, 29);
  doc.setFont('helvetica', 'normal');
  doc.text(group.shift, 32, 29);

  doc.setFont('helvetica', 'bold');
  doc.text('SEMESTRE:', 16, 35);
  doc.setFont('helvetica', 'normal');
  doc.text(`${group.semester}°`, 35, 35);

  doc.setFont('helvetica', 'bold');
  doc.text('GRUPO:', 16, 41);
  doc.setFont('helvetica', 'normal');
  doc.text(group.name, 32, 41);

  // Build table rows
  const tableData: any[][] = [];

  // 1. First row: Honors block 07:00 - 07:10
  tableData.push([
    '0700 - 0710',
    { content: 'LISTA, PARTE Y HONORES A LA BANDERA (FORMACIÓN CÍVICO-MILITAR)', colSpan: 5, styles: { halign: 'center', fillColor: [241, 245, 249], fontStyle: 'bold' } }
  ]);

  // 2. Class rows
  effectiveSlots.filter(s => !s.isSpecialBlock).forEach(slot => {
    if (slot.isBreak) {
      tableData.push([
        slot.label,
        { content: 'R  E  C  E  S  O', colSpan: 5, styles: { halign: 'center', fillColor: [254, 243, 199], fontStyle: 'bold', textColor: [146, 64, 14] } }
      ]);
      return;
    }

    const rowCells: any[] = [slot.label];

    DAYS_OF_WEEK.forEach(day => {
      const match = cells.find(c => c.groupId === group.id && c.day === day && c.slotId === slot.id);
      if (match && match.subjectId) {
        const subject = subjectMap.get(match.subjectId);
        const teacher = teacherMap.get(match.teacherId);
        
        const subjectText = subject?.name || 'Materia';
        const teacherText = teacher ? `${teacher.title} ${teacher.name}` : '';
        
        rowCells.push({
          content: `${subjectText}\n${teacherText}`,
          styles: { halign: 'center', valign: 'middle' }
        });
      } else {
        rowCells.push({ content: '---', styles: { halign: 'center', textColor: [156, 163, 175] } });
      }
    });

    tableData.push(rowCells);
  });

  autoTable(doc, {
    startY: 47,
    head: [['HORA', 'LUNES', 'MARTES', 'MIÉRCOLES', 'JUEVES', 'VIERNES']],
    body: tableData,
    theme: 'grid',
    headStyles: {
      fillColor: [30, 41, 59],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      halign: 'center',
      fontSize: 8.5
    },
    styles: {
      fontSize: 7.5,
      cellPadding: 1.5,
      overflow: 'linebreak',
      lineColor: [203, 213, 225],
      lineWidth: 0.2
    },
    columnStyles: {
      0: { cellWidth: 24, fontStyle: 'bold', halign: 'center', fillColor: [248, 250, 252] },
      1: { cellWidth: 50 },
      2: { cellWidth: 50 },
      3: { cellWidth: 50 },
      4: { cellWidth: 50 },
      5: { cellWidth: 50 }
    },
    margin: { left: 12, right: 12 }
  });

  // Footer Signatures
  const finalY = (doc as any).lastAutoTable.finalY || 165;
  const signatureY = Math.min(188, finalY + 12);

  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text(`${schoolInfo.location}, a ${new Date().toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' })}.`, 280, signatureY - 6, { align: 'right' });

  // Director signature
  doc.setDrawColor(71, 85, 105);
  doc.setLineWidth(0.3);
  doc.line(40, signatureY + 8, 110, signatureY + 8);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(15, 23, 42);
  doc.text(schoolInfo.directorName, 75, signatureY + 12, { align: 'center' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.text(schoolInfo.directorTitle, 75, signatureY + 16, { align: 'center' });

  // Subdirector signature
  doc.line(185, signatureY + 8, 255, signatureY + 8);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.text(schoolInfo.subdirectorName, 220, signatureY + 12, { align: 'center' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.text(schoolInfo.subdirectorTitle, 220, signatureY + 16, { align: 'center' });

  doc.save(`Horario_${group.name}_BMR_${schoolInfo.cycle.replace(/\s+/g, '_')}.pdf`);
}

export function exportAllGroupsToPdf(
  groups: Group[],
  cells: ScheduleCell[],
  subjects: Subject[],
  teachers: Teacher[],
  schoolInfo: SchoolInfo,
  _timeSlots?: TimeSlot[]
) {
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4'
  });

  const teacherMap = new Map(teachers.map(t => [t.id, t]));
  const subjectMap = new Map(subjects.map(s => [s.id, s]));

  groups.forEach((group, index) => {
    if (index > 0) {
      doc.addPage('a4', 'landscape');
    }

    const effectiveSlots = getTimeSlotsForSemester(group.semester as (1 | 3 | 5));

    // Header
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(30, 41, 59);
    doc.text(schoolInfo.secretariat.toUpperCase(), 148, 12, { align: 'center' });
    
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.text(schoolInfo.underSecretariat, 148, 17, { align: 'center' });
    doc.text(schoolInfo.direction, 148, 21, { align: 'center' });

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(15, 23, 42);
    doc.text(schoolInfo.institutionName.toUpperCase(), 148, 27, { align: 'center' });

    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(71, 85, 105);
    doc.text(schoolInfo.cct, 148, 32, { align: 'center' });

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(15, 23, 42);
    doc.text(`HORARIO DE CLASES POR MATERIA`, 148, 38, { align: 'center' });
    doc.setFontSize(9);
    doc.text(`${schoolInfo.cycle} / ${schoolInfo.semesterTerm}`, 148, 43, { align: 'center' });

    // Metadata Box
    doc.setDrawColor(148, 163, 184);
    doc.setLineWidth(0.3);
    doc.rect(14, 25, 45, 18);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    doc.text('TURNO:', 16, 29);
    doc.setFont('helvetica', 'normal');
    doc.text(group.shift, 32, 29);

    doc.setFont('helvetica', 'bold');
    doc.text('SEMESTRE:', 16, 35);
    doc.setFont('helvetica', 'normal');
    doc.text(`${group.semester}°`, 35, 35);

    doc.setFont('helvetica', 'bold');
    doc.text('GRUPO:', 16, 41);
    doc.setFont('helvetica', 'normal');
    doc.text(group.name, 32, 41);

    // Build table rows
    const tableData: any[][] = [];
    tableData.push([
      '0700 - 0710',
      { content: 'LISTA, PARTE Y HONORES A LA BANDERA (FORMACIÓN CÍVICO-MILITAR)', colSpan: 5, styles: { halign: 'center', fillColor: [241, 245, 249], fontStyle: 'bold' } }
    ]);

    effectiveSlots.filter(s => !s.isSpecialBlock).forEach(slot => {
      if (slot.isBreak) {
        tableData.push([
          slot.label,
          { content: 'R  E  C  E  S  O', colSpan: 5, styles: { halign: 'center', fillColor: [254, 243, 199], fontStyle: 'bold', textColor: [146, 64, 14] } }
        ]);
        return;
      }

      const rowCells: any[] = [slot.label];
      DAYS_OF_WEEK.forEach(day => {
        const match = cells.find(c => c.groupId === group.id && c.day === day && c.slotId === slot.id);
        if (match && match.subjectId) {
          const subject = subjectMap.get(match.subjectId);
          const teacher = teacherMap.get(match.teacherId);
          rowCells.push({
            content: `${subject?.name || 'Materia'}\n${teacher ? `${teacher.title} ${teacher.name}` : ''}`,
            styles: { halign: 'center', valign: 'middle' }
          });
        } else {
          rowCells.push({ content: '---', styles: { halign: 'center', textColor: [156, 163, 175] } });
        }
      });
      tableData.push(rowCells);
    });

    autoTable(doc, {
      startY: 47,
      head: [['HORA', 'LUNES', 'MARTES', 'MIÉRCOLES', 'JUEVES', 'VIERNES']],
      body: tableData,
      theme: 'grid',
      headStyles: {
        fillColor: [30, 41, 59],
        textColor: [255, 255, 255],
        fontStyle: 'bold',
        halign: 'center',
        fontSize: 8.5
      },
      styles: {
        fontSize: 7.5,
        cellPadding: 1.5,
        overflow: 'linebreak',
        lineColor: [203, 213, 225],
        lineWidth: 0.2
      },
      columnStyles: {
        0: { cellWidth: 24, fontStyle: 'bold', halign: 'center', fillColor: [248, 250, 252] },
        1: { cellWidth: 50 },
        2: { cellWidth: 50 },
        3: { cellWidth: 50 },
        4: { cellWidth: 50 },
        5: { cellWidth: 50 }
      },
      margin: { left: 12, right: 12 }
    });

    const finalY = (doc as any).lastAutoTable.finalY || 165;
    const signatureY = Math.min(188, finalY + 12);

    doc.setFontSize(7.5);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(71, 85, 105);
    doc.text(`${schoolInfo.location}, a ${new Date().toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' })}.`, 280, signatureY - 6, { align: 'right' });

    // Director
    doc.setDrawColor(71, 85, 105);
    doc.setLineWidth(0.3);
    doc.line(40, signatureY + 8, 110, signatureY + 8);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(15, 23, 42);
    doc.text(schoolInfo.directorName, 75, signatureY + 12, { align: 'center' });
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.text(schoolInfo.directorTitle, 75, signatureY + 16, { align: 'center' });

    // Subdirector
    doc.line(185, signatureY + 8, 255, signatureY + 8);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.text(schoolInfo.subdirectorName, 220, signatureY + 12, { align: 'center' });
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.text(schoolInfo.subdirectorTitle, 220, signatureY + 16, { align: 'center' });
  });

  doc.save(`Horarios_Completos_BMR_${schoolInfo.cycle.replace(/\s+/g, '_')}.pdf`);
}

export function exportToExcel(
  groups: Group[],
  teachers: Teacher[],
  subjects: Subject[],
  cells: ScheduleCell[],
  schoolInfo: SchoolInfo,
  _timeSlots?: TimeSlot[]
) {
  const wb = XLSX.utils.book_new();
  const teacherMap = new Map(teachers.map(t => [t.id, t]));
  const subjectMap = new Map(subjects.map(s => [s.id, s]));

  // 1. Sheets for each Group
  groups.forEach(group => {
    const effectiveSlots = getTimeSlotsForSemester(group.semester as (1 | 3 | 5));
    const wsData: any[][] = [
      [schoolInfo.institutionName],
      [`Horario Escolar - Grupo: ${group.name} (Semestre ${group.semester}°) - ${schoolInfo.cycle}`],
      [],
      ['HORA', 'LUNES', 'MARTES', 'MIÉRCOLES', 'JUEVES', 'VIERNES']
    ];

    wsData.push(['07:00 - 07:10', 'HONORES A LA BANDERA', 'HONORES A LA BANDERA', 'HONORES A LA BANDERA', 'HONORES A LA BANDERA', 'HONORES A LA BANDERA']);

    effectiveSlots.filter(s => !s.isSpecialBlock).forEach(slot => {
      if (slot.isBreak) {
        wsData.push([slot.label, 'RECESO', 'RECESO', 'RECESO', 'RECESO', 'RECESO']);
        return;
      }

      const row = [slot.label];
      DAYS_OF_WEEK.forEach(day => {
        const match = cells.find(c => c.groupId === group.id && c.day === day && c.slotId === slot.id);
        if (match && match.subjectId) {
          const s = subjectMap.get(match.subjectId);
          const t = teacherMap.get(match.teacherId);
          row.push(`${s?.name || 'Materia'} (${t ? `${t.title} ${t.name}` : ''})`);
        } else {
          row.push('');
        }
      });
      wsData.push(row);
    });

    const ws = XLSX.utils.aoa_to_sheet(wsData);
    XLSX.utils.book_append_sheet(wb, ws, group.name);
  });

  // 2. Sheet for Teacher Load Summary
  const teacherSummaryData: any[][] = [
    ['PLANTILLA LABORAL Y CARGA HORARIA - ' + schoolInfo.institutionName],
    ['Ciclo Escolar:', schoolInfo.cycle, 'Semestre:', schoolInfo.semesterTerm],
    [],
    ['RFC', 'CURP', 'Título', 'Nombre del Docente', 'Función / Puesto', 'Horas Asignadas', 'Sueldo Mensual Estimado']
  ];

  teachers.forEach(t => {
    const hours = cells.filter(c => c.teacherId === t.id).length;
    teacherSummaryData.push([
      t.rfc,
      t.curp,
      t.title,
      t.name,
      t.role,
      hours,
      t.monthlySalary ? `$${t.monthlySalary.toLocaleString('es-MX')}` : 'N/A'
    ]);
  });

  const wsTeachers = XLSX.utils.aoa_to_sheet(teacherSummaryData);
  XLSX.utils.book_append_sheet(wb, wsTeachers, 'Plantilla_Docentes');

  XLSX.writeFile(wb, `Plantilla_Horarios_BMR_${schoolInfo.cycle.replace(/\s+/g, '_')}.xlsx`);
}

/**
 * Generates a Blob containing the complete official PDF schedule booklet
 */
export function generateAllGroupsPdfBlob(
  groups: Group[],
  cells: ScheduleCell[],
  subjects: Subject[],
  teachers: Teacher[],
  schoolInfo: SchoolInfo
): Blob {
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4'
  });

  const teacherMap = new Map(teachers.map(t => [t.id, t]));
  const subjectMap = new Map(subjects.map(s => [s.id, s]));

  groups.forEach((group, index) => {
    if (index > 0) {
      doc.addPage('a4', 'landscape');
    }

    const effectiveSlots = getTimeSlotsForSemester(group.semester as (1 | 3 | 5));

    // Header
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(30, 41, 59);
    doc.text(schoolInfo.secretariat.toUpperCase(), 148, 12, { align: 'center' });
    
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.text(schoolInfo.underSecretariat, 148, 17, { align: 'center' });
    doc.text(schoolInfo.direction, 148, 21, { align: 'center' });

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(15, 23, 42);
    doc.text(schoolInfo.institutionName.toUpperCase(), 148, 27, { align: 'center' });

    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(71, 85, 105);
    doc.text(schoolInfo.cct, 148, 32, { align: 'center' });

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(15, 23, 42);
    doc.text(`HORARIO DE CLASES POR MATERIA`, 148, 38, { align: 'center' });
    doc.setFontSize(9);
    doc.text(`${schoolInfo.cycle} / ${schoolInfo.semesterTerm}`, 148, 43, { align: 'center' });

    // Metadata Box
    doc.setDrawColor(148, 163, 184);
    doc.setLineWidth(0.3);
    doc.rect(14, 25, 45, 18);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    doc.text('TURNO:', 16, 29);
    doc.setFont('helvetica', 'normal');
    doc.text(group.shift, 32, 29);

    doc.setFont('helvetica', 'bold');
    doc.text('SEMESTRE:', 16, 35);
    doc.setFont('helvetica', 'normal');
    doc.text(`${group.semester}°`, 35, 35);

    doc.setFont('helvetica', 'bold');
    doc.text('GRUPO:', 16, 41);
    doc.setFont('helvetica', 'normal');
    doc.text(group.name, 32, 41);

    const tableRows: any[][] = [];
    tableRows.push([
      { content: '07:00 - 07:10', styles: { fontStyle: 'bold', halign: 'center', fillColor: [241, 245, 249] } },
      { content: 'HONORES A LA BANDERA / FORMACIÓN MILITAR', colSpan: 5, styles: { halign: 'center', fontStyle: 'bold', fillColor: [224, 231, 255], textColor: [49, 46, 129] } }
    ]);

    effectiveSlots.filter(s => !s.isSpecialBlock).forEach((slot) => {
      if (slot.isBreak) {
        tableRows.push([
          { content: slot.label, styles: { fontStyle: 'bold', halign: 'center', fillColor: [254, 243, 199] } },
          { content: 'RECESO / DESAYUNO Y DESCANSO MILITAR', colSpan: 5, styles: { halign: 'center', fontStyle: 'bold', fillColor: [254, 243, 199], textColor: [146, 64, 14] } }
        ]);
        return;
      }

      const row: any[] = [
        { content: slot.label, styles: { fontStyle: 'bold', halign: 'center', fontSize: 7 } }
      ];

      DAYS_OF_WEEK.forEach(day => {
        const cell = cells.find(c => c.groupId === group.id && c.day === day && c.slotId === slot.id);
        if (cell && cell.subjectId) {
          const subject = subjectMap.get(cell.subjectId);
          const teacher = teacherMap.get(cell.teacherId);
          const subName = subject?.name || 'Materia';
          const tName = teacher ? `${teacher.title} ${teacher.name}` : '';
          
          let cellBg: [number, number, number] = [255, 255, 255];
          if (subject?.category === 'MILITAR') cellBg = [254, 242, 242];
          else if (subject?.category === 'ESPECIALIDAD') cellBg = [238, 242, 255];
          else if (subject?.category === 'ACADEMICA') cellBg = [240, 253, 244];

          row.push({
            content: `${subName}\n${tName}`,
            styles: {
              fillColor: cellBg,
              fontSize: 6.5,
              cellPadding: 1.5,
              valign: 'middle'
            }
          });
        } else {
          row.push({ content: '', styles: { fillColor: [255, 255, 255] } });
        }
      });

      tableRows.push(row);
    });

    autoTable(doc, {
      startY: 47,
      head: [['HORA', 'LUNES', 'MARTES', 'MIÉRCOLES', 'JUEVES', 'VIERNES']],
      body: tableRows,
      theme: 'grid',
      styles: {
        fontSize: 7,
        textColor: [15, 23, 42],
        lineColor: [203, 213, 225],
        lineWidth: 0.2,
        valign: 'middle'
      },
      headStyles: {
        fillColor: [15, 23, 42],
        textColor: [255, 255, 255],
        fontStyle: 'bold',
        halign: 'center'
      },
      columnStyles: {
        0: { cellWidth: 26 }
      },
      margin: { left: 14, right: 14 }
    });

    const finalY = (doc as any).lastAutoTable?.finalY || 155;
    const signatureY = Math.max(finalY + 12, 172);

    doc.setFontSize(7.5);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(71, 85, 105);
    doc.text(`${schoolInfo.location}, a ${new Date().toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' })}.`, 280, signatureY - 6, { align: 'right' });

    doc.setDrawColor(71, 85, 105);
    doc.setLineWidth(0.3);
    doc.line(40, signatureY + 8, 110, signatureY + 8);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(15, 23, 42);
    doc.text(schoolInfo.directorName, 75, signatureY + 12, { align: 'center' });
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.text(schoolInfo.directorTitle, 75, signatureY + 16, { align: 'center' });

    doc.line(185, signatureY + 8, 255, signatureY + 8);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.text(schoolInfo.subdirectorName, 220, signatureY + 12, { align: 'center' });
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.text(schoolInfo.subdirectorTitle, 220, signatureY + 16, { align: 'center' });
  });

  return doc.output('blob');
}

/**
 * Generates an Excel workbook Blob for all groups and teachers
 */
export function generateScheduleXlsxBlob(
  groups: Group[],
  teachers: Teacher[],
  subjects: Subject[],
  cells: ScheduleCell[],
  schoolInfo: SchoolInfo
): Blob {
  const wb = XLSX.utils.book_new();
  const teacherMap = new Map(teachers.map(t => [t.id, t]));
  const subjectMap = new Map(subjects.map(s => [s.id, s]));

  // 1. Groups
  groups.forEach(group => {
    const effectiveSlots = getTimeSlotsForSemester(group.semester as (1 | 3 | 5));
    const wsData: any[][] = [
      [schoolInfo.institutionName],
      [`Horario Escolar - Grupo: ${group.name} (Semestre ${group.semester}°) - ${schoolInfo.cycle}`],
      [],
      ['HORA', 'LUNES', 'MARTES', 'MIÉRCOLES', 'JUEVES', 'VIERNES']
    ];

    wsData.push(['07:00 - 07:10', 'HONORES A LA BANDERA', 'HONORES A LA BANDERA', 'HONORES A LA BANDERA', 'HONORES A LA BANDERA', 'HONORES A LA BANDERA']);

    effectiveSlots.filter(s => !s.isSpecialBlock).forEach(slot => {
      if (slot.isBreak) {
        wsData.push([slot.label, 'RECESO', 'RECESO', 'RECESO', 'RECESO', 'RECESO']);
        return;
      }

      const row = [slot.label];
      DAYS_OF_WEEK.forEach(day => {
        const match = cells.find(c => c.groupId === group.id && c.day === day && c.slotId === slot.id);
        if (match && match.subjectId) {
          const s = subjectMap.get(match.subjectId);
          const t = teacherMap.get(match.teacherId);
          row.push(`${s?.name || 'Materia'} (${t ? `${t.title} ${t.name}` : ''})`);
        } else {
          row.push('');
        }
      });
      wsData.push(row);
    });

    const ws = XLSX.utils.aoa_to_sheet(wsData);
    XLSX.utils.book_append_sheet(wb, ws, group.name);
  });

  // 2. Teachers
  const teacherSummaryData: any[][] = [
    ['PLANTILLA LABORAL Y CARGA HORARIA - ' + schoolInfo.institutionName],
    ['Ciclo Escolar:', schoolInfo.cycle, 'Semestre:', schoolInfo.semesterTerm],
    [],
    ['RFC', 'CURP', 'Título', 'Nombre del Docente', 'Función / Puesto', 'Horas Asignadas', 'Sueldo Mensual Estimado']
  ];

  teachers.forEach(t => {
    const hours = cells.filter(c => c.teacherId === t.id).length;
    teacherSummaryData.push([
      t.rfc,
      t.curp,
      t.title,
      t.name,
      t.role,
      hours,
      t.monthlySalary ? `$${t.monthlySalary.toLocaleString('es-MX')}` : 'N/A'
    ]);
  });

  const wsTeachers = XLSX.utils.aoa_to_sheet(teacherSummaryData);
  XLSX.utils.book_append_sheet(wb, wsTeachers, 'Plantilla_Docentes');

  const arrayBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
  return new Blob([arrayBuffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  });
}

