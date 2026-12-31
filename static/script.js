

const dialogue = document.getElementById("dialogue");
const count = document.getElementById("count");
const statusText = document.getElementById("status");
const result = document.getElementById("result");
const summary = document.getElementById("summary");
const summarizeBtn = document.getElementById("summarize-btn");
const copyBtn = document.getElementById("copy-btn");


function updateCount() {
  const words = dialogue.value.trim().split(/\s+/).filter(Boolean).length;
  count.textContent = `${words} words`;
}

function showStatus(message, isError = false) {
  statusText.textContent = message;
  statusText.classList.toggle("error", isError);
}

// the model was trained on lowercase text, so capitalise sentences for display
function capitalise(text) {
  return text.replace(/(^\s*|[.!?]\s+)([a-z])/g, (m, before, letter) => before + letter.toUpperCase());
}

async function summarize() {
  const text = dialogue.value.trim();
  if (!text) {
    showStatus("Paste a conversation first.", true);
    return;
  }

  summarizeBtn.disabled = true;
  result.hidden = true;
  showStatus("Summarizing...");

  try {
    const response = await fetch("/summarize", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ dialogue: text })
    });

    if (!response.ok) {
      throw new Error(`The server returned error ${response.status}. Check the terminal for details.`);
    }

    const data = await response.json();
    summary.textContent = capitalise(data.summary);
    copyBtn.textContent = "Copy summary";
    result.hidden = false;
    showStatus("");
  } catch (error) {
    showStatus(error.message, true);
  } finally {
    summarizeBtn.disabled = false;
  }
}

dialogue.addEventListener("input", updateCount);
summarizeBtn.addEventListener("click", summarize);

document.getElementById("example-btn").addEventListener("click", () => {
  dialogue.value = EXAMPLE;
  updateCount();
});

document.getElementById("clear-btn").addEventListener("click", () => {
  dialogue.value = "";
  result.hidden = true;
  showStatus("");
  updateCount();
});

copyBtn.addEventListener("click", async () => {
  await navigator.clipboard.writeText(summary.textContent);
  copyBtn.textContent = "Copied";
});