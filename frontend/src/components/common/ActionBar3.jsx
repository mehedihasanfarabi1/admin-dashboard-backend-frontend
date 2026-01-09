// components/common/ActionBar.jsx
import React, { useRef, useEffect, useState } from "react";
import { utils, writeFile } from "xlsx";
import Swal from "sweetalert2";
import ImportModal from "./ImportModal";
import { formatValue } from "../../utils/formatterPrint";
import { CompanyAPI } from "../../api/company";

export default function ActionBar({
  title = "",
  onCreate,
  onDelete,
  selectedCount = 0,
  data = [],
  onImport,
  exportFileName = "export",
  showCreate = true,
  showDelete = true,
  showImport = true,
  showExport = true,
  showPrint = true,
  columns = null,
  companyId = null,
  showCustomPrint = false,
  onCustomPrint = null,
}) {
  const importRef = useRef();
  const [companyInfo, setCompanyInfo] = useState({});

  // ✅ Load company info for header
  useEffect(() => {
    const loadCompany = async () => {
      try {
        let res;
        if (companyId) {
          res = await CompanyAPI.details(companyId);
        } else {
          const list = await CompanyAPI.list();
          res = Array.isArray(list) && list.length ? list[0] : {};
        }
        setCompanyInfo(res);
      } catch (err) {
        console.error("Failed to load company info:", err);
      }
    };
    loadCompany();
  }, [companyId]);

  const getColumns = () => {
    if (!data.length) return [];
    let cols = columns && columns.length ? columns : Object.keys(data[0]);

    cols = cols.filter((c) => c.toLowerCase() !== "id");

    return ["sr_no", ...cols];
  };


  // ✅ Export to Excel
  const handleExport = () => {
    if (!data.length) return Swal.fire("No data to export!", "", "warning");

    const cols = getColumns();
    const formattedData = data.map((row, index) => {
      const newRow = { sr_no: index + 1 };
      cols.forEach((k) => {
        if (k !== "sr_no") newRow[k] = formatValue(row[k]);
      });
      return newRow;
    });

    const worksheet = utils.json_to_sheet(formattedData);
    const workbook = utils.book_new();
    utils.book_append_sheet(workbook, worksheet, "Data");
    writeFile(workbook, `${exportFileName}.xlsx`);
  };

  // ✅ Smart Print function for any type of data
  const handlePrint = () => {
    if (!data.length) {
      return Swal.fire({
        icon: 'warning',
        title: 'প্রিন্ট এরর',
        text: 'প্রিন্ট করার জন্য কোনো ডাটা নেই!',
        confirmButtonText: 'ঠিক আছে'
      });
    }

    const currentDate = new Date().toLocaleDateString('bn-BD', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
    const currentTime = new Date().toLocaleTimeString('bn-BD');

    // Analyze data structure to determine print format
    const firstRow = data[0];
    const columns = getColumns();

    // Detect special fields
    const hasNestedData = firstRow.loan_type_data || firstRow.children || firstRow.sub_items;
    const hasAmountFields = columns.some(col =>
      col.toLowerCase().includes('amount') ||
      col.toLowerCase().includes('total') ||
      col.toLowerCase().includes('price') ||
      col.toLowerCase().includes('charge') ||
      col.toLowerCase().includes('rent')
    );

    const hasDateFields = columns.some(col =>
      col.toLowerCase().includes('date') ||
      col.toLowerCase().includes('time')
    );

    // Create column translations
    const columnTranslations = {
      // Common English to Bengali translations
      'sr_no': 'ক্রমিক',
      'serial': 'ক্রমিক',
      'id': 'আইডি',
      'name': 'নাম',
      'title': 'শিরোনাম',
      'description': 'বর্ণনা',
      'date': 'তারিখ',
      'time': 'সময়',
      'quantity': 'পরিমাণ',
      'amount': 'পরিমাণ',
      'total': 'মোট',
      'price': 'দাম',
      'rate': 'হার',
      'status': 'স্ট্যাটাস',
      'type': 'ধরন',
      'category': 'বিভাগ',
      'code': 'কোড',
      'phone': 'ফোন',
      'email': 'ইমেইল',
      'address': 'ঠিকানা',
      'city': 'শহর',
      'country': 'দেশ',
      'created_at': 'তৈরি হয়েছে',
      'updated_at': 'আপডেট হয়েছে',
      'user': 'ব্যবহারকারী',
      'customer': 'গ্রাহক',
      'supplier': 'সরবরাহকারী',
      'employee': 'কর্মচারী',

      // Delivery specific
      'delivery_no': 'ডিও নং',
      'delivery_date': 'ডেলিভারি তারিখ',
      'booking_no': 'বুকিং নং',
      'booking_party': 'বুকিং পাটি',
      'lot_no': 'লট নং',
      'bag_type': 'বস্তার ধরন',
      'weight': 'ওজন',
      'rent': 'ভাড়া',
      'rent_total': 'মোট ভাড়া',
      'labour_charge': 'লেবার চার্জ',
      'loan_amount': 'লোন পরিমাণ',
      'interest_amount': 'সার্ভিস চার্জ',
      'delivery_empty_bag': 'খালি বস্তা',
      'net_total': 'নেট মোট',
      'sr_name': 'এস আর নাম',
      'party_name': 'পার্টি নাম',
      'factory_name': 'ফ্যাক্টরি নাম',
    };

    // Function to format cell value based on data type
    const formatPrintValue = (key, value) => {
      if (value === null || value === undefined || value === '') return '-';

      // Handle nested objects
      if (typeof value === 'object' && !(value instanceof Date)) {
        if (key === 'loan_type_data') {
          // Special handling for loan type data
          return Object.entries(value)
            .map(([loanType, details]) =>
              `${loanType}: ${details.adjust_amount || 0}`
            )
            .join(', ');
        }
        return JSON.stringify(value);
      }

      // Handle dates
      if (value instanceof Date || (typeof value === 'string' && key.toLowerCase().includes('date'))) {
        try {
          const date = new Date(value);
          return date.toLocaleDateString('bn-BD');
        } catch {
          return value;
        }
      }

      // Handle numbers
      if (typeof value === 'number') {
        // Check if it's a decimal number
        if (Number.isInteger(value)) {
          return value.toLocaleString('bn-BD');
        } else {
          return value.toFixed(2).toLocaleString('bn-BD');
        }
      }

      // Handle booleans
      if (typeof value === 'boolean') {
        return value ? 'হ্যাঁ' : 'না';
      }

      return String(value);
    };

    // Generate table headers
    const generateHeaders = () => {
      if (hasNestedData && firstRow.loan_type_data) {
        // Handle loan type data structure
        const loanTypes = Object.keys(firstRow.loan_type_data);
        const regularColumns = columns.filter(col =>
          !['loan_type_data', 'id'].includes(col)
        );

        // Map regular columns to Bengali
        const bengaliColumns = regularColumns.map(col => {
          const label = columnTranslations[col] || col.replace(/_/g, ' ').toUpperCase();
          return `<th rowspan="2">${label}</th>`;
        }).join('');

        // Loan type headers
        const loanHeaders = loanTypes.map(loanType => `
        <th colspan="3" style="background: #e3f2fd !important;">${loanType}</th>
      `).join('');

        return `
        <tr>
          <th rowspan="2" style="width: 5%;">ক্রমিক</th>
          ${bengaliColumns}
          ${loanHeaders}
        </tr>
        <tr>
          ${loanTypes.map(() => `
            <th>আদায়</th>
            <th>দিন</th>
            <th>সার্ভিস</th>
          `).join('')}
        </tr>
      `;
      } else {
        // Regular headers
        const headers = columns.filter(col => col !== 'sr_no').map(col => {
          const label = columnTranslations[col] || col.replace(/_/g, ' ').toUpperCase();

          // Add width for certain columns
          let style = '';
          if (col.toLowerCase().includes('amount') || col.toLowerCase().includes('total') || col.toLowerCase().includes('price')) {
            style = 'style="width: 10%;"';
          } else if (col.toLowerCase().includes('date')) {
            style = 'style="width: 10%;"';
          } else if (col.toLowerCase().includes('description') || col.toLowerCase().includes('name')) {
            style = 'style="width: 20%;"';
          }

          return `<th ${style}>${label}</th>`;
        }).join('');

        return `
        <tr>
          <th style="width: 5%;">ক্রমিক</th>
          ${headers}
        </tr>
      `;
      }
    };

    // Generate table rows
    const generateRows = () => {
      return data.map((row, index) => {
        if (hasNestedData && row.loan_type_data) {
          // Handle loan type data rows
          const loanTypes = Object.keys(firstRow.loan_type_data);
          const regularColumns = columns.filter(col =>
            !['loan_type_data', 'id'].includes(col)
          );

          const regularCells = regularColumns.map(col => {
            const value = row[col];
            const formattedValue = formatPrintValue(col, value);

            // Add alignment classes
            let cellClass = '';
            if (col.toLowerCase().includes('amount') || col.toLowerCase().includes('total') || col.toLowerCase().includes('price') || col.toLowerCase().includes('charge') || col.toLowerCase().includes('rent')) {
              cellClass = 'class="text-end"';
            } else if (col.toLowerCase().includes('date')) {
              cellClass = 'class="text-center"';
            }

            return `<td ${cellClass}>${formattedValue}</td>`;
          }).join('');

          const loanTypeCells = loanTypes.map(loanType => {
            const loanData = row.loan_type_data?.[loanType] || { adjust_amount: 0, adjust_day: 0, interest_amount: 0 };
            return `
            <td class="text-end">${loanData.adjust_amount?.toFixed(2) || '0.00'}</td>
            <td class="text-center">${loanData.adjust_day || '0'}</td>
            <td class="text-end">${loanData.interest_amount?.toFixed(2) || '0.00'}</td>
          `;
          }).join('');

          return `
          <tr>
            <td class="text-center">${index + 1}</td>
            ${regularCells}
            ${loanTypeCells}
          </tr>
        `;
        } else {
          // Regular rows
          const cells = columns.filter(col => col !== 'sr_no').map(col => {
            const value = row[col];
            const formattedValue = formatPrintValue(col, value);

            // Add alignment based on content type
            let cellClass = '';
            if (typeof value === 'number') {
              cellClass = 'class="text-end"';
            } else if (col.toLowerCase().includes('date')) {
              cellClass = 'class="text-center"';
            } else if (col.toLowerCase().includes('status') || col.toLowerCase().includes('type')) {
              cellClass = 'class="text-center"';
            }

            return `<td ${cellClass}>${formattedValue}</td>`;
          }).join('');

          return `
          <tr>
            <td class="text-center">${index + 1}</td>
            ${cells}
          </tr>
        `;
        }
      }).join('');
    };

    // Calculate totals if there are numeric fields
    const calculateTotals = () => {
      if (!hasAmountFields) return '';

      const numericColumns = columns.filter(col => {
        const key = col.toLowerCase();
        return (
          key.includes('amount') ||
          key.includes('total') ||
          key.includes('price') ||
          key.includes('charge') ||
          key.includes('rent') ||
          key.includes('quantity') ||
          key.includes('qty')
        ) && col !== 'sr_no';
      });

      if (numericColumns.length === 0) return '';

      const totals = {};
      numericColumns.forEach(col => {
        totals[col] = data.reduce((sum, row) => {
          const value = row[col];
          return sum + (parseFloat(value) || 0);
        }, 0);
      });

      // Generate totals row
      const totalCells = columns.filter(col => col !== 'sr_no').map(col => {
        if (numericColumns.includes(col)) {
          const total = totals[col];
          return `<td class="text-end fw-bold">${typeof total === 'number' ? total.toFixed(2) : total}</td>`;
        } else if (col === 'loan_type_data') {
          return '<td colspan="3"></td>';
        } else {
          return '<td></td>';
        }
      }).join('');

      return `
      <tr style="background-color: #f0f0f0; font-weight: bold;">
        <td class="text-end" colspan="${columns.filter(c => c === 'sr_no' ? 1 : 0).length + 1}">সর্বমোট:</td>
        ${totalCells}
      </tr>
    `;
    };

    const totalsRow = calculateTotals();

    // Generate the HTML
    const html = `
    <!DOCTYPE html>
    <html lang="bn">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>${title}</title>
      <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css" rel="stylesheet"/>
      <style>
        @import url('https://fonts.maateen.me/solaiman-lipi/font.css');
        
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
          font-family: 'SolaimanLipi', 'Segoe UI', Arial, sans-serif;
        }
        
        body { 
          padding: 20px; 
          direction: ltr;
        }
        
        .print-container {
          max-width: 100%;
          margin: 0 auto;
        }
        
        .header-container {
          text-align: center;
          margin-bottom: 20px;
          padding-bottom: 15px;
          border-bottom: 2px solid #000;
        }

        .company-name {
          font-size: 24px;
          font-weight: bold;
          margin-bottom: 5px;
          color: #2c3e50;
        }

        .company-info {
          font-size: 14px;
          color: #555;
          margin-bottom: 5px;
        }

        .report-title {
          font-size: 20px;
          font-weight: 700;
          margin: 10px 0;
          color: #1a237e;
        }

        .report-meta {
          font-size: 13px;
          color: #666;
          margin-top: 10px;
        }

        .print-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 12px;
          margin: 20px 0;
        }

        .print-table thead th {
          background: #2c3e50 !important;
          color: white !important;
          font-weight: bold;
          padding: 8px 6px;
          border: 1px solid #000;
          vertical-align: middle;
        }

        .print-table tbody td {
          padding: 6px 5px;
          border: 1px solid #000;
          vertical-align: middle;
        }

        .print-table tfoot td {
          padding: 8px 6px;
          border: 1px solid #000;
          font-weight: bold;
          background: #e9ecef !important;
        }

        .text-end {
          text-align: right !important;
        }

        .text-center {
          text-align: center !important;
        }

        .text-start {
          text-align: left !important;
        }

        .fw-bold {
          font-weight: bold !important;
        }

        .signature-section {
          margin-top: 40px;
          padding-top: 20px;
          border-top: 1px solid #000;
        }

        .signature-box {
          display: inline-block;
          width: 30%;
          text-align: center;
          margin: 0 1.5%;
        }

        .signature-line {
          border-top: 1px solid #000;
          margin-top: 40px;
          padding-top: 5px;
          font-size: 12px;
        }

        .footer-note {
          text-align: center;
          margin-top: 20px;
          font-size: 11px;
          color: #666;
        }

        @media print {
          @page {
            size: A4 landscape;
            margin: 10mm;
          }
          
          body {
            padding: 0;
            font-size: 11px;
          }
          
          .print-table {
            font-size: 11px;
          }
          
          .company-name {
            font-size: 22px;
          }
          
          .report-title {
            font-size: 18px;
          }
          
          .no-print {
            display: none !important;
          }
        }
      </style>
    </head>
    <body>
      <div class="print-container">
        <div class="header-container">
          <div class="company-name">${companyInfo.name || "হিমাগার ম্যানেজমেন্ট সিস্টেম"}</div>
          <div class="company-info">
            ${companyInfo.address || "ঠিকানা: আপনার কোম্পানির ঠিকানা"}<br/>
            ফোন: ${companyInfo.phone || "০১৭XX-XXXXXX"} | ইমেইল: ${companyInfo.email || "info@company.com"}
          </div>
          <div class="report-title">${title}</div>
          <div class="report-meta">
            প্রিন্টের তারিখ: ${currentDate} | সময়: ${currentTime} | মোট রেকর্ড: ${data.length} টি
          </div>
        </div>

        <table class="print-table">
          <thead>
            ${generateHeaders()}
          </thead>
          <tbody>
            ${generateRows()}
          </tbody>
          ${totalsRow ? `<tfoot>${totalsRow}</tfoot>` : ''}
        </table>

        <div class="signature-section">
          <div class="signature-box">
            <div class="signature-line">
              প্রস্তুতকারীর স্বাক্ষর<br/>
              তারিখ: ${currentDate}
            </div>
          </div>
          <div class="signature-box">
            <div class="signature-line">
              চেককারীর স্বাক্ষর<br/>
              তারিখ: ________________
            </div>
          </div>
          <div class="signature-box">
            <div class="signature-line">
              অনুমোদনকারীর স্বাক্ষর<br/>
              তারিখ: ________________
            </div>
          </div>
        </div>

      </div>
      
      <script>
        window.onload = function() {
          setTimeout(function() {
            window.print();
            setTimeout(function() {
              window.close();
            }, 1000);
          }, 500);
        };
      </script>
    </body>
    </html>
  `;

    const printWindow = window.open('', '_blank', 'width=1200,height=800');
    printWindow.document.write(html);
    printWindow.document.close();
  };

  // আপনার মূল ActionBar কম্পোনেন্টে এই handlePrint ফাংশনটি ব্যবহার করুন
  return (
    <div className="action-bar d-flex flex-wrap justify-content-between align-items-center mb-1">
      <h4 className="m-0">{title}</h4>
      <div className="d-flex flex-wrap gap-2 mt-2 mt-md-0">
        {showCreate && <button className="btn btn-success" onClick={onCreate} style={{ borderRadius: "3px" }}>+ Create</button>}
        {showDelete && selectedCount > -1 && <button className="btn btn-danger" onClick={onDelete} style={{ borderRadius: "3px" }}>Delete ({selectedCount})</button>}
        {showImport && <button className="btn btn-warning text-white" onClick={() => importRef.current?.open()} style={{ borderRadius: "3px" }}>Import</button>}
        {showExport && data.length > 0 && <button className="btn btn-primary" onClick={handleExport} style={{ borderRadius: "3px" }}>Export</button>}
        {showPrint && data.length > 0 && <button className="btn btn-dark" onClick={handlePrint} style={{ borderRadius: "3px" }}>Print</button>}
        {showCustomPrint && typeof onCustomPrint === "function" && ( <button className="btn btn-outline-dark" onClick={onCustomPrint} style={{ borderRadius: "3px" }}>Custom Print </button>)}</div>
      <ImportModal ref={importRef} onImport={onImport} />
    </div>
  );

}
