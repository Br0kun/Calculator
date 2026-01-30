
const display = document.getElementById("display");

// calculator
function appendToDisplay(input) {
  display.value += input;
}

function calculate() {
  try {
    const expression = display.value.trim();
    if (!expression) return;

    const result = eval(expression);
    display.value = result;

    saveHistory({ exp: expression, res: result });
  } catch (error) {
    display.value = "Error";
  }
}

function clearDisplay() {
  display.value = "";
}

// history (localStorage) 
function getHistory() {
  return JSON.parse(localStorage.getItem("history")) || [];
}

function saveHistory(item) {
  let history = getHistory();
  history.unshift(item);
  history = history.slice(0, 3); // keep last 3
  localStorage.setItem("history", JSON.stringify(history));
}

// ====== modal (popup) ======
function openHistory() {
  renderHistory();
  document.getElementById("historyModal").style.display = "flex";
}

function closeHistory() {
  document.getElementById("historyModal").style.display = "none";
}

function renderHistory() {
  const box = document.getElementById("historyItems");
  const history = getHistory();

  if (history.length === 0) {
    box.innerHTML = "<div style='opacity:.7'>No history yet</div>";
    return;
  }

  box.innerHTML = history
    .map(
      (h) => `
      <div class="history-row">
        <div class="history-exp">${h.exp}</div>
        <div class="history-res">${h.res}</div>
      </div>
    `
    )
    .join("");
}

// close modal when clicking outside the box
document.addEventListener("click", function (e) {
  const modal = document.getElementById("historyModal");
  if (modal.style.display === "flex" && e.target === modal) {
    closeHistory();
  }
});

//  KEYBOARD SUPPORT 
document.addEventListener("keydown", function (e) {
  const key = e.key;

  // Numbers and operators
  if ("0123456789+-*/().".includes(key)) {
    appendToDisplay(key);
  }

  // Enter = calculate
  if (key === "Enter") {
    e.preventDefault(); // stop form submit / page refresh
    calculate();
  }

  // Backspace = delete last character
  if (key === "Backspace") {
    display.value = display.value.slice(0, -1);
  }

  // Escape = clear display
  if (key === "Escape") {
    clearDisplay();
  }
});
