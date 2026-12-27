(function () {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return;
  }

  const scriptTag = document.currentScript;
  if (!scriptTag) {
    console.warn("[SupportAI] Unable to locate script tag.");
    return;
  }

  const ownerId = scriptTag.getAttribute("data-owner-id")?.trim();
  if (!ownerId) {
    console.warn("[SupportAI] Missing data-owner-id attribute.");
    return;
  }

  if (document.querySelector('[data-support-ai-widget="true"]')) {
    return;
  }

  const srcAttr = scriptTag.getAttribute("src");
  if (!srcAttr) {
    console.warn("[SupportAI] Missing script src attribute.");
    return;
  }

  let apiUrl = "";
  try {
    apiUrl = new URL("/api/chat", new URL(srcAttr, window.location.href).origin).toString();
  } catch {
    console.warn("[SupportAI] Invalid script src attribute.");
    return;
  }

  const root = document.createElement("div");
  root.setAttribute("data-support-ai-widget", "true");

  const fontFamily =
    'ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';

  const button = document.createElement("button");
  button.type = "button";
  button.setAttribute("aria-label", "Open customer support chat");
  button.setAttribute("aria-expanded", "false");
  button.innerHTML =
    '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>';

  Object.assign(button.style, {
    position: "fixed",
    bottom: "24px",
    right: "24px",
    height: "56px",
    width: "56px",
    borderRadius: "9999px",
    border: "1px solid rgba(255,255,255,0.12)",
    background: "#09090b",
    color: "#ffffff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    boxShadow: "0 12px 32px rgba(0, 0, 0, 0.28)",
    zIndex: "999999",
    transition: "transform 0.15s ease, background-color 0.15s ease",
  });

  const panel = document.createElement("div");
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-label", "Customer Support Chat");
  Object.assign(panel.style, {
    position: "fixed",
    bottom: "92px",
    right: "24px",
    width: "min(360px, calc(100vw - 32px))",
    height: "min(480px, calc(100vh - 120px))",
    borderRadius: "16px",
    border: "1px solid #e4e4e7",
    background: "#ffffff",
    boxShadow: "0 24px 64px rgba(0, 0, 0, 0.18)",
    display: "none",
    flexDirection: "column",
    overflow: "hidden",
    zIndex: "999999",
    fontFamily,
  });

  // Header
  const header = document.createElement("div");
  Object.assign(header.style, {
    background: "#09090b",
    color: "#ffffff",
    padding: "14px 16px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexShrink: "0",
  });

  const headerTitleWrap = document.createElement("div");
  Object.assign(headerTitleWrap.style, {
    display: "flex",
    flexDirection: "column",
    gap: "2px",
  });

  const headerTitle = document.createElement("span");
  headerTitle.textContent = "Customer Support";
  Object.assign(headerTitle.style, {
    fontSize: "14px",
    fontWeight: "600",
    lineHeight: "1.2",
  });

  const headerStatus = document.createElement("span");
  headerStatus.textContent = "AI Assistant · Online";
  Object.assign(headerStatus.style, {
    fontSize: "11px",
    color: "#a1a1aa",
    lineHeight: "1.2",
  });

  headerTitleWrap.appendChild(headerTitle);
  headerTitleWrap.appendChild(headerStatus);

  const closeBtn = document.createElement("button");
  closeBtn.type = "button";
  closeBtn.setAttribute("aria-label", "Close chat");
  closeBtn.innerHTML =
    '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>';
  Object.assign(closeBtn.style, {
    background: "transparent",
    border: "none",
    color: "#d4d4d8",
    cursor: "pointer",
    padding: "4px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: "6px",
  });

  header.appendChild(headerTitleWrap);
  header.appendChild(closeBtn);

  // Messages area
  const messageArea = document.createElement("div");
  messageArea.setAttribute("aria-live", "polite");
  Object.assign(messageArea.style, {
    flex: "1",
    padding: "14px",
    overflowY: "auto",
    background: "#fafafa",
    display: "flex",
    flexDirection: "column",
    gap: "10px",
  });

  // Footer form
  const form = document.createElement("form");
  Object.assign(form.style, {
    display: "flex",
    alignItems: "center",
    borderTop: "1px solid #e4e4e7",
    background: "#ffffff",
    padding: "10px",
    gap: "8px",
    flexShrink: "0",
  });

  const input = document.createElement("input");
  input.type = "text";
  input.maxLength = 1000;
  input.placeholder = "Type your message...";
  input.setAttribute("aria-label", "Message input");
  Object.assign(input.style, {
    flex: "1",
    padding: "9px 12px",
    border: "1px solid #d4d4d8",
    borderRadius: "10px",
    fontSize: "13px",
    color: "#18181b",
    background: "#ffffff",
    outline: "none",
    fontFamily,
  });

  const sendBtn = document.createElement("button");
  sendBtn.type = "submit";
  sendBtn.textContent = "Send";
  Object.assign(sendBtn.style, {
    border: "none",
    background: "#09090b",
    color: "#ffffff",
    borderRadius: "10px",
    padding: "9px 14px",
    fontSize: "13px",
    fontWeight: "500",
    cursor: "pointer",
    flexShrink: "0",
    fontFamily,
    transition: "opacity 0.15s ease",
  });

  form.appendChild(input);
  form.appendChild(sendBtn);

  panel.appendChild(header);
  panel.appendChild(messageArea);
  panel.appendChild(form);

  root.appendChild(button);
  root.appendChild(panel);
  document.body.appendChild(root);

  let isOpen = false;
  let isSending = false;

  function addMessage(text, from) {
    const bubble = document.createElement("div");
    // Use textContent to prevent XSS from user or AI messages.
    bubble.textContent = text;
    const isUser = from === "user";
    const isError = from === "error";

    Object.assign(bubble.style, {
      maxWidth: "82%",
      padding: "9px 12px",
      borderRadius: "14px",
      fontSize: "13px",
      lineHeight: "1.45",
      whiteSpace: "pre-wrap",
      wordBreak: "break-word",
      alignSelf: isUser ? "flex-end" : "flex-start",
      background: isUser ? "#09090b" : isError ? "#fef2f2" : "#ffffff",
      color: isUser ? "#ffffff" : isError ? "#991b1b" : "#18181b",
      border: isUser ? "none" : isError ? "1px solid #fecaca" : "1px solid #e4e4e7",
      borderBottomRightRadius: isUser ? "4px" : "14px",
      borderBottomLeftRadius: isUser ? "14px" : "4px",
    });

    messageArea.appendChild(bubble);
    messageArea.scrollTop = messageArea.scrollHeight;
  }

  function setOpen(nextOpen) {
    isOpen = nextOpen;
    panel.style.display = isOpen ? "flex" : "none";
    button.setAttribute("aria-expanded", String(isOpen));
    button.setAttribute(
      "aria-label",
      isOpen ? "Close customer support chat" : "Open customer support chat"
    );
    if (isOpen) {
      input.focus();
    }
  }

  addMessage("Hi! How can I help you today?", "ai");

  button.addEventListener("click", () => setOpen(!isOpen));
  closeBtn.addEventListener("click", () => setOpen(false));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && isOpen) {
      setOpen(false);
    }
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (isSending) {
      return;
    }

    const text = input.value.trim();
    if (!text) {
      return;
    }

    addMessage(text, "user");
    input.value = "";
    isSending = true;
    sendBtn.disabled = true;
    sendBtn.style.opacity = "0.6";
    sendBtn.style.cursor = "not-allowed";

    const typing = document.createElement("div");
    typing.textContent = "Typing...";
    Object.assign(typing.style, {
      fontSize: "12px",
      color: "#71717a",
      alignSelf: "flex-start",
      padding: "2px 4px",
    });
    messageArea.appendChild(typing);
    messageArea.scrollTop = messageArea.scrollHeight;

    try {
      const response = await fetch(apiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ownerId, message: text }),
      });

      let data = null;
      try {
        data = await response.json();
      } catch {
        data = null;
      }

      if (typing.parentNode === messageArea) {
        messageArea.removeChild(typing);
      }

      if (!response.ok) {
        const errorMessage =
          data && typeof data === "object" && typeof data.message === "string"
            ? data.message
            : "Something went wrong. Please try again.";
        addMessage(errorMessage, "error");
        return;
      }

      const replyText =
        typeof data === "string" && data.trim().length > 0
          ? data
          : data && typeof data === "object" && typeof data.message === "string"
            ? data.message
            : "Something went wrong. Please try again.";

      addMessage(replyText, "ai");
    } catch {
      if (typing.parentNode === messageArea) {
        messageArea.removeChild(typing);
      }
      addMessage("Unable to reach support right now. Please try again.", "error");
    } finally {
      isSending = false;
      sendBtn.disabled = false;
      sendBtn.style.opacity = "1";
      sendBtn.style.cursor = "pointer";
    }
  });
})();
