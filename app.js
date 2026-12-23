(() => {
  const hourInput = document.getElementById("slotHour");
  const minuteInput = document.getElementById("slotMinute");
  const dateInput = document.getElementById("slotDate");
  const vibeSelect = document.getElementById("slotVibe");
  const nameInput = document.getElementById("visitorName");
  const phoneInput = document.getElementById("waPhone");
  const noteInput = document.getElementById("slotNote");

  const ampmButtons = Array.from(document.querySelectorAll(".ampm-btn"));
  const stepButtons = Array.from(document.querySelectorAll(".step-btn"));
  const windowCards = Array.from(document.querySelectorAll(".window-card"));

  const heroPreviewText = document.getElementById("heroPreviewText");
  const messagePreview = document.getElementById("messagePreview");
  const whatsappBtn = document.getElementById("whatsappBtn");
  const copyBtn = document.getElementById("copyBtn");
  const slipCode = document.getElementById("slipCode");
  const slipTimeDisplay = document.getElementById("slipTimeDisplay");
  const slipVibeDisplay = document.getElementById("slipVibeDisplay");
  const slipDateDisplay = document.getElementById("slipDateDisplay");
  const themeToggle = document.getElementById("themeToggle");

  let currentAmPm = "pm";

  // Default preferred date to today (local YYYY-MM-DD)
  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, "0");
  const dd = String(today.getDate()).padStart(2, "0");
  const todayIso = `${yyyy}-${mm}-${dd}`;
  dateInput.value = todayIso;
  dateInput.min = todayIso;

  function clampHour(val) {
    const n = parseInt(val, 10);
    if (Number.isNaN(n)) return 6;
    if (n < 1) return 12;
    if (n > 12) return 1;
    return n;
  }

  function clampMinute(val) {
    const n = parseInt(val, 10);
    if (Number.isNaN(n)) return 0;
    if (n < 0) return 45;
    if (n > 59) return 0;
    return n;
  }

  function pad2(n) {
    return String(n).padStart(2, "0");
  }

  function formatReadableDate(iso) {
    if (!iso) return "Flexible";
    if (iso === todayIso) return "Today";
    const parsed = new Date(`${iso}T00:00:00`);
    if (Number.isNaN(parsed.getTime())) return iso;
    return parsed.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  function sanitizePhone(raw) {
    return raw.replace(/\D/g, "");
  }

  function setAmPm(value) {
    currentAmPm = value === "am" ? "am" : "pm";
    ampmButtons.forEach((btn) => {
      const active = btn.dataset.ampm === currentAmPm;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
  }

  function updateBookingUI() {
    const hour = clampHour(hourInput.value);
    const minute = clampMinute(minuteInput.value);
    const minuteStr = pad2(minute);
    const timeShort = `${hour}:${minuteStr} ${currentAmPm}`;
    const timeUpper = `${hour}:${minuteStr} ${currentAmPm.toUpperCase()}`;

    const vibe = vibeSelect.value;
    const visitor = nameInput.value.trim();
    const note = noteInput.value.trim();
    const dateLabel = formatReadableDate(dateInput.value);
    const phoneDigits = sanitizePhone(phoneInput.value);

    // Core requested WhatsApp message format
    const lines = [`hey please book "maar ankit gaar" for ${timeShort}`];

    if (dateInput.value && dateInput.value !== todayIso) {
      lines.push(`Date: ${dateLabel}`);
    }
    if (vibe) {
      lines.push(`Purpose: ${vibe}`);
    }
    if (visitor) {
      lines.push(`Booked by: ${visitor}`);
    }
    if (note) {
      lines.push(`Note: ${note}`);
    }

    const fullMessage = lines.join("\n");
    const encoded = encodeURIComponent(fullMessage);
    const waBase = phoneDigits ? `https://wa.me/${phoneDigits}` : "https://wa.me/";
    const waHref = `${waBase}?text=${encoded}`;

    messagePreview.textContent = fullMessage;
    heroPreviewText.textContent = `hey please book "maar ankit gaar" for ${timeShort}`;
    whatsappBtn.href = waHref;

    slipTimeDisplay.textContent = timeUpper;
    slipVibeDisplay.textContent = vibe;
    slipDateDisplay.textContent = dateLabel;
    slipCode.textContent = `#MAG-${pad2(hour)}${minuteStr}${currentAmPm.toUpperCase()}`;
  }

  // Stepper controls
  stepButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.step;
      const delta = parseInt(btn.dataset.dir, 10);
      if (target === "hour") {
        let next = (parseInt(hourInput.value, 10) || 6) + delta;
        if (next > 12) next = 1;
        if (next < 1) next = 12;
        hourInput.value = String(next);
      } else if (target === "minute") {
        let next = (parseInt(minuteInput.value, 10) || 0) + delta;
        if (next >= 60) next -= 60;
        if (next < 0) next += 60;
        minuteInput.value = pad2(next);
      }
      clearSelectedWindow();
      updateBookingUI();
    });
  });

  // AM / PM switch
  ampmButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      setAmPm(btn.dataset.ampm);
      clearSelectedWindow();
      updateBookingUI();
    });
  });

  function clearSelectedWindow() {
    windowCards.forEach((card) => card.classList.remove("is-selected"));
  }

  // Curated shift cards auto-fill the booking desk
  windowCards.forEach((card) => {
    card.addEventListener("click", () => {
      const [h, m] = card.dataset.time.split(":");
      hourInput.value = String(parseInt(h, 10));
      minuteInput.value = m;
      setAmPm(card.dataset.ampm);
      if (card.dataset.vibe) {
        vibeSelect.value = card.dataset.vibe;
      }
      clearSelectedWindow();
      card.classList.add("is-selected");
      updateBookingUI();
      document.getElementById("book").scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });

  // Live updates on input
  [hourInput, minuteInput].forEach((input) => {
    input.addEventListener("blur", () => {
      hourInput.value = String(clampHour(hourInput.value));
      minuteInput.value = pad2(clampMinute(minuteInput.value));
      updateBookingUI();
    });
    input.addEventListener("input", () => {
      clearSelectedWindow();
      updateBookingUI();
    });
  });

  [dateInput, vibeSelect, nameInput, phoneInput, noteInput].forEach((el) => {
    el.addEventListener("input", updateBookingUI);
    el.addEventListener("change", updateBookingUI);
  });

  // Copy button feedback
  copyBtn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(messagePreview.textContent);
      copyBtn.textContent = "Copied!";
      setTimeout(() => {
        copyBtn.textContent = "Copy text";
      }, 1800);
    } catch {
      copyBtn.textContent = "Select & Ctrl+C";
      setTimeout(() => {
        copyBtn.textContent = "Copy text";
      }, 2000);
    }
  });

  // Monochrome Polarity Invert Toggle
  themeToggle.addEventListener("click", () => {
    const html = document.documentElement;
    const isLight = html.getAttribute("data-theme") === "light";
    html.setAttribute("data-theme", isLight ? "dark" : "light");
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute("content", isLight ? "#090909" : "#f4f4f0");
    }
  });

  // Initialize state
  minuteInput.value = pad2(minuteInput.value);
  updateBookingUI();
})();
