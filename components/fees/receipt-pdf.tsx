/* eslint-disable jsx-a11y/alt-text */
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Image,
} from "@react-pdf/renderer";

export type ReceiptPdfData = {
  receiptNumber: string;
  school: {
    name: string;
    logo?: string | null;
    address?: string | null;
    phone?: string | null;
  };
  branchName?: string;
  student: {
    name: string;
    studentId: string;
    className?: string;
    sectionName?: string;
  };
  fees: {
    type: string;
    month: number;
    year: number;
    amount: number;
  }[];
  subtotal: number;
  discount: number;
  total: number;
  paymentMethod: string;
  paidAt: string;
};

const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontSize: 10,
    fontFamily: "Helvetica",
    color: "#1e293b",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 24,
    borderBottomWidth: 2,
    borderBottomColor: "#1E3A5F",
    paddingBottom: 16,
  },
  schoolName: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1E3A5F",
  },
  gold: { color: "#F4A829" },
  branch: { color: "#B7791F", marginTop: 2, fontSize: 10, fontWeight: "bold" },
  receiptTitle: {
    fontSize: 14,
    fontWeight: "bold",
    textAlign: "right",
  },
  row: { flexDirection: "row", marginBottom: 4 },
  label: { width: 100, color: "#64748b" },
  table: { marginTop: 16, marginBottom: 16 },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#1E3A5F",
    color: "#fff",
    padding: 8,
    fontWeight: "bold",
  },
  tableRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#e2e8f0",
    padding: 8,
  },
  col1: { width: "40%" },
  col2: { width: "25%" },
  col3: { width: "35%", textAlign: "right" },
  totals: { marginTop: 8, alignItems: "flex-end" },
  totalRow: { flexDirection: "row", marginBottom: 4, width: 200, justifyContent: "space-between" },
  grandTotal: { fontSize: 14, fontWeight: "bold", color: "#1E3A5F", marginTop: 8 },
  footer: {
    marginTop: 40,
    borderTopWidth: 1,
    borderTopColor: "#e2e8f0",
    paddingTop: 16,
    textAlign: "center",
    color: "#94a3b8",
    fontSize: 8,
  },
  watermark: {
    position: "absolute",
    bottom: 120,
    left: 80,
    fontSize: 48,
    color: "#f1f5f9",
    transform: "rotate(-30deg)",
  },
  logo: { width: 48, height: 48, marginRight: 12 },
});

export function ReceiptPdf({ data }: { data: ReceiptPdfData }) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <Text style={styles.watermark}>PAID</Text>
        <View style={styles.header}>
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            {data.school.logo ? (
              <Image src={data.school.logo} style={styles.logo} />
            ) : null}
            <View>
              <Text style={styles.schoolName}>{data.school.name}</Text>
              {data.branchName ? (
                <Text style={styles.branch}>{data.branchName}</Text>
              ) : null}
              {data.school.address ? (
                <Text style={{ color: "#64748b", marginTop: 4 }}>{data.school.address}</Text>
              ) : null}
              {data.school.phone ? <Text>{data.school.phone}</Text> : null}
            </View>
          </View>
          <View>
            <Text style={styles.receiptTitle}>FEE RECEIPT</Text>
            <Text style={{ textAlign: "right", marginTop: 4 }}>{data.receiptNumber}</Text>
            <Text style={{ textAlign: "right", color: "#64748b" }}>{data.paidAt}</Text>
          </View>
        </View>

        <View>
          <View style={styles.row}>
            <Text style={styles.label}>Student</Text>
            <Text>{data.student.name}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Student ID</Text>
            <Text>{data.student.studentId}</Text>
          </View>
          {data.student.className ? (
            <View style={styles.row}>
              <Text style={styles.label}>Class</Text>
              <Text>
                {data.student.className}
                {data.student.sectionName ? ` - ${data.student.sectionName}` : ""}
              </Text>
            </View>
          ) : null}
          <View style={styles.row}>
            <Text style={styles.label}>Payment</Text>
            <Text>{data.paymentMethod}</Text>
          </View>
        </View>

        <View style={styles.table}>
          <View style={styles.tableHeader}>
            <Text style={styles.col1}>Fee Type</Text>
            <Text style={styles.col2}>Period</Text>
            <Text style={styles.col3}>Amount (PKR)</Text>
          </View>
          {data.fees.map((fee, i) => (
            <View key={i} style={styles.tableRow}>
              <Text style={styles.col1}>{fee.type}</Text>
              <Text style={styles.col2}>
                {MONTHS[fee.month - 1] ?? fee.month} {fee.year}
              </Text>
              <Text style={styles.col3}>{fee.amount.toLocaleString()}</Text>
            </View>
          ))}
        </View>

        <View style={styles.totals}>
          <View style={styles.totalRow}>
            <Text>Subtotal</Text>
            <Text>Rs. {data.subtotal.toLocaleString()}</Text>
          </View>
          {data.discount > 0 ? (
            <View style={styles.totalRow}>
              <Text style={styles.gold}>Discount</Text>
              <Text>- Rs. {data.discount.toLocaleString()}</Text>
            </View>
          ) : null}
          <View style={[styles.totalRow, styles.grandTotal]}>
            <Text>Total Paid</Text>
            <Text>Rs. {data.total.toLocaleString()}</Text>
          </View>
        </View>

        <View style={{ marginTop: 48, flexDirection: "row", justifyContent: "space-between" }}>
          <View>
            <View style={{ borderTopWidth: 1, width: 120, marginBottom: 4 }} />
            <Text>Cashier Signature</Text>
          </View>
          <View>
            <View style={{ borderTopWidth: 1, width: 120, marginBottom: 4 }} />
            <Text>Parent Signature</Text>
          </View>
        </View>

        <Text style={styles.footer}>
          Computer-generated receipt — no signature required if stamped. Powered by IlmTrack.
        </Text>
      </Page>
    </Document>
  );
}
