const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const db = require("./models/db");
const PDFDocument = require("pdfkit");

const app = express();
const port = 5000;

app.use(cors());
app.use(bodyParser.json());

// Save loan
app.post("/loan", (req, res) => {
  const { principal, interestRate, emiMonths, startDate } = req.body;

  const sql = `INSERT INTO loans (principal, interest_rate, emi_months, start_date)
               VALUES (?, ?, ?, ?)`;

  db.query(sql, [principal, interestRate, emiMonths, startDate], (err, result) => {
    if (err) {
      console.error("DB error:", err);
      return res.json({ message: "Database error" });
    }
    res.json({ success: true, message: "Loan saved successfully", id: result.insertId });


  });
});

// Fetch all loans
app.get("/loantable", (req, res) => {
  const sql = `SELECT * FROM loans`;

  db.query(sql, (err, rows) => {
    if (err) {
      console.error("DB error:", err);
      return res.json({ message: "Database error" });
    }
    res.json(rows);
  });
});

// Delete loan
app.delete("/loan/:id", (req, res) => {
  const loanId = req.params.id;
  const sql = `DELETE FROM loans WHERE id = ?`;

  db.query(sql, [loanId], (err, result) => {
    if (err) {
      console.error("DB error:", err);
      return res.json({ message: "Database error" });
    }
    res.json({ message: "Loan deleted successfully" });
  });
});

// EMI Schedule
app.get("/emi-schedule/:id", (req, res) => {
  const loanId = req.params.id;
  const sql = `SELECT * FROM loans WHERE id = ?`;

  db.query(sql, [loanId], (err, rows) => {
    if (err) return res.json({ message: "Database error" });
    if (rows.length === 0) return res.json({ message: "Loan not found" });

    const loan = rows[0];
    const P = loan.principal;
    const r = loan.interest_rate / 12 / 100;
    const n = loan.emi_months;

    const EMI = Math.round(
      (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1)
    );

    let balance = P;
    let schedule = [];
    let startDate = new Date(loan.start_date);

    for (let i = 1; i <= n; i++) {
      let interest = Math.round(balance * r);
      let principalPart = EMI - interest;
      balance -= principalPart;

      let emiDate = new Date(startDate);
      emiDate.setMonth(startDate.getMonth() + i);

      schedule.push({
        srNo: i,
        date: `${String(emiDate.getDate()).padStart(2, "0")}-${String(
          emiDate.getMonth() + 1
        ).padStart(2, "0")}-${emiDate.getFullYear()}`,
        emi: EMI,
        balance: balance > 0 ? Math.round(balance) : 0,
      });
    }

    res.json({ EMI, schedule });
  });
});

// Download PDF
app.get("/download-pdf/:id", (req, res) => {
  const loanId = req.params.id;
  const sql = `SELECT * FROM loans WHERE id = ?`;

  db.query(sql, [loanId], (err, rows) => {
    if (err) return res.json({ message: "Database error" });
    if (rows.length === 0) return res.json({ message: "Loan not found" });

    const loan = rows[0];
    const P = loan.principal;
    const r = loan.interest_rate / 12 / 100;
    const n = loan.emi_months;

    const EMI = Math.round(
      (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1)
    );

    let balance = P;
    let schedule = [];
    let startDate = new Date(loan.start_date);

    for (let i = 1; i <= n; i++) {
      let interest = Math.round(balance * r);
      let principalPart = EMI - interest;
      balance -= principalPart;

      let emiDate = new Date(startDate);
      emiDate.setMonth(startDate.getMonth() + i);

      schedule.push({
        srNo: i,
        date: `${String(emiDate.getDate()).padStart(2, "0")}-${String(
          emiDate.getMonth() + 1
        ).padStart(2, "0")}-${emiDate.getFullYear()}`,
        emi: EMI,
        balance: balance > 0 ? Math.round(balance) : 0,
      });
    }

    // PDF create
    const doc = new PDFDocument();
    const filename = `emi_schedule_${loanId}.pdf`;

    res.setHeader("Content-disposition", `attachment; filename=${filename}`);
    res.setHeader("Content-type", "application/pdf");

    doc.pipe(res);

    doc.fontSize(16).text("EMI Schedule", { align: "center" });
    doc.moveDown();

    doc.fontSize(12).text("Sr.   Date         EMI Amount   Balance Amount");
    doc.moveDown(0.5);

    schedule.forEach((row) => {
      doc.text(`${row.srNo}   ${row.date}   ${row.emi}   ${row.balance}`);
    });

    doc.end();
  });
});

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
