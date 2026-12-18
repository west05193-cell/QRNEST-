(() => {
  const $ = (id) => document.getElementById(id);
  const type = $("qrType");
  const canvas = $("qrCanvas");
  const placeholder = $("placeholder");
  const status = $("status");
  const download = $("downloadBtn");
  const size = $("qrSize");
  let hasCode = false;

  $("year").textContent = new Date().getFullYear();

  function showFields() {
    ["url", "text", "phone", "wifi"].forEach((name) => {
      $(name + "Fields").hidden = type.value !== name;
    });
    status.textContent = "Enter your content to get started.";
    status.classList.remove("error");
  }
  type.addEventListener("change", showFields);

  function escapeWifi(value) {
    return value.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/:/g, "\\:");
  }

  function getContent() {
    switch (type.value) {
      case "url": {
        let value = $("urlInput").value.trim();
        if (!value) throw new Error("Please enter a website address.");
        if (!/^[a-z][a-z0-9+.-]*:/i.test(value)) value = "https://" + value;
        let parsed;
        try { parsed = new URL(value); } catch { throw new Error("Please enter a valid website address."); }
        if (!["http:", "https:"].includes(parsed.protocol)) throw new Error("Please use an http or https website address.");
        return parsed.href;
      }
      case "text": {
        const value = $("textInput").value.trim();
        if (!value) throw new Error("Please enter some text.");
        return value;
      }
      case "phone": {
        const value = $("phoneInput").value.trim();
        if (!value) throw new Error("Please enter a phone number.");
        if (!/^\+?[\d\s().-]{5,25}$/.test(value)) throw new Error("Please check the phone number format.");
        return "tel:" + value.replace(/[\s().-]/g, "");
      }
      case "wifi": {
        const ssid = $("ssidInput").value;
        const security = $("wifiSecurity").value;
        const password = $("wifiPassword").value;
        if (!ssid.trim()) throw new Error("Please enter your Wi-Fi network name.");
        if (security !== "nopass" && !password) throw new Error("Please enter your Wi-Fi password.");
        return "WIFI:T:" + security + ";S:" + escapeWifi(ssid) + ";P:" + (security === "nopass" ? "" : escapeWifi(password)) + ";H:" + ($("wifiHidden").checked ? "true" : "false") + ";;";
      }
    }
  }

  function setStatus(message, error = false) {
    status.textContent = message;
    status.classList.toggle("error", error);
  }

  async function generate() {
    if (!window.QRCode || typeof QRCode.toCanvas !== "function") {
      setStatus("QR library could not load. Check your internet connection and reload.", true);
      return;
    }
    let content;
    try { content = getContent(); } catch (error) {
      setStatus(error.message, true);
      return;
    }
    const dimension = Number(size.value);
    const options = {
      width: dimension,
      margin: 2,
      errorCorrectionLevel: "H",
      color: { dark: $("darkColor").value, light: $("lightColor").value }
    };
    const button = $("generateBtn");
    button.disabled = true;
    button.textContent = "Generating…";
    try {
      await QRCode.toCanvas(canvas, content, options);
      canvas.hidden = false;
      placeholder.hidden = true;
      hasCode = true;
      download.disabled = false;
      setStatus("Your QR code is ready to download.");
    } catch (error) {
      setStatus("Could not create this QR code. Try shorter content or different colors.", true);
      console.error(error);
    } finally {
      button.disabled = false;
      button.innerHTML = 'Generate QR code <span aria-hidden="true">→</span>';
    }
  }

  $("generateBtn").addEventListener("click", generate);
  download.addEventListener("click", () => {
    if (!hasCode) return;
    const link = document.createElement("a");
    link.download = "qrnest-code.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
  });

  size.addEventListener("input", () => {
    $("sizeValue").textContent = size.value + " × " + size.value;
  });
  [["darkColor","darkValue"],["lightColor","lightValue"]].forEach(([input, output]) => {
    $(input).addEventListener("input", () => {
      $(output).textContent = $(input).value.toUpperCase();
    });
  });

  // Refresh the code when visual settings change after a successful generation.
  ["darkColor", "lightColor"].forEach((id) => {
    $(id).addEventListener("change", () => { if (hasCode) generate(); });
  });
  size.addEventListener("change", () => { if (hasCode) generate(); });
  showFields();
})();