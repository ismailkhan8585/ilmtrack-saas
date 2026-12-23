/* eslint-disable jsx-a11y/alt-text */
import { Document, Image, Page, StyleSheet, Text, View } from "@react-pdf/renderer";

export type CertificateData = {
  type: "LEAVING" | "CHARACTER" | "BONAFIDE";
  serialNumber: string;
  issuedAt: string;
  remarks?: string | null;
  school: { name: string; logo?: string | null; address?: string | null; phone?: string | null };
  branchName: string;
  principalName?: string | null;
  student: {
    name: string;
    fatherName?: string | null;
    studentId: string;
    dob?: string | null;
    className?: string | null;
    admissionDate: string;
    leftAt?: string | null;
    leavingReason?: string | null;
    status: string;
  };
};

const TITLES: Record<CertificateData["type"], string> = {
  LEAVING: "School Leaving Certificate",
  CHARACTER: "Character Certificate",
  BONAFIDE: "Bonafide Certificate",
};

const NAVY = "#1E3A5F";
const GOLD = "#B8862B";

const s = StyleSheet.create({
  page: { padding: 28, fontFamily: "Helvetica", fontSize: 11, color: "#1e293b" },
  frame: { flex: 1, borderWidth: 3, borderColor: NAVY, padding: 6 },
  inner: { flex: 1, borderWidth: 1, borderColor: GOLD, paddingVertical: 32, paddingHorizontal: 44 },
  head: { alignItems: "center", marginBottom: 18 },
  logo: { width: 56, height: 56, marginBottom: 8, objectFit: "contain" },
  school: { fontSize: 22, fontFamily: "Helvetica-Bold", color: NAVY },
  sub: { fontSize: 9, color: "#64748b", marginTop: 3 },
  title: { marginTop: 18, fontSize: 17, fontFamily: "Helvetica-Bold", color: GOLD, letterSpacing: 1.5, textTransform: "uppercase" },
  meta: { flexDirection: "row", justifyContent: "space-between", fontSize: 9, color: "#64748b", marginBottom: 22 },
  body: { fontSize: 12, lineHeight: 1.9, textAlign: "justify" },
  strong: { fontFamily: "Helvetica-Bold" },
  table: { marginTop: 18, borderTopWidth: 1, borderColor: "#e2e8f0" },
  row: { flexDirection: "row", borderBottomWidth: 1, borderColor: "#e2e8f0", paddingVertical: 6 },
  label: { width: "38%", color: "#64748b", fontSize: 10 },
  value: { width: "62%", fontSize: 10.5, fontFamily: "Helvetica-Bold" },
  remarks: { marginTop: 16, fontSize: 11, fontStyle: "italic" },
  sign: { marginTop: "auto", flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end" },
  line: { width: 170, borderTopWidth: 1, borderColor: "#334155", paddingTop: 5, textAlign: "center", fontSize: 10 },
});

export function CertificatePdf({ data }: { data: CertificateData }) {
  const st = data.student;
  const pronounLine = st.fatherName ? ` son/daughter of ${st.fatherName}` : "";

  const body =
    data.type === "BONAFIDE"
      ? `This is to certify that ${st.name}${pronounLine}, admission no. ${st.studentId}, is a bonafide student of this institution, currently enrolled in ${st.className ?? "—"} at our ${data.branchName} campus since ${st.admissionDate}.`
      : data.type === "CHARACTER"
        ? `This is to certify that ${st.name}${pronounLine}, admission no. ${st.studentId}, has been a student of this institution at our ${data.branchName} campus. To the best of our knowledge, they bear a good moral character and have not taken part in any activity against the discipline of the school.`
        : `This is to certify that ${st.name}${pronounLine}, admission no. ${st.studentId}, was a student of this institution at our ${data.branchName} campus. All dues have been cleared and the school has no objection to their admission elsewhere.`;

  const rows: [string, string | null | undefined][] =
    data.type === "LEAVING"
      ? [
          ["Date of birth", st.dob],
          ["Date of admission", st.admissionDate],
          ["Class at leaving", st.className],
          ["Date of leaving", st.leftAt ?? data.issuedAt],
          ["Reason for leaving", st.leavingReason],
        ]
      : [
          ["Date of birth", st.dob],
          ["Class", st.className],
          ["Date of admission", st.admissionDate],
        ];

  return (
    <Document title={`${TITLES[data.type]} – ${st.name}`}>
      <Page size="A4" style={s.page}>
        <View style={s.frame}>
          <View style={s.inner}>
            <View style={s.head}>
              {data.school.logo ? <Image src={data.school.logo} style={s.logo} /> : null}
              <Text style={s.school}>{data.school.name}</Text>
              <Text style={s.sub}>
                {[data.branchName + " Campus", data.school.address, data.school.phone].filter(Boolean).join("  ·  ")}
              </Text>
              <Text style={s.title}>{TITLES[data.type]}</Text>
            </View>
            <View style={s.meta}>
              <Text>Serial no. {data.serialNumber}</Text>
              <Text>Date of issue: {data.issuedAt}</Text>
            </View>
            <Text style={s.body}>{body}</Text>
            <View style={s.table}>
              {rows
                .filter(([, v]) => v)
                .map(([label, value]) => (
                  <View key={label} style={s.row}>
                    <Text style={s.label}>{label}</Text>
                    <Text style={s.value}>{value}</Text>
                  </View>
                ))}
            </View>
            {data.remarks ? <Text style={s.remarks}>Remarks: {data.remarks}</Text> : null}
            <Text style={[s.body, { marginTop: 14 }]}>We wish them every success in the future.</Text>
            <View style={s.sign}>
              <Text style={s.line}>Class Teacher</Text>
              <Text style={s.line}>{data.principalName ? `${data.principalName}\nPrincipal` : "Principal"}</Text>
            </View>
          </View>
        </View>
      </Page>
    </Document>
  );
}
