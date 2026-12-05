const API_KEY = "***";

const form = document.getElementById("chatForm");
const input = document.getElementById("txtUserInput");
const sendButton = document.getElementById("btnSend");
const conversation = document.getElementById("conversation");

function addMessage(text, className) {
  const message = document.createElement("div");
  message.className = className;
  message.textContent = text;
  conversation.appendChild(message);
  conversation.scrollTop = conversation.scrollHeight;
  return message;
}

form.onsubmit = function(event) {
  event.preventDefault();

  const prompt = input.value.trim();
  if (prompt === "" || sendButton.disabled) {
    return;
  }

  addMessage(prompt, "user-message");
  const answerBox = addMessage("Thinking...", "assistant-message");
  input.value = "";
  sendButton.disabled = true;

  fetch("***", {
    method: "POST",
    headers: {
      "Authorization": "Bearer " + API_KEY,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: "openai/gpt-oss-20b",
      input: prompt
    })
  })
    .then(function(response) {
      if (!response.ok) {
        throw new Error("Request failed (" + response.status + ").");
      }
      return response.json();
    })
    .then(function(result) {
      let answer = "";

      for (let i = 0; i < result.output.length; i++) {
        if (result.output[i].type === "message") {
          answer = result.output[i].content[0].text;
          break;
        }
      }

      if (answer === "") {
        throw new Error("No response was returned.");
      }

      answerBox.innerHTML = DOMPurify.sanitize(marked.parse(answer));
    })
    .catch(function(error) {
      console.error("Chat request failed:", error);
      answerBox.textContent = "Unable to get a response: " + error.message;
    })
    .finally(function() {
      sendButton.disabled = false;
      input.focus();
      conversation.scrollTop = conversation.scrollHeight;
    });
};
