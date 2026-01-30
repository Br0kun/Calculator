const screen = document.querySelector(".screen");
const input = document.querySelector(".input-bar input");
const button = document.querySelector(".input-bar button");

// ===== TYPING EFFECT =====
let typingQueue = [];
let isTyping = false;

function typeLine(text, className = "system", speed = 25) {
  typingQueue.push({ text, className, speed });
  if (!isTyping) processQueue();
}

function processQueue() {
  if (typingQueue.length === 0) {
    isTyping = false;
    return;
  }

  isTyping = true;
  const { text, className, speed } = typingQueue.shift();

  const line = document.createElement("div");
  line.className = `line ${className}`;
  screen.appendChild(line);
  screen.scrollTop = screen.scrollHeight;

  let i = 0;
  function typeChar() {
    if (i < text.length) {
      line.innerHTML += text.charAt(i);
      i++;
      screen.scrollTop = screen.scrollHeight;
      setTimeout(typeChar, speed);
    } else {
      // finished this line → go to next
      setTimeout(processQueue, 200);
    }
  }
  typeChar();
}

// ===== USER + AGENT OUTPUT =====
function userLine(text) {
  const line = document.createElement("div");
  line.className = "line user";
  line.innerHTML = "› " + text;
  screen.appendChild(line);
  screen.scrollTop = screen.scrollHeight;
}

function agentLine(text) {
  typeLine("Agent: " + text, "system");
}

// ===== COMMAND HANDLER =====
function runCommand(inputText) {
  const parts = inputText.trim().split(/\s+/);
  const cmd = (parts[0] || "").toLowerCase();
  const a = parts[1];
  const b = parts[2];

  if (!cmd) return;

  userLine(inputText);

  // helper checks
  const isBin = (x) => /^[01]+$/.test(x || "");

  // make both same length for AND/OR
  const pad = (x, len) => x.padStart(len, "0");

  if (cmd === "help") {
    agentLine("Available commands:");
    agentLine("bin <number>        → decimal to binary");
    agentLine("dec <binary>       → binary to decimal");
    agentLine("add <bin> <bin>    → binary addition");
    agentLine("and <bin> <bin>    → bitwise AND");
    agentLine("or <bin> <bin>     → bitwise OR");
    agentLine("clear              → clear screen");
    return;
  }

  if (cmd === "bin") {
    const num = Number(a);
    if (isNaN(num)) return agentLine("Please enter a valid number.");
    return agentLine(num.toString(2));
  }

  if (cmd === "dec") {
    if (!isBin(a)) return agentLine("Please enter a valid binary number.");
    return agentLine(parseInt(a, 2).toString());
  }

  if (cmd === "clear") {
    screen.innerHTML = "";
    return agentLine("Screen cleared.");
  }

  // ===== NEW: add / and / or =====

  if (cmd === "add") {
    if (!isBin(a) || !isBin(b)) return agentLine("Usage: add <bin> <bin>");

    // BigInt handles long binary safely
    const res = (BigInt("0b" + a) + BigInt("0b" + b)).toString(2);
    return agentLine(res);
  }

  if (cmd === "and" || cmd === "or") {
    if (!isBin(a) || !isBin(b)) return agentLine(`Usage: ${cmd} <bin> <bin>`);

    const len = Math.max(a.length, b.length);
    const A = pad(a, len);
    const B = pad(b, len);

    // bitwise using BigInt
    const AA = BigInt("0b" + A);
    const BB = BigInt("0b" + B);

    let res;
    if (cmd === "and") res = (AA & BB).toString(2);
    else res = (AA | BB).toString(2);

    // pad result back to same width (looks nicer)
    return agentLine(pad(res, len));
  }

  agentLine("Unknown command. Type 'help'");
}


// ===== INPUT EVENTS =====
button.addEventListener("click", submit);
input.addEventListener("keydown", (e) => {
  if (e.key === "Enter") submit();
});

function submit() {
  const value = input.value;
  input.value = "";
  runCommand(value);
}

// ===== INTRO SEQUENCE =====
function intro() {
  input.disabled = true;
  button.disabled = true;

  typeLine("Agent: Hello I'm yr Binary calculator asistance ...");
  setTimeout(() => {
    typeLine("Agent: I can help u in ur IT calculator ...");
  }, 700);
  setTimeout(() => {
    typeLine("Agent: System ready.");
  }, 1400);
  setTimeout(() => {
    typeLine("Agent: Type 'help' to see available commands.");
    input.disabled = false;
    button.disabled = false;
    input.focus();
  }, 2000);
}

intro();
