(function (root, factory) {
  var api = factory();
  if (typeof module === "object" && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.SimpleiTechQuotationPdf = api;
  }
})(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";

  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  var PAGE_W = 595;
  var PAGE_H = 842;
  var MARGIN_L = 36;
  var MARGIN_R = 559;
  var CONTENT_W = MARGIN_R - MARGIN_L; // 523
  var MIN_Y = 58;

  var COLOR_NAVY = "0.000 0.153 0.365";
  var COLOR_GOLD = "0.886 0.620 0.129";
  var COLOR_BLUE = "0.114 0.306 0.847";
  var COLOR_EMERALD = "0.016 0.471 0.341";
  var COLOR_DARK = "0.059 0.090 0.165";
  var COLOR_SLATE = "0.200 0.255 0.333";
  var COLOR_MUTED = "0.392 0.455 0.545";
  var COLOR_LIGHT_BG = "0.973 0.980 0.988";
  var COLOR_ALT_ROW = "0.945 0.961 0.976";
  var COLOR_BLUE_BG = "0.937 0.965 1.000";
  var COLOR_BORDER = "0.796 0.835 0.882";
  var COLOR_WHITE = "1 1 1";
  var COLOR_HDR_SUB = "0.820 0.867 0.925";
  var COLOR_HDR_LINK = "0.576 0.773 0.992";

  function parseUtcTimestamp(raw) {
    if (!raw) return null;
    var str = String(raw).trim();
    if (!str) return null;
    if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(str)) {
      str = str.replace(" ", "T") + "Z";
    } else if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/.test(str)) {
      str = str + "Z";
    }
    var d = new Date(str);
    return Number.isNaN(d.getTime()) ? null : d;
  }

  function formatIstTimestamp(raw) {
    var d = parseUtcTimestamp(raw);
    if (!d) return raw ? sanitizePdfText(String(raw)) : "Not recorded";
    var ist = new Date(d.getTime() + 330 * 60 * 1000);
    var dd = String(ist.getUTCDate()).padStart(2, "0");
    var mmm = MONTHS[ist.getUTCMonth()];
    var yyyy = ist.getUTCFullYear();
    var h24 = ist.getUTCHours();
    var ampm = h24 >= 12 ? "PM" : "AM";
    var h12 = String(h24 % 12 || 12).padStart(2, "0");
    var mm = String(ist.getUTCMinutes()).padStart(2, "0");
    var ss = String(ist.getUTCSeconds()).padStart(2, "0");
    return dd + " " + mmm + " " + yyyy + ", " + h12 + ":" + mm + ":" + ss + " " + ampm + " IST";
  }

  function formatIstValidityDate(raw, daysValid) {
    if (daysValid === undefined) daysValid = 15;
    var d = parseUtcTimestamp(raw);
    if (!d) return daysValid + " days from issue";
    var target = new Date(d.getTime() + (330 * 60 * 1000) + (daysValid * 86400 * 1000));
    var dd = String(target.getUTCDate()).padStart(2, "0");
    var mmm = MONTHS[target.getUTCMonth()];
    var yyyy = target.getUTCFullYear();
    return dd + " " + mmm + " " + yyyy + " (" + daysValid + " Days)";
  }

  function formatPdfCreationDate(raw) {
    var d = parseUtcTimestamp(raw);
    if (!d) return null;
    var ist = new Date(d.getTime() + 330 * 60 * 1000);
    var yyyy = ist.getUTCFullYear();
    var mo = String(ist.getUTCMonth() + 1).padStart(2, "0");
    var dd = String(ist.getUTCDate()).padStart(2, "0");
    var hh = String(ist.getUTCHours()).padStart(2, "0");
    var mm = String(ist.getUTCMinutes()).padStart(2, "0");
    var ss = String(ist.getUTCSeconds()).padStart(2, "0");
    return "D:" + yyyy + mo + dd + hh + mm + ss + "+05'30'";
  }

  function sanitizePdfText(input) {
    if (input === null || input === undefined) return "";
    return String(input)
      .replace(/\r\n/g, "\n")
      .replace(/\r/g, "\n")
      .replace(/\u20B9\s*/g, "INR ")
      .replace(/[\u2013\u2014]/g, "-")
      .replace(/[\u00B7\u2022]/g, "|")
      .replace(/[\u2018\u2019]/g, "'")
      .replace(/[\u201C\u201D]/g, '"')
      .replace(/\u2026/g, "...")
      .replace(/\u00A0/g, " ")
      .replace(/[^\x20-\x7E\n]/g, "?");
  }

  function escapePdfLiteral(text) {
    return text
      .replace(/\\/g, "\\\\")
      .replace(/\(/g, "\\(")
      .replace(/\)/g, "\\)");
  }

  function charWidthFactor(ch, font) {
    if (font === "F3" || font === "F4") return 0.6;
    var isBold = font === "F2";
    if (ch === " ") return isBold ? 0.28 : 0.28;
    if ("ilI.,:;!'|".indexOf(ch) !== -1) return isBold ? 0.30 : 0.28;
    if ("fjrt()-[]/\\\"".indexOf(ch) !== -1) return isBold ? 0.36 : 0.34;
    if ("mwMW@%".indexOf(ch) !== -1) return isBold ? 0.88 : 0.84;
    if (ch >= "A" && ch <= "Z") return isBold ? 0.72 : 0.67;
    if (ch >= "0" && ch <= "9") return isBold ? 0.58 : 0.56;
    return isBold ? 0.58 : 0.54;
  }

  function measureTextWidth(text, font, size) {
    var width = 0;
    for (var i = 0; i < text.length; i++) {
      width += charWidthFactor(text[i], font) * size;
    }
    return width;
  }

  function wrapText(text, maxWidth, font, size) {
    var cleaned = sanitizePdfText(text).trim();
    if (!cleaned) return [""];

    var paragraphs = cleaned.split("\n");
    var lines = [];

    for (var p = 0; p < paragraphs.length; p++) {
      var trimmed = paragraphs[p].replace(/\s+/g, " ").trim();
      if (!trimmed) {
        lines.push("");
        continue;
      }

      var words = trimmed.split(" ");
      var current = "";

      for (var w = 0; w < words.length; w++) {
        var word = words[w];
        var candidate = current ? (current + " " + word) : word;
        if (measureTextWidth(candidate, font, size) <= maxWidth) {
          current = candidate;
        } else {
          if (current) {
            lines.push(current);
            current = "";
          }
          if (measureTextWidth(word, font, size) <= maxWidth) {
            current = word;
          } else {
            var chunk = "";
            for (var i = 0; i < word.length; i++) {
              var nextChunk = chunk + word[i];
              if (measureTextWidth(nextChunk, font, size) > maxWidth && chunk) {
                lines.push(chunk);
                chunk = word[i];
              } else {
                chunk = nextChunk;
              }
            }
            current = chunk;
          }
        }
      }
      if (current) lines.push(current);
    }

    return lines.length ? lines : [""];
  }

  function parseDiscountSnapshot(rawJson) {
    if (!rawJson) return null;
    try {
      var parsed = JSON.parse(String(rawJson));
      if (parsed && typeof parsed === "object") return parsed;
    } catch (e) {}
    return null;
  }

  function formatInrNum(val) {
    return "INR " + Math.round(val).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }

  function formatRateRange(minVal, maxVal) {
    var lo = Number(minVal || 0);
    var hi = Number(maxVal || lo);
    if (lo <= 0 && hi <= 0) return "";
    if (hi > lo) return formatInrNum(lo) + "-" + formatInrNum(hi) + "/day";
    return formatInrNum(lo) + "/day";
  }

  function normalizeQuotationRecord(raw) {
    raw = raw || {};
    var reqNum = sanitizePdfText(raw.request_number || "").trim() || "SIT-PENDING";
    var createdAt = sanitizePdfText(raw.created_at || "").trim();
    var calSlotStart = sanitizePdfText(raw.calendar_slot_start || "").trim();
    var consultationTime = sanitizePdfText(raw.consultation_date_time || "").trim();
    if (!consultationTime && calSlotStart) {
      consultationTime = formatIstTimestamp(calSlotStart);
    }
    if (!consultationTime) {
      consultationTime = "To be scheduled";
    }

    var rawPayment = sanitizePdfText(raw.preferred_payment_method || "").trim();
    var paymentMethod = (!rawPayment || /^not specified$/i.test(rawPayment))
      ? "To be confirmed after final written quote"
      : rawPayment;

    var rawEstimate = sanitizePdfText(raw.illustrative_estimate || "").trim();
    var estimate = rawEstimate || "Custom quotation required after consultation review.";

    var rawServices = sanitizePdfText(raw.services || "").trim() || "General IT Consultation";
    var rawWorkDays = sanitizePdfText(raw.estimated_work_days || "").trim() || "To be confirmed";
    var rawBookingRef = sanitizePdfText(raw.cal_booking_reference || "").trim() || "Pending confirmation";
    var rawStatus = sanitizePdfText(raw.status || "confirmed").trim().toUpperCase();
    var rawNotes = sanitizePdfText(raw.notes || "").trim();

    var discountDetails = sanitizePdfText(raw.discount_details || "").trim();
    var discountWindow = sanitizePdfText(raw.discount_window || "").trim();
    var rawSnapshot = raw.discount_snapshot_json ? String(raw.discount_snapshot_json).trim() : "";

    if (!discountDetails) {
      var m = estimate.match(/\[Real price:\s*([^;\]]+);\s*([^\]]+)\]/i);
      if (m) {
        discountDetails = m[2].trim() + " (Real price: " + m[1].trim() + ")";
      }
    }
    if (discountDetails && !discountWindow) {
      discountWindow = "Open-Ended / Legacy Entry";
    }

    return {
      request_number: reqNum,
      client_name: sanitizePdfText(raw.client_name || "").trim() || "Valued Client",
      email: sanitizePdfText(raw.email || "").trim() || "Not provided",
      phone_number: sanitizePdfText(raw.phone_number || "").trim() || "Not provided",
      services: rawServices,
      estimated_work_days: rawWorkDays,
      illustrative_estimate: estimate,
      discount_details: discountDetails,
      discount_window: discountWindow,
      discount_snapshot_json: rawSnapshot,
      preferred_payment_method: paymentMethod,
      consultation_date_time: consultationTime,
      calendar_slot_start: calSlotStart,
      cal_booking_reference: rawBookingRef,
      notes: rawNotes,
      status: rawStatus,
      created_at: createdAt
    };
  }

  function buildQuotationPdfFilename(requestNumber) {
    var safe = sanitizePdfText(requestNumber || "SIT-QUOTATION")
      .trim()
      .replace(/[^A-Za-z0-9._-]+/g, "-")
      .replace(/^-+|-+$/g, "");
    return "SimpleiTech-Quotation-" + (safe || "Reference") + ".pdf";
  }

  function parseEstimateSummary(estimateText) {
    var clean = sanitizePdfText(estimateText).trim();
    var isCustom = /custom quotation required|no sample price shown/i.test(clean);

    var discountMatch = clean.match(/^(.*?)\s*\[Real price:\s*([^;\]]+);\s*([^\]]+)\]\s*$/i);
    if (discountMatch) {
      return {
        isCustom: isCustom,
        headline: discountMatch[1].trim(),
        originalRate: discountMatch[2].trim(),
        discountSummary: discountMatch[3].trim()
      };
    }

    return {
      isCustom: isCustom,
      headline: clean,
      originalRate: null,
      discountSummary: null
    };
  }

  function SimplePdfDocument(reqNumber, creationDate) {
    this.pages = [];
    this.currentOps = [];
    this.y = PAGE_H;
    this.reqNumber = reqNumber;
    this.creationDate = creationDate;
    this.encoder = new TextEncoder();
  }

  SimplePdfDocument.prototype.startPage = function (isContinuation) {
    this.currentOps = [];
    this.pages.push(this.currentOps);

    if (!isContinuation) {
      this.fillRect(0, 754, PAGE_W, 88, COLOR_NAVY);
      this.fillRect(0, 750, PAGE_W, 4, COLOR_GOLD);

      var simpleW = measureTextWidth("Simple", "F2", 22);
      var iW = measureTextWidth("i", "F2", 22);
      this.drawText(MARGIN_L, 804, "Simple", "F2", 22, COLOR_WHITE);
      this.drawText(MARGIN_L + simpleW, 804, "i", "F2", 22, COLOR_GOLD);
      this.drawText(MARGIN_L + simpleW + iW, 804, "Tech", "F2", 22, COLOR_WHITE);

      this.drawText(MARGIN_L, 785, "IT Consulting, Cloud Architecture & Software Solutions", "F1", 9, COLOR_HDR_SUB);
      this.drawText(MARGIN_L, 770, "https://simpleitech.com   |   sales@simpleitech.com   |   +91 829 650 9546", "F1", 8.5, COLOR_HDR_LINK);

      this.drawRightText(MARGIN_R, 807, "ROUGH QUOTATION", "F2", 15, COLOR_GOLD);
      this.drawRightText(MARGIN_R, 790, "PRELIMINARY ESTIMATION (NON-BINDING)", "F2", 8, COLOR_HDR_SUB);
      this.drawRightText(MARGIN_R, 772, "Ref: " + this.reqNumber, "F4", 9.5, COLOR_WHITE);

      this.y = 738;
    } else {
      this.fillRect(0, 798, PAGE_W, 44, COLOR_NAVY);
      this.fillRect(0, 795, PAGE_W, 3, COLOR_GOLD);
      this.drawText(MARGIN_L, 815, "SimpleiTech  |  Rough Quotation (Continued)", "F2", 11, COLOR_WHITE);
      this.drawRightText(MARGIN_R, 815, "Ref: " + this.reqNumber, "F4", 9.5, COLOR_GOLD);
      this.y = 778;
    }
  };

  SimplePdfDocument.prototype.ensureSpace = function (neededHeight) {
    if (this.y - neededHeight < MIN_Y) {
      this.startPage(true);
    }
  };

  SimplePdfDocument.prototype.fillRect = function (x, yBottom, w, h, rgb) {
    this.currentOps.push(rgb + " rg");
    this.currentOps.push(x.toFixed(2) + " " + yBottom.toFixed(2) + " " + w.toFixed(2) + " " + h.toFixed(2) + " re f");
  };

  SimplePdfDocument.prototype.strokeRect = function (x, yBottom, w, h, rgb, lineWidth) {
    if (lineWidth === undefined) lineWidth = 0.75;
    this.currentOps.push(lineWidth.toFixed(2) + " w");
    this.currentOps.push(rgb + " RG");
    this.currentOps.push(x.toFixed(2) + " " + yBottom.toFixed(2) + " " + w.toFixed(2) + " " + h.toFixed(2) + " re S");
  };

  SimplePdfDocument.prototype.drawLine = function (x1, y1, x2, y2, rgb, lineWidth) {
    if (lineWidth === undefined) lineWidth = 0.6;
    this.currentOps.push(lineWidth.toFixed(2) + " w");
    this.currentOps.push(rgb + " RG");
    this.currentOps.push(x1.toFixed(2) + " " + y1.toFixed(2) + " m " + x2.toFixed(2) + " " + y2.toFixed(2) + " l S");
  };

  SimplePdfDocument.prototype.drawText = function (x, yBaseline, text, font, size, rgb) {
    var safe = escapePdfLiteral(sanitizePdfText(text));
    this.currentOps.push("BT");
    this.currentOps.push("/" + font + " " + size.toFixed(1) + " Tf");
    this.currentOps.push(rgb + " rg");
    this.currentOps.push(x.toFixed(2) + " " + yBaseline.toFixed(2) + " Td");
    this.currentOps.push("(" + safe + ") Tj");
    this.currentOps.push("ET");
  };

  SimplePdfDocument.prototype.drawRightText = function (xRight, yBaseline, text, font, size, rgb) {
    var clean = sanitizePdfText(text);
    var width = measureTextWidth(clean, font, size);
    this.drawText(xRight - width, yBaseline, clean, font, size, rgb);
  };

  SimplePdfDocument.prototype.drawWrappedLines = function (x, startY, lines, lineHeight, font, size, rgb) {
    var yPos = startY;
    for (var i = 0; i < lines.length; i++) {
      if (lines[i]) {
        this.drawText(x, yPos, lines[i], font, size, rgb);
      }
      yPos -= lineHeight;
    }
    return yPos;
  };

  SimplePdfDocument.prototype.buildBytes = function () {
    var totalPages = this.pages.length;
    for (var i = 0; i < totalPages; i++) {
      var ops = this.pages[i];
      ops.push("0.60 w");
      ops.push(COLOR_BORDER + " RG");
      ops.push(MARGIN_L.toFixed(2) + " 40.00 m " + MARGIN_R.toFixed(2) + " 40.00 l S");

      var leftText = escapePdfLiteral("SimpleiTech Reference Quotation  |  https://simpleitech.com  |  sales@simpleitech.com");
      ops.push("BT");
      ops.push("/F1 7.5 Tf");
      ops.push(COLOR_MUTED + " rg");
      ops.push(MARGIN_L.toFixed(2) + " 27.00 Td");
      ops.push("(" + leftText + ") Tj");
      ops.push("ET");

      var rightText = sanitizePdfText("ID: " + this.reqNumber + "  |  Page " + (i + 1) + " of " + totalPages);
      var rightW = measureTextWidth(rightText, "F1", 7.5);
      ops.push("BT");
      ops.push("/F1 7.5 Tf");
      ops.push(COLOR_MUTED + " rg");
      ops.push((MARGIN_R - rightW).toFixed(2) + " 27.00 Td");
      ops.push("(" + escapePdfLiteral(rightText) + ") Tj");
      ops.push("ET");
    }

    var objects = [];
    function addObject(content) {
      objects.push(content);
      return objects.length;
    }

    var f1 = addObject("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>");
    var f2 = addObject("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>");
    var f3 = addObject("<< /Type /Font /Subtype /Type1 /BaseFont /Courier /Encoding /WinAnsiEncoding >>");
    var f4 = addObject("<< /Type /Font /Subtype /Type1 /BaseFont /Courier-Bold /Encoding /WinAnsiEncoding >>");

    var contentIds = [];
    for (var p = 0; p < this.pages.length; p++) {
      var stream = this.pages[p].join("\n");
      var streamLen = this.encoder.encode(stream).length;
      var cId = addObject("<< /Length " + streamLen + " >>\nstream\n" + stream + "\nendstream");
      contentIds.push(cId);
    }

    var pagesObjId = objects.length + totalPages + 1;
    var pageObjIds = [];
    for (var c = 0; c < contentIds.length; c++) {
      var pId = addObject(
        "<< /Type /Page /Parent " + pagesObjId + " 0 R /Resources << /Font << /F1 " + f1 + " 0 R /F2 " + f2 + " 0 R /F3 " + f3 + " 0 R /F4 " + f4 + " 0 R >> >> /MediaBox [0 0 " + PAGE_W + " " + PAGE_H + "] /Contents " + contentIds[c] + " 0 R >>"
      );
      pageObjIds.push(pId);
    }

    addObject(
      "<< /Type /Pages /Kids [" + pageObjIds.map(function (id) { return id + " 0 R"; }).join(" ") + "] /Count " + pageObjIds.length + " >>"
    );

    var catalogObjId = addObject("<< /Type /Catalog /Pages " + pagesObjId + " 0 R >>");

    var infoParts = [
      "/Title (" + escapePdfLiteral("SimpleiTech Rough Quotation - " + this.reqNumber) + ")",
      "/Author (SimpleiTech)",
      "/Subject (Preliminary Rough Estimation Quotation)",
      "/Creator (SimpleiTech Quotation Engine)"
    ];
    if (this.creationDate) {
      infoParts.push("/CreationDate (" + escapePdfLiteral(this.creationDate) + ")");
    }
    var infoObjId = addObject("<< " + infoParts.join(" ") + " >>");

    var body = "%PDF-1.4\n";
    var offsets = [];
    for (var idx = 0; idx < objects.length; idx++) {
      offsets.push(this.encoder.encode(body).length);
      body += (idx + 1) + " 0 obj\n" + objects[idx] + "\nendobj\n";
    }

    var startXref = this.encoder.encode(body).length;
    body += "xref\n0 " + (objects.length + 1) + "\n0000000000 65535 f \n";
    for (var k = 0; k < offsets.length; k++) {
      body += String(offsets[k]).padStart(10, "0") + " 00000 n \n";
    }
    body += "trailer\n<< /Size " + (objects.length + 1) + " /Root " + catalogObjId + " 0 R /Info " + infoObjId + " 0 R >>\nstartxref\n" + startXref + "\n%%EOF";

    return this.encoder.encode(body);
  };

  function buildQuotationPdfBytes(rawRecord) {
    var rec = normalizeQuotationRecord(rawRecord);
    var issuedAtText = formatIstTimestamp(rec.created_at);
    var validUntilText = formatIstValidityDate(rec.created_at, 15);
    var creationDate = formatPdfCreationDate(rec.created_at);
    var snapshot = parseDiscountSnapshot(rec.discount_snapshot_json);

    var doc = new SimplePdfDocument(rec.request_number, creationDate);
    doc.startPage(false);

    // 1. Audit & Reference Metadata Bar
    var metaH = 44;
    var metaBottom = doc.y - metaH;
    doc.fillRect(MARGIN_L, metaBottom, CONTENT_W, metaH, COLOR_LIGHT_BG);
    doc.strokeRect(MARGIN_L, metaBottom, CONTENT_W, metaH, COLOR_BORDER, 0.75);

    var colStarts = [MARGIN_L + 10, MARGIN_L + 148, MARGIN_L + 305, MARGIN_L + 422];
    for (var i = 1; i < colStarts.length; i++) {
      doc.drawLine(colStarts[i] - 8, metaBottom + 6, colStarts[i] - 8, metaBottom + metaH - 6, COLOR_BORDER, 0.5);
    }

    doc.drawText(colStarts[0], metaBottom + 29, "REQUEST / QUOTATION ID", "F2", 7, COLOR_MUTED);
    doc.drawText(colStarts[0], metaBottom + 13, rec.request_number, "F4", 9, COLOR_BLUE);

    doc.drawText(colStarts[1], metaBottom + 29, "ISSUED DATE & TIME", "F2", 7, COLOR_MUTED);
    doc.drawText(colStarts[1], metaBottom + 13, issuedAtText, "F2", 8, COLOR_DARK);

    doc.drawText(colStarts[2], metaBottom + 29, "REFERENCE VALIDITY", "F2", 7, COLOR_MUTED);
    doc.drawText(colStarts[2], metaBottom + 13, validUntilText, "F1", 8, COLOR_SLATE);

    doc.drawText(colStarts[3], metaBottom + 29, "STATUS", "F2", 7, COLOR_MUTED);
    doc.drawText(colStarts[3], metaBottom + 13, rec.status, "F2", 8.5, COLOR_EMERALD);

    doc.y = metaBottom - 14;

    // 2. Two-Column Client & Consultation Summary Cards
    var cardGap = 13;
    var cardW = (CONTENT_W - cardGap) / 2;
    var rightCardX = MARGIN_L + cardW + cardGap;

    var clientEmailLines = wrapText(rec.email, cardW - 86, "F1", 8.5);
    var clientNameLines = wrapText(rec.client_name, cardW - 86, "F2", 8.5);
    var payLines = wrapText(rec.preferred_payment_method, cardW - 86, "F1", 8.5);
    var consultTimeLines = wrapText(rec.consultation_date_time, cardW - 94, "F2", 8.5);
    var calRefLines = wrapText(rec.cal_booking_reference, cardW - 94, "F3", 8);

    var leftRows = clientNameLines.length + clientEmailLines.length + 1 + payLines.length;
    var rightRows = consultTimeLines.length + 1 + calRefLines.length + 1;
    var maxCardRows = Math.max(leftRows, rightRows);
    var cardH = Math.max(96, 36 + maxCardRows * 12 + 10);
    var cardBottom = doc.y - cardH;

    doc.fillRect(MARGIN_L, cardBottom, cardW, cardH, COLOR_WHITE);
    doc.strokeRect(MARGIN_L, cardBottom, cardW, cardH, COLOR_BORDER, 0.75);
    doc.fillRect(MARGIN_L, cardBottom + cardH - 22, cardW, 22, COLOR_ALT_ROW);
    doc.drawText(MARGIN_L + 10, cardBottom + cardH - 14, "PREPARED FOR (CLIENT)", "F2", 8, COLOR_NAVY);

    var ly = cardBottom + cardH - 36;
    doc.drawText(MARGIN_L + 10, ly, "Client Name:", "F2", 8, COLOR_MUTED);
    ly = doc.drawWrappedLines(MARGIN_L + 78, ly, clientNameLines, 11.5, "F2", 8.5, COLOR_DARK);

    doc.drawText(MARGIN_L + 10, ly, "Email:", "F2", 8, COLOR_MUTED);
    ly = doc.drawWrappedLines(MARGIN_L + 78, ly, clientEmailLines, 11.5, "F1", 8.5, COLOR_SLATE);

    doc.drawText(MARGIN_L + 10, ly, "Mobile:", "F2", 8, COLOR_MUTED);
    doc.drawText(MARGIN_L + 78, ly, rec.phone_number, "F1", 8.5, COLOR_SLATE);
    ly -= 12;

    doc.drawText(MARGIN_L + 10, ly, "Pay Mode:", "F2", 8, COLOR_MUTED);
    doc.drawWrappedLines(MARGIN_L + 78, ly, payLines, 11.5, "F1", 8, COLOR_SLATE);

    doc.fillRect(rightCardX, cardBottom, cardW, cardH, COLOR_WHITE);
    doc.strokeRect(rightCardX, cardBottom, cardW, cardH, COLOR_BORDER, 0.75);
    doc.fillRect(rightCardX, cardBottom + cardH - 22, cardW, 22, COLOR_ALT_ROW);
    doc.drawText(rightCardX + 10, cardBottom + cardH - 14, "CONSULTATION & ENGAGEMENT", "F2", 8, COLOR_NAVY);

    var ry = cardBottom + cardH - 36;
    doc.drawText(rightCardX + 10, ry, "Consult Slot:", "F2", 8, COLOR_MUTED);
    ry = doc.drawWrappedLines(rightCardX + 82, ry, consultTimeLines, 11.5, "F2", 8.5, COLOR_DARK);

    doc.drawText(rightCardX + 10, ry, "Est. Work:", "F2", 8, COLOR_MUTED);
    doc.drawText(rightCardX + 82, ry, rec.estimated_work_days, "F2", 8.5, COLOR_DARK);
    ry -= 12;

    doc.drawText(rightCardX + 10, ry, "Cal.com Ref:", "F2", 8, COLOR_MUTED);
    ry = doc.drawWrappedLines(rightCardX + 82, ry, calRefLines, 11, "F3", 8, COLOR_SLATE);

    doc.drawText(rightCardX + 10, ry, "Currency:", "F2", 8, COLOR_MUTED);
    doc.drawText(rightCardX + 82, ry, "INR (Indian Rupees)", "F1", 8, COLOR_SLATE);

    doc.y = cardBottom - 16;

    // 3. Requested Services & Scope Table
    var estimateInfo = parseEstimateSummary(rec.illustrative_estimate);
    var serviceItems = rec.services
      .split(",")
      .map(function (s) { return s.trim(); })
      .filter(Boolean);
    if (!serviceItems.length) serviceItems.push("General IT Consultation");

    var snapServices = (snapshot && Array.isArray(snapshot.services)) ? snapshot.services : [];

    doc.ensureSpace(56);
    doc.drawText(MARGIN_L, doc.y, "REQUESTED SERVICES & PRELIMINARY SCOPE", "F2", 9.5, COLOR_NAVY);
    doc.y -= 8;

    function drawTableHeader() {
      var hdrH = 22;
      var hdrBottom = doc.y - hdrH;
      doc.fillRect(MARGIN_L, hdrBottom, CONTENT_W, hdrH, COLOR_NAVY);
      doc.drawText(MARGIN_L + 8, hdrBottom + 7, "#", "F2", 8, COLOR_WHITE);
      doc.drawText(MARGIN_L + 32, hdrBottom + 7, "Service / Scope Item", "F2", 8, COLOR_WHITE);
      doc.drawText(MARGIN_L + 312, hdrBottom + 7, "Est. Work", "F2", 8, COLOR_WHITE);
      doc.drawText(MARGIN_L + 402, hdrBottom + 7, "Estimation Basis", "F2", 8, COLOR_WHITE);
      doc.y = hdrBottom;
    }

    drawTableHeader();

    for (var idx = 0; idx < serviceItems.length; idx++) {
      var svc = serviceItems[idx];
      var matchedSnap = null;
      for (var sIdx = 0; sIdx < snapServices.length; sIdx++) {
        var candidate = snapServices[sIdx];
        if (candidate && candidate.service_name && candidate.service_name.toLowerCase() === svc.toLowerCase()) {
          matchedSnap = candidate;
          break;
        }
      }
      var svcDiscPct = Number((matchedSnap && matchedSnap.discount_percentage) || 0);
      var subNoteLines = [];
      if (matchedSnap && svcDiscPct > 0) {
        var realRange = formatRateRange(matchedSnap.real_rate_min, matchedSnap.real_rate_max);
        var discRange = formatRateRange(matchedSnap.discounted_rate_min, matchedSnap.discounted_rate_max);
        var winText = matchedSnap.discount_window_label
          || (matchedSnap.discount_start_at || matchedSnap.discount_end_at
            ? ("From " + (matchedSnap.discount_start_at ? formatIstTimestamp(matchedSnap.discount_start_at) : "Immediate") + " to " + (matchedSnap.discount_end_at ? formatIstTimestamp(matchedSnap.discount_end_at) : "No end date"))
            : "Open-Ended (No expiry set)");
        var ratePart = (realRange && discRange) ? (realRange + " -> " + discRange) : "";
        var noteText = "Offer: " + svcDiscPct + "% OFF" + (ratePart ? " (" + ratePart + ")" : "") + " | Window: " + winText;
        subNoteLines = wrapText(noteText, 270, "F1", 7.3);
      }

      var svcLines = wrapText(svc, 270, "F2", 8.5);
      var rowH = Math.max(22, svcLines.length * 11.5 + (subNoteLines.length ? subNoteLines.length * 9.5 + 3 : 0) + 10);
      if (doc.y - rowH < MIN_Y) {
        doc.startPage(true);
        doc.drawText(MARGIN_L, doc.y, "REQUESTED SERVICES & PRELIMINARY SCOPE (CONT.)", "F2", 9.5, COLOR_NAVY);
        doc.y -= 8;
        drawTableHeader();
      }

      var rowBottom = doc.y - rowH;
      var bg = idx % 2 === 0 ? COLOR_WHITE : COLOR_LIGHT_BG;
      doc.fillRect(MARGIN_L, rowBottom, CONTENT_W, rowH, bg);
      doc.strokeRect(MARGIN_L, rowBottom, CONTENT_W, rowH, COLOR_BORDER, 0.5);

      var topTextY = doc.y - 14;
      doc.drawText(MARGIN_L + 8, topTextY, String(idx + 1).padStart(2, "0"), "F3", 8.5, COLOR_MUTED);
      var afterTitleY = doc.drawWrappedLines(MARGIN_L + 32, topTextY, svcLines, 11.5, "F2", 8.5, COLOR_DARK);
      if (subNoteLines.length) {
        doc.drawWrappedLines(MARGIN_L + 32, afterTitleY + 1, subNoteLines, 9.5, "F1", 7.3, COLOR_EMERALD);
      }
      doc.drawText(MARGIN_L + 312, topTextY, rec.estimated_work_days, "F1", 8, COLOR_SLATE);

      var basisLabel = estimateInfo.isCustom ? "Custom Scope Review" : "Illustrative Rate";
      var basisColor = estimateInfo.isCustom ? COLOR_BLUE : COLOR_EMERALD;
      if (matchedSnap && matchedSnap.is_custom) {
        basisLabel = "Custom Scope Review";
        basisColor = COLOR_BLUE;
      } else if (svcDiscPct > 0) {
        basisLabel = "Discounted (" + svcDiscPct + "% OFF)";
        basisColor = COLOR_EMERALD;
      }
      doc.drawText(MARGIN_L + 402, topTextY, basisLabel, "F2", 8, basisColor);

      doc.y = rowBottom;
    }

    doc.y -= 14;

    // 4. Financial Estimation Summary Box
    var headlineLines = wrapText(estimateInfo.headline, CONTENT_W - 175, "F2", 10);
    var origLines = estimateInfo.originalRate
      ? wrapText(estimateInfo.originalRate + " (" + (estimateInfo.discountSummary || "Discount applied") + ")", CONTENT_W - 175, "F1", 8.5)
      : [];
    var discDetailsLines = rec.discount_details
      ? wrapText(rec.discount_details, CONTENT_W - 175, "F2", 8.3)
      : [];
    var discWindowLines = rec.discount_window
      ? wrapText(rec.discount_window, CONTENT_W - 175, "F1", 8.2)
      : [];

    var summaryH =
      66 +
      (headlineLines.length * 13) +
      (origLines.length ? origLines.length * 12 + 4 : 0) +
      (discDetailsLines.length ? discDetailsLines.length * 11.5 + 4 : 0) +
      (discWindowLines.length ? discWindowLines.length * 11.5 + 4 : 0);

    doc.ensureSpace(summaryH + 10);
    var sumBottom = doc.y - summaryH;
    doc.fillRect(MARGIN_L, sumBottom, CONTENT_W, summaryH, COLOR_BLUE_BG);
    doc.strokeRect(MARGIN_L, sumBottom, CONTENT_W, summaryH, COLOR_BLUE, 0.75);
    doc.fillRect(MARGIN_L, sumBottom, 4, summaryH, COLOR_BLUE);

    var sy = doc.y - 16;
    doc.drawText(MARGIN_L + 14, sy, "ROUGH FINANCIAL ESTIMATION SUMMARY (NON-BINDING)", "F2", 8.5, COLOR_NAVY);
    sy -= 18;

    doc.drawText(MARGIN_L + 14, sy, "Estimated Rough Value:", "F2", 8.5, COLOR_SLATE);
    sy = doc.drawWrappedLines(MARGIN_L + 158, sy, headlineLines, 13, "F2", 10, COLOR_NAVY);
    sy -= 2;

    if (origLines.length) {
      doc.drawText(MARGIN_L + 14, sy, "Standard / Pre-Discount:", "F2", 8, COLOR_MUTED);
      sy = doc.drawWrappedLines(MARGIN_L + 158, sy, origLines, 12, "F1", 8.5, COLOR_EMERALD);
      sy -= 2;
    }

    if (discDetailsLines.length) {
      doc.drawText(MARGIN_L + 14, sy, "Discount Applied:", "F2", 8, COLOR_MUTED);
      sy = doc.drawWrappedLines(MARGIN_L + 158, sy, discDetailsLines, 11.5, "F2", 8.3, COLOR_EMERALD);
      sy -= 2;
    }

    if (discWindowLines.length) {
      doc.drawText(MARGIN_L + 14, sy, "Discount Window (IST):", "F2", 8, COLOR_MUTED);
      sy = doc.drawWrappedLines(MARGIN_L + 158, sy, discWindowLines, 11.5, "F1", 8.2, COLOR_BLUE);
      sy -= 2;
    }

    doc.drawText(MARGIN_L + 14, sy, "Taxes & Statutory Levies:", "F2", 8, COLOR_MUTED);
    doc.drawText(MARGIN_L + 158, sy, "Excluded (applicable GST/taxes billed extra on final Tax Invoice)", "F1", 8, COLOR_SLATE);
    sy -= 14;

    doc.drawText(MARGIN_L + 14, sy, "Amount Due Today:", "F2", 8, COLOR_MUTED);
    doc.drawText(MARGIN_L + 158, sy, "INR 0.00 (Zero advance collected at consultation booking stage)", "F2", 8, COLOR_EMERALD);

    doc.y = sumBottom - 14;

    // 5. Client Notes / Scope Details
    var notesText = rec.notes || "No additional project notes provided at booking.";
    var notesLines = wrapText(notesText, CONTENT_W - 24, "F1", 8.5);
    var notesH = Math.max(44, 28 + notesLines.length * 11.5);
    doc.ensureSpace(notesH + 10);
    var notesBottom = doc.y - notesH;
    doc.fillRect(MARGIN_L, notesBottom, CONTENT_W, notesH, COLOR_WHITE);
    doc.strokeRect(MARGIN_L, notesBottom, CONTENT_W, notesH, COLOR_BORDER, 0.75);
    doc.drawText(MARGIN_L + 12, doc.y - 14, "CLIENT NOTES & ADDITIONAL REQUIREMENTS", "F2", 8, COLOR_NAVY);
    doc.drawWrappedLines(MARGIN_L + 12, doc.y - 28, notesLines, 11.5, "F1", 8.5, rec.notes ? COLOR_DARK : COLOR_MUTED);
    doc.y = notesBottom - 14;

    // 6. Commercial Terms, Accounting & Compliance Disclaimers
    var terms = [
      "1. Non-Binding Rough Estimation: This document is a preliminary, illustrative estimate for planning reference only. It is not a Tax Invoice, binding offer, or service contract.",
      "2. Written Quotation & Scope Confirmation: Final deliverables, architecture milestones, turnaround schedule, and confirmed commercial fees will be issued in a formal written quotation / SOW after your consultation.",
      "3. Accounting & Statutory Taxes: Figures are illustrative in INR and exclude GST or other applicable statutory levies, which will be itemized on the formal Tax Invoice where applicable.",
      "4. Payment Governance: No payment is collected during booking. Accepted payment modes (UPI / Net Banking / Bank Transfer) apply only upon written quotation approval."
    ];

    var wrappedTerms = terms.map(function (t) { return wrapText(t, CONTENT_W - 20, "F1", 7.8); });
    var termsHeight = 28 + wrappedTerms.reduce(function (acc, lines) { return acc + lines.length * 10.5 + 3; }, 0) + 26;
    doc.ensureSpace(termsHeight);

    var termsTop = doc.y;
    doc.drawLine(MARGIN_L, termsTop, MARGIN_R, termsTop, COLOR_BORDER, 0.75);
    var ty = termsTop - 14;
    doc.drawText(MARGIN_L, ty, "COMMERCIAL TERMS, ACCOUNTING & COMPLIANCE NOTES", "F2", 8, COLOR_NAVY);
    ty -= 13;

    for (var tIdx = 0; tIdx < wrappedTerms.length; tIdx++) {
      ty = doc.drawWrappedLines(MARGIN_L + 6, ty, wrappedTerms[tIdx], 10.5, "F1", 7.8, COLOR_SLATE);
      ty -= 2;
    }

    ty -= 4;
    doc.fillRect(MARGIN_L, ty - 16, CONTENT_W, 20, COLOR_ALT_ROW);
    doc.drawText(
      MARGIN_L + 8,
      ty - 9,
      "Offices: Ladyhill, Mangalore - 575006 (KA)  |  Sector 11, New Panvel - 410206 (MH)  |  Support: +91 829 650 9546 / +91 932 100 2986",
      "F1",
      7.3,
      COLOR_SLATE
    );

    return doc.buildBytes();
  }

  function buildQuotationPdfBlob(rawRecord) {
    var bytes = buildQuotationPdfBytes(rawRecord);
    return new Blob([bytes], { type: "application/pdf" });
  }

  function downloadQuotationPdf(rawRecord) {
    var rec = normalizeQuotationRecord(rawRecord);
    var filename = buildQuotationPdfFilename(rec.request_number);
    var blob = buildQuotationPdfBlob(rec);
    var url = URL.createObjectURL(blob);
    var link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 1500);
    return filename;
  }

  return {
    parseUtcTimestamp: parseUtcTimestamp,
    formatIstTimestamp: formatIstTimestamp,
    formatIstValidityDate: formatIstValidityDate,
    sanitizePdfText: sanitizePdfText,
    normalizeQuotationRecord: normalizeQuotationRecord,
    buildQuotationPdfFilename: buildQuotationPdfFilename,
    buildQuotationPdfBytes: buildQuotationPdfBytes,
    buildQuotationPdfBlob: buildQuotationPdfBlob,
    downloadQuotationPdf: downloadQuotationPdf
  };
});
