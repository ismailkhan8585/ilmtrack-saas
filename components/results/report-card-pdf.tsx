/* eslint-disable jsx-a11y/alt-text */
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Image,
} from "@react-pdf/renderer";

export type ReportCardPdfData = {
  school: {
    name: string;
    logo?: string | null;
    address?: string | null;
  };
  branchName?: string;
  student: {
    name: string;
    studentId: string;
    fatherName?: string | null;
    photo?: string | null;
    className?: string;
    sectionName?: string;
  };
  exam: { name: string; year?: string };
  subjects: {
    name: string;
    marksObtained: number;
    totalMarks: number;
    grade: string;
  }[];
  totalObtained: number;
  totalMarks: number;
  percentage: number;
  grade: string;
  position?: number;
};

const styles = StyleSheet.create({
  page: { padding: 36, fontSize: 10, fontFamily: "Helvetica" },
  header: {
    textAlign: "center",
    marginBottom: 20,
    borderBottomWidth: 2,
    borderBottomColor: "#1E3A5F",
    paddingBottom: 12,
  },
  schoolName: { fontSize: 20, fontWeight: "bold", color: "#1E3A5F" },
  subtitle: { fontSize: 12, color: "#F4A829", marginTop: 4 },
  studentRow: { flexDirection: "row", marginBottom: 16, gap: 16 },
  photo: { width: 64, height: 64, borderRadius: 32 },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#1E3A5F",
    color: "#fff",
    padding: 6,
    fontWeight: "bold",
  },
  tableRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#e2e8f0",
    padding: 6,
  },
  colSub: { width: "35%" },
  colMarks: { width: "20%", textAlign: "center" },
  colTotal: { width: "20%", textAlign: "center" },
  colGrade: { width: "25%", textAlign: "center" },
  summary: {
    marginTop: 16,
    padding: 12,
    backgroundColor: "#f8fafc",
    flexDirection: "row",
    justifyContent: "space-around",
  },
  summaryItem: { alignItems: "center" },
  summaryValue: { fontSize: 14, fontWeight: "bold", color: "#1E3A5F" },
  footer: {
    marginTop: 32,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  signLine: { borderTopWidth: 1, width: 100, marginBottom: 4 },
});

export function ReportCardPdf({ data }: { data: ReportCardPdfData }) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          {data.school.logo ? (
            <Image src={data.school.logo} style={{ width: 56, height: 56, alignSelf: "center", marginBottom: 8 }} />
          ) : null}
          <Text style={styles.schoolName}>{data.school.name}</Text>
          {data.branchName ? (
            <Text style={{ marginTop: 2, color: "#475569" }}>{data.branchName}</Text>
          ) : null}
          <Text style={styles.subtitle}>ACADEMIC REPORT CARD</Text>
          <Text style={{ marginTop: 4 }}>{data.exam.name}</Text>
        </View>

        <View style={styles.studentRow}>
          {data.student.photo ? (
            <Image src={data.student.photo} style={styles.photo} />
          ) : null}
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 14, fontWeight: "bold" }}>{data.student.name}</Text>
            <Text>ID: {data.student.studentId}</Text>
            {data.student.fatherName ? <Text>Father: {data.student.fatherName}</Text> : null}
            <Text>
              Class: {data.student.className}
              {data.student.sectionName ? ` (${data.student.sectionName})` : ""}
            </Text>
          </View>
          {data.position ? (
            <View style={{ alignItems: "center" }}>
              <Text style={{ color: "#64748b" }}>Position</Text>
              <Text style={{ fontSize: 24, fontWeight: "bold", color: "#F4A829" }}>
                #{data.position}
              </Text>
            </View>
          ) : null}
        </View>

        <View>
          <View style={styles.tableHeader}>
            <Text style={styles.colSub}>Subject</Text>
            <Text style={styles.colMarks}>Obtained</Text>
            <Text style={styles.colTotal}>Total</Text>
            <Text style={styles.colGrade}>Grade</Text>
          </View>
          {data.subjects.map((s, i) => (
            <View key={i} style={styles.tableRow}>
              <Text style={styles.colSub}>{s.name}</Text>
              <Text style={styles.colMarks}>{s.marksObtained}</Text>
              <Text style={styles.colTotal}>{s.totalMarks}</Text>
              <Text style={styles.colGrade}>{s.grade}</Text>
            </View>
          ))}
        </View>

        <View style={styles.summary}>
          <View style={styles.summaryItem}>
            <Text>Total Marks</Text>
            <Text style={styles.summaryValue}>
              {data.totalObtained} / {data.totalMarks}
            </Text>
          </View>
          <View style={styles.summaryItem}>
            <Text>Percentage</Text>
            <Text style={styles.summaryValue}>{data.percentage.toFixed(1)}%</Text>
          </View>
          <View style={styles.summaryItem}>
            <Text>Overall Grade</Text>
            <Text style={styles.summaryValue}>{data.grade}</Text>
          </View>
        </View>

        <View style={styles.footer}>
          <View>
            <View style={styles.signLine} />
            <Text>Class Teacher</Text>
          </View>
          <View>
            <View style={styles.signLine} />
            <Text>Principal</Text>
          </View>
          <View>
            <View style={styles.signLine} />
            <Text>Parent</Text>
          </View>
        </View>

        <Text style={{ textAlign: "center", marginTop: 24, color: "#94a3b8", fontSize: 8 }}>
          Computer-generated report card. Powered by IlmTrack.
        </Text>
      </Page>
    </Document>
  );
}
