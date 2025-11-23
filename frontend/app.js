// frontend/app.js
const API_BASE = "http://localhost:4000";

// Store report context for chat
let currentReportContext = null;

document.addEventListener("DOMContentLoaded", () => {
  // 1. Select the Button, not just the form
  const analyzeBtn = document.getElementById("analyze-btn");
  
  const fileInput = document.getElementById("report-file");
  const ageInput = document.getElementById("age");
  const diseaseInput = document.getElementById("disease");
  const reportDateInput = document.getElementById("report-date");

  const summaryP = document.getElementById("summary");
  const adviceP = document.getElementById("advice");
  const trendSummaryP = document.getElementById("trend-summary");
  const reportDateLabel = document.getElementById("report-date-label");
  const hba1cValueLabel = document.getElementById("hba1c-value");
  const hba1cEmptyState = document.getElementById("hba1c-empty");
  const hba1cChartCanvas = document.getElementById("hba1c-chart");
  const resultsSection = document.getElementById("results");

  let hba1cChart;

  // Check if button exists
  if (!analyzeBtn) {
    console.error("Button not found! Did you add id='analyze-btn' to the HTML?");
    return;
  }

  // 2. Change Event Listener to 'click' on the button
  analyzeBtn.addEventListener("click", async () => {
    console.log("Button clicked - preventing default handled by type='button'");

    // Basic Validation
    if (!fileInput.files[0]) {
      alert("Please upload a PDF file.");
      return;
    }
    if (!reportDateInput.value) {
      alert("Please select the date from the report.");
      return;
    }

    // Show 'Loading...' state (Optional but helpful)
    analyzeBtn.textContent = "Analyzing...";
    analyzeBtn.disabled = true;

    const formData = new FormData();
    formData.append("report", fileInput.files[0]);
    formData.append("age", ageInput.value);
    formData.append("disease", diseaseInput.value);
    formData.append("reportDate", reportDateInput.value);

    try {
      const res = await fetch(`${API_BASE}/api/upload-report`, {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || "Error from server");
      }

      const data = await res.json();
      console.log("Data received:", data); // Debugging line

      summaryP.textContent = data.summary || "No summary returned.";
      adviceP.textContent = data.advice || "No advice returned.";
      trendSummaryP.textContent = data.trendSummary || "No trend yet.";
      reportDateLabel.textContent = data.reportDate || reportDateInput.value || "-";

      if (typeof data.hba1cValue === "number") {
        hba1cValueLabel.textContent = `${data.hba1cValue.toFixed(1)}%`;
      } else {
        hba1cValueLabel.textContent = "Not detected";
      }

      const history = Array.isArray(data.hba1cHistory) ? data.hba1cHistory : [];
      if (history.length) {
        hba1cEmptyState.style.display = "none";
        renderHbA1cChart(history);
      } else {
        hba1cEmptyState.style.display = "flex";
        if (hba1cChart) {
          hba1cChart.destroy();
          hba1cChart = null;
        }
      }

      resultsSection.style.display = "block";

      // Store context for chat
      currentReportContext = {
        reportText: data.reportText,
        disease: diseaseInput.value,
        age: ageInput.value,
        hba1cValue: data.hba1cValue,
        hba1cHistory: data.hba1cHistory,
        previousSummaries: data.previousSummaries,
      };

      // Initialize chat
      initializeChatFeature();

    } catch (err) {
      console.error(err);
      alert("Error: " + err.message);
    } finally {
      // Reset button text
      analyzeBtn.textContent = "Upload & Analyze Report";
      analyzeBtn.disabled = false;
    }
  });

  function renderHbA1cChart(history = []) {
    if (!hba1cChartCanvas) return;

    const sorted = [...history].sort(
      (a, b) => new Date(a.reading_date) - new Date(b.reading_date)
    );

    const labels = sorted.map((item) =>
      new Date(item.reading_date).toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
      })
    );
    const values = sorted.map((item) => item.value);
    const minVal = Math.min(...values);
    const maxVal = Math.max(...values);
    const suggestedMin = Number.isFinite(minVal) ? Math.max(4, minVal - 0.5) : 4;
    const suggestedMax = Number.isFinite(maxVal) ? maxVal + 0.5 : 10;

    if (hba1cChart) {
      hba1cChart.destroy();
    }

    hba1cChart = new Chart(hba1cChartCanvas, {
      type: "line",
      data: {
        labels,
        datasets: [
          {
            label: "HbA1c (%)",
            data: values,
            tension: 0.3,
            fill: false,
            borderColor: "#2563eb",
            backgroundColor: "#2563eb",
            pointRadius: 4,
            pointHoverRadius: 6,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          y: {
            ticks: { callback: (val) => `${val}%` },
            suggestedMin,
            suggestedMax,
          },
        },
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (ctx) => `HbA1c: ${ctx.parsed.y}%`,
            },
          },
        },
      },
    });
  }

  // ===== CHAT FUNCTIONS =====

  function addChatMessage(text, sender = "assistant") {
    const messagesDiv = document.getElementById("chat-messages");
    const messageEl = document.createElement("div");
    messageEl.className = sender === "user" ? "text-right" : "text-left";

    const bubble = document.createElement("div");
    bubble.className = sender === "user"
      ? "bg-purple-600 text-white rounded-lg p-3 max-w-xs inline-block text-sm"
      : "bg-white border border-slate-200 text-slate-800 rounded-lg p-3 max-w-xs inline-block text-sm";

    bubble.textContent = text;
    messageEl.appendChild(bubble);
    messagesDiv.appendChild(messageEl);

    // Auto-scroll to bottom
    messagesDiv.scrollTop = messagesDiv.scrollHeight;
  }

  async function sendChatMessage(message) {
    if (!message.trim() || !currentReportContext) return;

    // Show user message immediately
    addChatMessage(message, "user");

    // Clear input
    const chatInput = document.getElementById("chat-input");
    chatInput.value = "";

    // Disable send button
    const sendBtn = document.getElementById("chat-send-btn");
    const originalText = sendBtn.textContent;
    sendBtn.disabled = true;
    sendBtn.textContent = "...";

    try {
      const res = await fetch(`${API_BASE}/api/chat`, {
        method: "POST",
        headers: {
          "content-type": "application/json",
        },
        body: JSON.stringify({
          message,
          context: currentReportContext,
        }),
      });

      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(errorText || "Chat error");
      }

      const data = await res.json();
      addChatMessage(data.reply, "assistant");

    } catch (err) {
      console.error(err);
      addChatMessage("Sorry, I couldn't process that. Please try again.", "assistant");
    } finally {
      sendBtn.disabled = false;
      sendBtn.textContent = originalText;
    }
  }

  function initializeChatFeature() {
    const chatInput = document.getElementById("chat-input");
    const chatSendBtn = document.getElementById("chat-send-btn");
    const chatSection = document.getElementById("chat-section");
    const messagesDiv = document.getElementById("chat-messages");

    if (!chatInput || !chatSendBtn) return;

    // Clear previous messages
    messagesDiv.innerHTML = "";

    // Remove old listeners by cloning
    const newSendBtn = chatSendBtn.cloneNode(true);
    chatSendBtn.parentNode.replaceChild(newSendBtn, chatSendBtn);

    const newChatInput = chatInput.cloneNode(true);
    chatInput.parentNode.replaceChild(newChatInput, chatInput);

    // Add fresh listeners
    newSendBtn.addEventListener("click", () => {
      sendChatMessage(newChatInput.value);
    });

    newChatInput.addEventListener("keypress", (e) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        sendChatMessage(newChatInput.value);
      }
    });

    // Show chat section
    chatSection.style.display = "block";

    // Add welcome message
    addChatMessage("I'm ready to answer questions about your report and HbA1c trends. What would you like to know?", "assistant");
  }
});
