import PDFDocument from "pdfkit";

export const generateMonthlyPDF = (res, data) => {
  const doc = new PDFDocument({
    size: "A4",
    margin: 40,
  });

  // Set PDF response headers
  res.setHeader("Content-Type", "application/pdf");

  res.setHeader(
    "Content-Disposition",
    'attachment; filename="monthly-report.pdf"',
  );

  // Connect PDF document to Express response
  doc.pipe(res);

  // Month names
  const monthNames = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];

  const selectedMonth = monthNames[data.selectedMonth - 1];
  const reportYear = data.selectedYear;

  // Report heading
  doc.fontSize(20).font("Helvetica-Bold").text("MEDTRACK", { align: "center" });

  doc
    .moveDown(0.5)
    .fontSize(14)
    .font("Helvetica")
    .text("Monthly Clinic Report", { align: "center" });

  doc
    .moveDown(0.5)
    .fontSize(12)
    .text(`${selectedMonth} ${reportYear}`, { align: "center" });

  doc.moveDown(1.5);

  // Monthly Summary
  doc.fontSize(16).font("Helvetica-Bold").text("Monthly Summary");

  doc.moveDown(0.5);

  doc
    .fontSize(11)
    .font("Helvetica")
    .text(`Total Visits: ${data.totalVisits}`)
    .text(`Total Actual Cost: Rs. ${data.totalActualCost}`)
    .text(`Total Charged: Rs. ${data.totalCharged}`)
    .text(`Medicine Margin: Rs. ${data.totalProfit}`);

  doc.moveDown(1.5);

  // Visit Details Heading
  doc.fontSize(16).font("Helvetica-Bold").text("Visit Details");

  doc.moveDown(0.8);

  // Table configuration
  const tableTop = doc.y;
  const startX = 40;
  const rowHeight = 30;

  const columns = [
    { title: "Patient", x: 40, width: 115 },
    { title: "Date", x: 155, width: 85 },
    { title: "Actual", x: 240, width: 80 },
    { title: "Charged", x: 320, width: 85 },
    { title: "Margin", x: 405, width: 80 },
  ];

  // Draw table header
  doc.rect(startX, tableTop, 445, rowHeight).fill("#e2e8f0");

  doc.fillColor("#000000").font("Helvetica-Bold").fontSize(10);

  columns.forEach((column) => {
    doc.text(column.title, column.x + 5, tableTop + 10, {
      width: column.width - 10,
    });
  });

  let currentY = tableTop + rowHeight;

  // Draw visit rows
  doc.font("Helvetica").fontSize(9);

  data.visits.forEach((visit) => {
    // Add a new page if there is insufficient space
    if (currentY + rowHeight > doc.page.height - 40) {
      doc.addPage();
      currentY = 40;
    }

    const medicineMargin = visit.totalCharged - visit.totalActualCost;

    const patientName = visit.patient?.name || "Unknown";

    const visitDate = new Date(visit.visitDate).toLocaleDateString("en-IN");

    const rowData = [
      patientName,
      visitDate,
      `Rs. ${visit.totalActualCost}`,
      `Rs. ${visit.totalCharged}`,
      `Rs. ${medicineMargin}`,
    ];

    // Draw row border
    doc.rect(startX, currentY, 445, rowHeight).stroke("#cbd5e1");

    rowData.forEach((value, index) => {
      const column = columns[index];

      doc
        .fillColor("#000000")
        .text(String(value), column.x + 5, currentY + 10, {
          width: column.width - 10,
        });
    });

    currentY += rowHeight;
  });

  // Finish PDF
  doc.end();
};
