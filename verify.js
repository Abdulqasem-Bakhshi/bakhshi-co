(() => {
  const sheetURL =
    "https://docs.google.com/spreadsheets/d/e/2PACX-1vSLnLVNlbjIUMVzsovKF3f86V04zyNLyylFy5cfF7CWFEM5QcqVz-7Wo9UF59ehcV-NQQ_YnL7uMw4m/pub?gid=0&single=true&output=csv";
  const form = document.getElementById("verifyForm");
  const input = document.getElementById("cidInput");
  const result = document.getElementById("result");
  const button = document.getElementById("verifyButton");

  // Parse quoted CSV cells, including commas and escaped quote characters.
  function parseCSV(source) {
    const rows = [];
    let row = [],
      cell = "",
      quoted = false;
    for (let i = 0; i < source.length; i++) {
      const ch = source[i];
      if (ch === '"' && quoted && source[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') quoted = !quoted;
      else if (ch === "," && !quoted) {
        row.push(cell.trim());
        cell = "";
      } else if ((ch === "\n" || ch === "\r") && !quoted) {
        if (ch === "\r" && source[i + 1] === "\n") i++;
        row.push(cell.trim());
        if (row.some((value) => value !== "")) rows.push(row);
        row = [];
        cell = "";
      } else cell += ch;
    }
    row.push(cell.trim());
    if (row.some((value) => value !== "")) rows.push(row);
    return rows;
  }
  const clean = (value) =>
    String(value ?? "").replace(
      /[&<>"']/g,
      (ch) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[ch],
    );
  function showError(message) {
    result.innerHTML = `<p class="status-bad">${message}</p>`;
  }
  async function verify(cid) {
    if (!cid) {
      showError("Enter a certificate ID to continue.");
      return;
    }
    button.disabled = true;
    button.textContent = "Checking…";
    result.textContent = "Checking the published register…";
    const qrOld = document.getElementById("qrCode");
    if (qrOld) qrOld.remove();
    try {
      const response = await fetch(sheetURL, { cache: "no-store" });
      if (!response.ok) throw new Error("Register request failed");
      const rows = parseCSV(await response.text());
      if (!rows.length) throw new Error("The register is empty");
      const headers = rows[0].map((value) =>
        value.replace(/^\uFEFF/, "").trim(),
      );
      const index = (name) => headers.indexOf(name);
      const cidIndex = index("CID");
      if (cidIndex < 0)
        throw new Error("The register format is not recognised");
      const match = rows
        .slice(1)
        .find((row) => (row[cidIndex] || "").trim().toUpperCase() === cid);
      if (!match) {
        showError("Certificate ID not found. Check the ID and try again.");
        return;
      }
      const get = (name) => match[index(name)] || "—";
      const roleCode = get("Role");
      const role = { FDR: "Founder", MBR: "Member" }[roleCode] || roleCode;
      const sha1 = get("SHA-1");
      result.innerHTML = `<div class="result-card">
        <p><strong>Certificate ID:</strong> ${clean(cid)}</p>
        <p><strong>Holder:</strong> ${clean(get("Issued To"))}</p>
        <p><strong>Role:</strong> ${clean(role)}</p>
        <p><strong>Year issued:</strong> ${clean(get("Year"))}</p>
        <p><strong>SHA-1:</strong> <button type="button" class="hash-value" id="copyHash" style="background:none;border:0;padding:0;text-align:left">${clean(sha1)}</button></p>
        <p><strong>Register status:</strong> <span class="status-good">${clean(get("Status"))}</span></p>
        <p class="status-good">Certificate record found in the published register.</p>
      </div>`;
      document
        .getElementById("copyHash")
        .addEventListener("click", async () => {
          try {
            await navigator.clipboard.writeText(sha1);
            document.getElementById("copyHash").textContent =
              "Copied to clipboard";
          } catch {
            document.getElementById("copyHash").textContent = sha1;
          }
        });
      if (window.QRious) {
        const canvas = document.createElement("canvas");
        canvas.id = "qrCode";
        canvas.className = "qr-code";
        result.appendChild(canvas);
        new QRious({
          element: canvas,
          value: `${location.origin}${location.pathname}?cid=${encodeURIComponent(cid)}`,
          size: 160,
        });
      }
    } catch (error) {
      showError(
        "The verification register could not be reached. Please check your connection and try again.",
      );
    } finally {
      button.disabled = false;
      button.innerHTML = 'Verify ID <span aria-hidden="true">→</span>';
    }
  }
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    verify(input.value.trim().toUpperCase());
  });
  const params = new URLSearchParams(location.search);
  const preset = params.get("cid");
  if (preset) {
    input.value = preset.toUpperCase();
    verify(input.value);
  }
})();
