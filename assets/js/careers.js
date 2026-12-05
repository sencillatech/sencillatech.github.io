(function () {
  "use strict";

  var MAX_RESUME_BYTES = 10 * 1024 * 1024; // 10 MB
  var DEFAULT_CAREERS_ENDPOINT = "https://script.google.com/macros/s/AKfycby5IsYzv93StzDk8BUe79TNkr9foGClak0bvrooKQdz9BinyY-O0t8aEwOOAoraRbIm/exec";

  var ALLOWED_EXT_MIME = {
    pdf: "application/pdf",
    doc: "application/msword",
    docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  };

  var EXPLICIT_DISALLOWED_MIME_PREFIXES = [
    "image/",
    "audio/",
    "video/",
    "text/"
  ];

  var EXPLICIT_ALLOWED_MIMES = [
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/octet-stream",
    ""
  ];

  var selectedTiles = new Map(); // key -> { key, category, label }

  function getCareersEndpoint() {
    if (window.SIMPLEITECH_CAREERS_ENDPOINT) {
      return String(window.SIMPLEITECH_CAREERS_ENDPOINT).trim();
    }
    var meta = document.querySelector('meta[name="simpleitech-careers-endpoint"]');
    var metaVal = meta ? String(meta.getAttribute("content") || "").trim() : "";
    return metaVal || DEFAULT_CAREERS_ENDPOINT;
  }

  function getExtension(fileName) {
    var match = String(fileName || "").trim().toLowerCase().match(/\.([a-z0-9]+)$/);
    return match ? match[1] : "";
  }

  function checkMagicBytes(ext, uint8Header) {
    if (!uint8Header || uint8Header.length < 4) return false;
    var b0 = uint8Header[0];
    var b1 = uint8Header[1];
    var b2 = uint8Header[2];
    var b3 = uint8Header[3];

    if (ext === "pdf") {
      return b0 === 0x25 && b1 === 0x50 && b2 === 0x44 && b3 === 0x46;
    }
    if (ext === "docx") {
      return b0 === 0x50 && b1 === 0x4b && ((b2 === 0x03 && b3 === 0x04) || (b2 === 0x05 && b3 === 0x06));
    }
    if (ext === "doc") {
      var isOle2 = b0 === 0xd0 && b1 === 0xcf && b2 === 0x11 && b3 === 0xe0;
      var isLegacyWord = (b0 === 0xdb && b1 === 0xa5) || (b0 === 0xfe && b1 === 0x37);
      return isOle2 || isLegacyWord;
    }
    return false;
  }

  function formatBytes(bytes) {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(2) + " MB";
  }

  function readArrayBuffer(blobSlice) {
    if (typeof blobSlice.arrayBuffer === "function") {
      return blobSlice.arrayBuffer();
    }
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onload = function () { resolve(reader.result); };
      reader.onerror = function () { reject(new Error("Unable to read file header.")); };
      reader.readAsArrayBuffer(blobSlice);
    });
  }

  function readBase64Payload(file) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onload = function () {
        var result = String(reader.result || "");
        var commaIdx = result.indexOf(",");
        resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
      };
      reader.onerror = function () {
        reject(new Error("Could not read selected resume file."));
      };
      reader.readAsDataURL(file);
    });
  }

  async function validateResumeFile(file) {
    if (!file) {
      return { valid: false, error: "Please attach your resume (PDF or Word document only)." };
    }

    var ext = getExtension(file.name);
    if (!ext || !Object.prototype.hasOwnProperty.call(ALLOWED_EXT_MIME, ext)) {
      return {
        valid: false,
        error: "Unsupported file format. Only PDF (.pdf) and Word (.doc, .docx) documents are allowed."
      };
    }

    var rawMime = String(file.type || "").trim().toLowerCase();
    for (var i = 0; i < EXPLICIT_DISALLOWED_MIME_PREFIXES.length; i++) {
      if (rawMime.indexOf(EXPLICIT_DISALLOWED_MIME_PREFIXES[i]) === 0) {
        return {
          valid: false,
          error: "Invalid file type (" + rawMime + "). Only PDF or Word documents are accepted."
        };
      }
    }
    if (rawMime && EXPLICIT_ALLOWED_MIMES.indexOf(rawMime) === -1) {
      return {
        valid: false,
        error: "Unsupported MIME type (" + rawMime + "). Only PDF or Word documents are allowed."
      };
    }

    if (file.size <= 0) {
      return { valid: false, error: "The selected file is empty. Please choose a valid PDF or Word resume." };
    }
    if (file.size > MAX_RESUME_BYTES) {
      return { valid: false, error: "File size exceeds 10 MB. Please upload a smaller PDF or Word file." };
    }

    var headerBuffer = await readArrayBuffer(file.slice(0, 8));
    var headerBytes = new Uint8Array(headerBuffer);
    if (!checkMagicBytes(ext, headerBytes)) {
      return {
        valid: false,
        error: "Invalid file contents for ." + ext + ". Please upload a genuine PDF or Word (.doc / .docx) document."
      };
    }

    return {
      valid: true,
      ext: ext,
      mimeType: ALLOWED_EXT_MIME[ext],
      sizeLabel: formatBytes(file.size)
    };
  }

  function validatePhoneNumber(rawPhone) {
    var trimmed = String(rawPhone || "").trim();
    if (!trimmed) {
      return { valid: false, error: "Phone number is required." };
    }
    // Disallow unexpected letters or symbols; allow optional leading + and digits/spaces/hyphens/parentheses
    if (/[^0-9+\s().-]/.test(trimmed)) {
      return {
        valid: false,
        error: "Phone number may only contain digits, spaces, hyphens, parentheses, and an optional leading +."
      };
    }
    if (trimmed.indexOf("+") > 0 || (trimmed.match(/\+/g) || []).length > 1) {
      return {
        valid: false,
        error: "The + country code prefix may only appear at the beginning of the phone number."
      };
    }
    var digitsOnly = trimmed.replace(/\D/g, "");
    if (trimmed.charAt(0) === "+" && digitsOnly.charAt(0) === "0") {
      return {
        valid: false,
        error: "Country code after + cannot start with 0."
      };
    }
    if (digitsOnly.length < 10 || digitsOnly.length > 15) {
      return {
        valid: false,
        error: "Please enter a valid phone number with 10 to 15 digits (e.g. +91 98765 43210 or 9876543210)."
      };
    }
    if (/^(\d)\1+$/.test(digitsOnly)) {
      return {
        valid: false,
        error: "Please enter a genuine phone number."
      };
    }
    var normalized = trimmed.replace(/\s+/g, " ");
    return { valid: true, normalized: normalized, digits: digitsOnly };
  }

  function makeTileKey(category, label) {
    return category + "::" + label;
  }

  function getSelectedSummaryText() {
    if (selectedTiles.size === 0) {
      return "General Engineering / Internship Application";
    }
    var grouped = new Map();
    selectedTiles.forEach(function (item) {
      if (!grouped.has(item.category)) grouped.set(item.category, []);
      grouped.get(item.category).push(item.label);
    });
    var parts = [];
    grouped.forEach(function (labels, cat) {
      parts.push(cat + ": " + labels.join(", "));
    });
    return parts.join(" | ");
  }

  function escapeHtml(val) {
    return String(val || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderSelectedTilesUI() {
    var countEl = document.getElementById("selected-tech-count");
    var clearBtn = document.getElementById("clear-tech-selection");
    var pillsEl = document.getElementById("selected-skills-pills");
    var formCountEl = document.getElementById("form-selected-count");

    if (countEl) countEl.textContent = selectedTiles.size + " selected";
    if (formCountEl) formCountEl.textContent = selectedTiles.size + " selected";
    if (clearBtn) clearBtn.hidden = selectedTiles.size === 0;

    if (!pillsEl) return;
    if (selectedTiles.size === 0) {
      pillsEl.innerHTML = '<p class="selected-skills-empty">Click any internship or technology tiles above to include them with your resume.</p>';
      return;
    }

    var html = [];
    selectedTiles.forEach(function (item) {
      html.push(
        '<span class="selected-skill-chip">' +
          "<span>" + escapeHtml(item.label) + " <small>(" + escapeHtml(item.category) + ")</small></span>" +
          '<button type="button" class="remove-skill-chip-btn" data-tile-key="' + escapeHtml(item.key) + '" aria-label="Remove ' + escapeHtml(item.label) + '">×</button>' +
        "</span>"
      );
    });
    pillsEl.innerHTML = html.join("");

    pillsEl.querySelectorAll(".remove-skill-chip-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var key = btn.getAttribute("data-tile-key") || "";
        selectedTiles.delete(key);
        document.querySelectorAll(".tech-tile-btn").forEach(function (tile) {
          var tileKey = makeTileKey(tile.getAttribute("data-category") || "", tile.getAttribute("data-tech") || "");
          if (tileKey === key) {
            tile.classList.remove("is-selected");
            tile.setAttribute("aria-pressed", "false");
          }
        });
        renderSelectedTilesUI();
      });
    });
  }

  function toggleTileButton(btn) {
    var category = String(btn.getAttribute("data-category") || "").trim();
    var label = String(btn.getAttribute("data-tech") || "").trim();
    if (!label) return;
    var key = makeTileKey(category, label);
    if (selectedTiles.has(key)) {
      selectedTiles.delete(key);
      btn.classList.remove("is-selected");
      btn.setAttribute("aria-pressed", "false");
    } else {
      selectedTiles.set(key, { key: key, category: category, label: label });
      btn.classList.add("is-selected");
      btn.setAttribute("aria-pressed", "true");
    }
    renderSelectedTilesUI();
  }

  function clearAllSelectedTiles() {
    selectedTiles.clear();
    document.querySelectorAll(".tech-tile-btn").forEach(function (btn) {
      btn.classList.remove("is-selected");
      btn.setAttribute("aria-pressed", "false");
    });
    renderSelectedTilesUI();
  }

  function showPhoneValidationState(isValid, message) {
    var phoneInput = document.getElementById("candidatePhone");
    var phoneErr = document.getElementById("phoneError");
    if (phoneInput) {
      phoneInput.classList.toggle("input-error", !isValid && Boolean(message));
      phoneInput.classList.toggle("input-valid", Boolean(isValid));
    }
    if (phoneErr) {
      phoneErr.hidden = isValid || !message;
      phoneErr.textContent = !isValid && message ? message : "";
    }
  }

  function showFileValidationState(isValid, message, fileName, sizeLabel) {
    var box = document.getElementById("resume-upload-box");
    var errEl = document.getElementById("fileError");
    var pill = document.getElementById("selected-file-pill");
    if (box) {
      box.classList.toggle("has-error", !isValid && Boolean(message));
      box.classList.toggle("is-valid", Boolean(isValid));
    }
    if (errEl) {
      errEl.hidden = isValid || !message;
      errEl.textContent = !isValid && message ? message : "";
    }
    if (pill) {
      pill.hidden = !isValid;
      pill.textContent = isValid ? ("Verified " + fileName + " (" + sizeLabel + ")") : "";
    }
  }

  function showStatus(message, type) {
    var statusMsg = document.getElementById("statusMessage");
    if (!statusMsg) return;
    statusMsg.textContent = message;
    statusMsg.hidden = false;
    statusMsg.className = "career-status-box " + (type === "success" ? "status-success" : "status-error");
  }

  function clearStatus() {
    var statusMsg = document.getElementById("statusMessage");
    if (!statusMsg) return;
    statusMsg.hidden = true;
    statusMsg.className = "career-status-box";
    statusMsg.textContent = "";
  }

  function initCareersForm() {
    var form = document.getElementById("careerForm");
    var fileInput = document.getElementById("resumeFile");
    var phoneInput = document.getElementById("candidatePhone");
    var clearBtn = document.getElementById("clear-tech-selection");

    document.querySelectorAll(".tech-tile-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        toggleTileButton(btn);
      });
    });

    if (clearBtn) {
      clearBtn.addEventListener("click", clearAllSelectedTiles);
    }

    renderSelectedTilesUI();

    if (!form || !fileInput) return;

    if (phoneInput) {
      var handlePhoneCheck = function () {
        var val = (phoneInput.value || "").trim();
        if (!val) {
          showPhoneValidationState(false, "");
          return;
        }
        var pCheck = validatePhoneNumber(val);
        showPhoneValidationState(pCheck.valid, pCheck.error || "");
      };
      phoneInput.addEventListener("blur", handlePhoneCheck);
      phoneInput.addEventListener("input", function () {
        var val = (phoneInput.value || "").trim();
        if (!val) {
          showPhoneValidationState(false, "");
          return;
        }
        var pCheck = validatePhoneNumber(val);
        if (pCheck.valid) {
          showPhoneValidationState(true, "");
        } else if (phoneInput.classList.contains("input-error")) {
          showPhoneValidationState(false, pCheck.error || "");
        }
      });
    }

    fileInput.addEventListener("change", async function () {
      clearStatus();
      var file = fileInput.files && fileInput.files[0];
      if (!file) {
        showFileValidationState(false, "", "", "");
        return;
      }
      var check = await validateResumeFile(file);
      if (!check.valid) {
        fileInput.value = "";
        showFileValidationState(false, check.error, "", "");
      } else {
        showFileValidationState(true, "", file.name, check.sizeLabel);
      }
    });

    form.addEventListener("submit", async function (e) {
      e.preventDefault();
      clearStatus();

      var submitBtn = document.getElementById("submitBtn");
      var candidateName = (document.getElementById("candidateName").value || "").trim();
      var candidateEmail = (document.getElementById("candidateEmail").value || "").trim();
      var rawPhone = phoneInput ? (phoneInput.value || "").trim() : "";
      var portfolioEl = document.getElementById("candidatePortfolio");
      var candidatePortfolio = portfolioEl ? (portfolioEl.value || "").trim() : "";
      var websiteUrl = (document.getElementById("website_url").value || "").trim();
      var selectedSummary = getSelectedSummaryText();

      if (!candidateName || !candidateEmail) {
        showStatus("Please provide your full name and email address before submitting.", "error");
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(candidateEmail)) {
        showStatus("Please enter a valid email address before submitting.", "error");
        return;
      }

      var phoneCheck = validatePhoneNumber(rawPhone);
      if (!phoneCheck.valid) {
        showPhoneValidationState(false, phoneCheck.error);
        if (phoneInput && typeof phoneInput.focus === "function") phoneInput.focus();
        showStatus(phoneCheck.error, "error");
        return;
      }
      showPhoneValidationState(true, "");

      var file = fileInput.files && fileInput.files[0];
      var check = await validateResumeFile(file);
      if (!check.valid) {
        if (fileInput) fileInput.value = "";
        showFileValidationState(false, check.error, "", "");
        showStatus(check.error, "error");
        return;
      }

      var scriptUrl = getCareersEndpoint();
      if (!scriptUrl || scriptUrl.indexOf("https://script.google.com/") !== 0) {
        showStatus("Careers upload endpoint is not configured yet. Please complete the Google Apps Script Web App deployment.", "error");
        return;
      }

      var combinedContact = candidatePortfolio
        ? phoneCheck.normalized + " | " + candidatePortfolio
        : phoneCheck.normalized;

      submitBtn.disabled = true;
      submitBtn.textContent = "Uploading Resume…";

      try {
        var base64Data = await readBase64Payload(file);
        var payload = {
          name: candidateName,
          email: candidateEmail,
          contact: combinedContact,
          phone: phoneCheck.normalized,
          portfolio: candidatePortfolio,
          role: selectedSummary,
          selectedTechnologies: Array.from(selectedTiles.values()),
          fileName: file.name,
          mimeType: check.mimeType,
          fileData: base64Data,
          website_url: websiteUrl
        };

        var response = await fetch(scriptUrl, {
          method: "POST",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          redirect: "follow",
          body: JSON.stringify(payload)
        });

        var result = await response.json();
        if (result && result.status === "success") {
          showStatus(
            "Thank you! Your resume (" + (result.fileName || file.name) + ") was uploaded and recorded on " + (result.date || "today") + ".",
            "success"
          );
          form.reset();
          clearAllSelectedTiles();
          showPhoneValidationState(false, "");
          showFileValidationState(false, "", "", "");
        } else {
          showStatus("Submission error: " + ((result && result.message) || "Please try again."), "error");
        }
      } catch (err) {
        showStatus("Network error while uploading your resume. Please try again.", "error");
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = "Apply Now";
      }
    });
  }

  window.SimpleiTechCareers = {
    validateResumeFile: validateResumeFile,
    validatePhoneNumber: validatePhoneNumber,
    checkMagicBytes: checkMagicBytes,
    getExtension: getExtension,
    getSelectedSummaryText: getSelectedSummaryText,
    getSelectedTiles: function () { return Array.from(selectedTiles.values()); }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initCareersForm);
  } else {
    initCareersForm();
  }
})();
