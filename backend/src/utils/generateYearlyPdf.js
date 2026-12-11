import PDFDocument from "pdfkit";

export const generateYearlyPDF = (res, data) => {
  const doc = new PDFDocument({
    size: "A4",
    margin: 40,
  });

  // Set PDF response headers
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader(
    "Content-Disposition",
    'attachment; filename="yearly-report.pdf"',
  );

  // Connect PDF document with Express response
  doc.pipe(res);

  // Report heading
  doc.fontSize(20).font("Helvetica-Bold").text("MEDTRACK", { align: "center" });

  doc
    .moveDown(0.5)
    .fontSize(14)
    .font("Helvetica")
    .text("Yearly Clinic Report", { align: "center" });

  doc
    .moveDown(0.5)
    .fontSize(12)
    .text(`Year: ${data.selectedYear}`, { align: "center" });

  doc.moveDown(1.5);

  // Yearly Summary
  doc.fontSize(16).font("Helvetica-Bold").text("Yearly Summary");

  doc.moveDown(0.5);

  doc
    .fontSize(11)
    .font("Helvetica")
    .text(`Total Visits: ${data.totalVisits}`)
    .text(`Total Actual Cost: Rs. ${data.totalActualCost}`)
    .text(`Total Charged: Rs. ${data.totalCharged}`)
    .text(`Medicine Margin: Rs. ${data.totalProfit}`);

  doc.moveDown(1.5);

  // Monthly Breakdown
  doc.fontSize(16).font("Helvetica-Bold").text("Monthly Breakdown");

  doc.moveDown(0.8);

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

  const columns = [
    { title: "Month", x: 40, width: 110 },
    { title: "Visits", x: 150, width: 65 },
    { title: "Actual", x: 215, width: 95 },
    { title: "Charged", x: 310, width: 95 },
    { title: "Margin", x: 405, width: 80 },
  ];

  const startX = 40;
  const rowHeight = 25;
  let currentY = doc.y;

  // Draw monthly table header
  doc.rect(startX, currentY, 445, rowHeight).fill("#e2e8f0");
  doc.fillColor("#000000").font("Helvetica-Bold").fontSize(9);

  columns.forEach((column) => {
    doc.text(column.title, column.x + 5, currentY + 8, {
      width: column.width - 10,
    });
  });

  currentY += rowHeight;

  // Draw all 12 months, including months without visits
  for (let i = 1; i <= 12; i++) {
    const monthData = data.monthlyBreakdown.find((item) => item._id === i);

    const totalVisits = monthData?.totalVisits || 0;
    const actualCost = monthData?.totalActualCost || 0;
    const charged = monthData?.totalCharged || 0;
    const margin = monthData?.totalProfit || 0;

    const rowData = [
      monthNames[i - 1],
      totalVisits,
      `Rs. ${actualCost}`,
      `Rs. ${charged}`,
      `Rs. ${margin}`,
    ];

    doc.rect(startX, currentY, 445, rowHeight).stroke("#cbd5e1");

    doc.font("Helvetica").fontSize(9);

    rowData.forEach((value, index) => {
      const column = columns[index];

      doc
        .fillColor("#000000")
        .text(String(value), column.x + 5, currentY + 8, {
          width: column.width - 10,
        });
    });

    currentY += rowHeight;
  }

  doc.moveDown(2);

  // Visit Details
  doc.fontSize(16).font("Helvetica-Bold").text("Visit Details");

  doc.moveDown(0.8);

  const visitColumns = [
    { title: "Patient", x: 40, width: 115 },
    { title: "Date", x: 155, width: 85 },
    { title: "Actual", x: 240, width: 80 },
    { title: "Charged", x: 320, width: 85 },
    { title: "Margin", x: 405, width: 80 },
  ];

  const visitRowHeight = 30;
  const visitTableTop = doc.y;

  // Visit table header
  doc.rect(40, visitTableTop, 445, visitRowHeight).fill("#e2e8f0");
  doc.fillColor("#000000").font("Helvetica-Bold").fontSize(9);

  visitColumns.forEach((column) => {
    doc.text(column.title, column.x + 5, visitTableTop + 10, {
      width: column.width - 10,
    });
  });

  currentY = visitTableTop + visitRowHeight;

  // Visit rows
  doc.font("Helvetica").fontSize(9);

  data.visits.forEach((visit) => {
    // Check whether a new page is required
    if (currentY + visitRowHeight > doc.page.height - 40) {
      doc.addPage();
      currentY = 40;
    }

    const patientName = visit.patient?.name || "Unknown";

    const visitDate = new Date(visit.visitDate).toLocaleDateString("en-IN");

    const margin = visit.totalCharged - visit.totalActualCost;

    const rowData = [
      patientName,
      visitDate,
      `Rs. ${visit.totalActualCost}`,
      `Rs. ${visit.totalCharged}`,
      `Rs. ${margin}`,
    ];

    doc.rect(40, currentY, 445, visitRowHeight).stroke("#cbd5e1");

    rowData.forEach((value, index) => {
      const column = visitColumns[index];

      doc
        .fillColor("#000000")
        .text(String(value), column.x + 5, currentY + 10, {
          width: column.width - 10,
        });
    });

    currentY += visitRowHeight;
  });

  // Finish PDF
  doc.end();
};
