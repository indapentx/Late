const STORAGE_KEY = "late.locale";
const PRESET_VALUES = [30, 45, 60];

const translations = {
  en: {
    brandKicker: "Airport Team Tool",
    title: "Break Return Time",
    languageLabel: "Language",
    startLabel: "Break start time",
    startHelp: "Enter the exact time you left for break.",
    durationTitle: "Break Duration",
    customHoursLabel: "Hours",
    customMinutesLabel: "Minutes",
    resultTitle: "Return Time",
    nextDayNote: "Next day",
    messageLabel: "WhatsApp message",
    messagePlaceholder: "On break, back at --:--.",
    copyMessage: "Copy message",
    copySuccess: "Message copied.",
    copyError: "Copy failed. Please copy manually.",
    durationError: "Duration must be greater than 0.",
    minuteShort: "m",
    minuteWord: "minutes",
    messageTemplate: (time) => `On break, back at ${time}.`
  },
  tr: {
    brandKicker: "Havalimani Ekip Araci",
    title: "Mola Donus Saati",
    languageLabel: "Dil",
    startLabel: "Mola baslangic saati",
    startHelp: "Molaya ciktiginiz saati girin.",
    durationTitle: "Mola Suresi",
    customHoursLabel: "Saat",
    customMinutesLabel: "Dakika",
    resultTitle: "Donus Saati",
    nextDayNote: "Ertesi gun",
    messageLabel: "WhatsApp mesaji",
    messagePlaceholder: "Moladayim, --:--'de donecegim.",
    copyMessage: "Mesaji kopyala",
    copySuccess: "Mesaj kopyalandi.",
    copyError: "Kopyalama basarisiz. Lutfen elle kopyalayin.",
    durationError: "Sure 0'dan buyuk olmali.",
    minuteShort: "dk",
    minuteWord: "dakika",
    messageTemplate: (time) => `Moladayim, ${time}'de donecegim.`
  }
};

const state = {
  locale: getInitialLocale(),
  startTime: "",
  durationMode: "preset",
  presetMinutes: 45,
  customHours: 0,
  customMinutes: 0
};

let copyStatusType = "";
let elements;

function getInitialLocale() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === "en" || stored === "tr") {
      return stored;
    }
  } catch (_error) {
    // Ignore storage access errors and use browser fallback.
  }

  const browserLocale = (navigator.language || "en").toLowerCase();
  return browserLocale.startsWith("tr") ? "tr" : "en";
}

function persistLocale(locale) {
  try {
    localStorage.setItem(STORAGE_KEY, locale);
  } catch (_error) {
    // Ignore storage access errors and keep runtime locale.
  }
}

function parseTimeToMinutes(timeHHMM) {
  if (typeof timeHHMM !== "string") {
    return null;
  }

  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(timeHHMM.trim());
  if (!match) {
    return null;
  }

  const hours = Number.parseInt(match[1], 10);
  const minutes = Number.parseInt(match[2], 10);
  return hours * 60 + minutes;
}

function clampInteger(value, min, max) {
  const parsed = Number.parseInt(String(value), 10);
  if (Number.isNaN(parsed)) {
    return min;
  }

  if (parsed < min) {
    return min;
  }

  if (parsed > max) {
    return max;
  }

  return parsed;
}

function durationFromState(currentState) {
  if (currentState.durationMode === "custom") {
    const hours = clampInteger(currentState.customHours, 0, 12);
    const minutes = clampInteger(currentState.customMinutes, 0, 59);
    return hours * 60 + minutes;
  }

  return clampInteger(currentState.presetMinutes, 0, 24 * 60);
}

function formatMinutesToHHMM(totalMinutes) {
  const normalized = ((Math.floor(totalMinutes) % 1440) + 1440) % 1440;
  const hours = Math.floor(normalized / 60);
  const minutes = normalized % 60;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

function computeReturnTime(startMinutes, durationMinutes) {
  const safeStart = ((Math.floor(startMinutes) % 1440) + 1440) % 1440;
  const safeDuration = Math.max(0, Math.floor(durationMinutes));
  const sum = safeStart + safeDuration;

  return {
    returnHHMM: formatMinutesToHHMM(sum),
    isNextDay: sum >= 1440
  };
}

function buildMessage(locale, returnHHMM) {
  const dictionary = translations[locale] || translations.en;
  return dictionary.messageTemplate(returnHHMM);
}

function setLocale(locale) {
  if (!(locale in translations)) {
    return;
  }

  state.locale = locale;
  persistLocale(locale);
  render();
}

function clearCopyStatus() {
  copyStatusType = "";
}

function setCopyStatus(type) {
  copyStatusType = type;
  render();
}

function cacheElements() {
  return {
    brandKicker: document.getElementById("brand-kicker"),
    title: document.getElementById("title"),
    localeEn: document.getElementById("locale-en"),
    localeTr: document.getElementById("locale-tr"),
    startLabel: document.getElementById("start-label"),
    startHelp: document.getElementById("start-help"),
    startTime: document.getElementById("start-time"),
    durationTitle: document.getElementById("duration-title"),
    preset30: document.getElementById("preset-30"),
    preset45: document.getElementById("preset-45"),
    preset60: document.getElementById("preset-60"),
    customDuration: document.getElementById("custom-duration"),
    customHoursLabel: document.getElementById("custom-hours-label"),
    customMinutesLabel: document.getElementById("custom-minutes-label"),
    customHours: document.getElementById("custom-hours"),
    customMinutes: document.getElementById("custom-minutes"),
    durationError: document.getElementById("duration-error"),
    resultPanel: document.getElementById("result-panel"),
    resultTitle: document.getElementById("result-title"),
    returnTime: document.getElementById("return-time"),
    returnDayNote: document.getElementById("return-day-note"),
    messageLabel: document.getElementById("message-label"),
    messagePreview: document.getElementById("message-preview"),
    copyMessage: document.getElementById("copy-message"),
    copyStatus: document.getElementById("copy-status")
  };
}

function bindEvents() {
  elements.localeEn.addEventListener("click", () => {
    setLocale("en");
  });

  elements.localeTr.addEventListener("click", () => {
    setLocale("tr");
  });

  elements.startTime.addEventListener("input", (event) => {
    state.startTime = event.target.value;
    clearCopyStatus();
    render();
  });

  PRESET_VALUES.forEach((minutes) => {
    const button = document.getElementById(`preset-${minutes}`);
    button.addEventListener("click", () => {
      state.durationMode = "preset";
      state.presetMinutes = minutes;
      clearCopyStatus();
      render();
    });
  });

  elements.customHours.addEventListener("input", (event) => {
    state.durationMode = "custom";
    state.customHours = clampInteger(event.target.value, 0, 12);
    clearCopyStatus();
    render();
  });

  elements.customMinutes.addEventListener("input", (event) => {
    state.durationMode = "custom";
    state.customMinutes = clampInteger(event.target.value, 0, 59);
    clearCopyStatus();
    render();
  });

  elements.copyMessage.addEventListener("click", async () => {
    const message = elements.messagePreview.textContent.trim();
    if (!message || elements.copyMessage.disabled) {
      return;
    }

    const copied = await copyText(message);
    setCopyStatus(copied ? "success" : "error");
  });
}

async function copyText(text) {
  if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (_error) {
      // Fallback for browsers or contexts where clipboard API fails.
    }
  }

  return fallbackCopyText(text);
}

function fallbackCopyText(text) {
  try {
    const helper = document.createElement("textarea");
    helper.value = text;
    helper.setAttribute("readonly", "");
    helper.style.position = "fixed";
    helper.style.opacity = "0";
    helper.style.pointerEvents = "none";
    document.body.appendChild(helper);
    helper.focus();
    helper.select();
    const copied = document.execCommand("copy");
    document.body.removeChild(helper);
    return copied;
  } catch (_error) {
    return false;
  }
}

function render() {
  const dictionary = translations[state.locale];

  document.documentElement.lang = state.locale;
  elements.localeEn.setAttribute("aria-pressed", String(state.locale === "en"));
  elements.localeTr.setAttribute("aria-pressed", String(state.locale === "tr"));
  elements.localeEn.classList.toggle("is-active", state.locale === "en");
  elements.localeTr.classList.toggle("is-active", state.locale === "tr");
  elements.localeEn.parentElement.setAttribute("aria-label", dictionary.languageLabel);

  elements.brandKicker.textContent = dictionary.brandKicker;
  elements.title.textContent = dictionary.title;
  elements.startLabel.textContent = dictionary.startLabel;
  elements.startHelp.textContent = dictionary.startHelp;
  elements.durationTitle.textContent = dictionary.durationTitle;
  elements.customHoursLabel.textContent = dictionary.customHoursLabel;
  elements.customMinutesLabel.textContent = dictionary.customMinutesLabel;
  elements.resultTitle.textContent = dictionary.resultTitle;
  elements.messageLabel.textContent = dictionary.messageLabel;
  elements.copyMessage.textContent = dictionary.copyMessage;

  PRESET_VALUES.forEach((minutes) => {
    const button = document.getElementById(`preset-${minutes}`);
    button.textContent = `${minutes}${dictionary.minuteShort}`;
    button.setAttribute("aria-label", `${minutes} ${dictionary.minuteWord}`);
    const isActive = state.durationMode === "preset" && state.presetMinutes === minutes;
    button.classList.toggle("is-active", isActive);
  });

  const customIsActive = state.durationMode === "custom";
  elements.customDuration.classList.toggle("is-active", customIsActive);

  elements.customHours.value = String(clampInteger(state.customHours, 0, 12));
  elements.customMinutes.value = String(clampInteger(state.customMinutes, 0, 59));

  const startMinutes = parseTimeToMinutes(state.startTime);
  const durationMinutes = durationFromState(state);
  const hasStartTime = startMinutes !== null;
  const hasValidDuration = durationMinutes > 0;
  const canCalculate = hasStartTime && hasValidDuration;

  if (state.durationMode === "custom" && !hasValidDuration) {
    elements.durationError.textContent = dictionary.durationError;
  } else {
    elements.durationError.textContent = "";
  }

  let returnHHMM = "--:--";
  let isNextDay = false;

  if (canCalculate) {
    const result = computeReturnTime(startMinutes, durationMinutes);
    returnHHMM = result.returnHHMM;
    isNextDay = result.isNextDay;
  }

  elements.returnTime.textContent = returnHHMM;
  elements.returnDayNote.textContent = canCalculate && isNextDay ? dictionary.nextDayNote : "";
  elements.messagePreview.textContent = canCalculate
    ? buildMessage(state.locale, returnHHMM)
    : dictionary.messagePlaceholder;

  elements.copyMessage.disabled = !canCalculate;
  elements.resultPanel.classList.toggle("is-disabled", !canCalculate);

  if (!canCalculate) {
    copyStatusType = "";
  }

  if (copyStatusType === "success") {
    elements.copyStatus.textContent = dictionary.copySuccess;
  } else if (copyStatusType === "error") {
    elements.copyStatus.textContent = dictionary.copyError;
  } else {
    elements.copyStatus.textContent = "";
  }
}

function init() {
  elements = cacheElements();
  bindEvents();
  render();
}

if (typeof document !== "undefined") {
  document.addEventListener("DOMContentLoaded", init);
}

if (typeof window !== "undefined") {
  window.BreakReturnCalculator = {
    parseTimeToMinutes,
    durationFromState,
    computeReturnTime,
    buildMessage
  };
}
