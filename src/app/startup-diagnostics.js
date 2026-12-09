// Startup diagnostics: never leave the classroom behind an endless loader.
window.__classroomReady = false;
window.__classroomFail = function (reason) {
  if (window.__classroomReady) return;
  const loader = document.getElementById("loader");
  if (!loader) return;
  const message = reason && (reason.stack || reason.message) ? (reason.stack || reason.message) : String(reason || "Unknown initialization error");
  loader.style.cssText = "position:fixed;inset:0;z-index:9999;display:grid;place-items:center;background:#101214;color:#f4f4f4;padding:24px;overflow:auto;font:14px/1.5 system-ui,sans-serif";
  loader.innerHTML = "";
  const panel = document.createElement("div");
  panel.style.cssText = "width:min(680px,100%);padding:26px;border:1px solid #45484c;background:#1b1e21;border-radius:12px;box-sizing:border-box";
  const heading = document.createElement("h2");
  heading.textContent = "The classroom could not start";
  heading.style.cssText = "margin:0 0 8px;font-size:20px;color:#fff";
  const note = document.createElement("p");
  note.textContent = "Initialization stopped before the 3D scene was ready. Check the diagnostic below; you can copy it when reporting the issue.";
  note.style.cssText = "margin:0 0 14px;color:#c4c8cc";
  const details = document.createElement("pre");
  details.textContent = message;
  details.style.cssText = "white-space:pre-wrap;overflow-wrap:anywhere;max-height:38vh;overflow:auto;padding:12px;background:#101214;border-radius:8px;color:#ffd28a;font:12px/1.45 ui-monospace,monospace";
  const actions = document.createElement("div");
  actions.style.cssText = "display:flex;gap:10px;flex-wrap:wrap;margin-top:16px";
  const reload = document.createElement("button");
  reload.textContent = "Reload classroom";
  reload.style.cssText = "padding:10px 15px;border:0;border-radius:7px;background:#f5c518;color:#111;font-weight:700;cursor:pointer";
  reload.onclick = () => location.reload();
  const copy = document.createElement("button");
  copy.textContent = "Copy error details";
  copy.style.cssText = "padding:10px 15px;border:1px solid #555;border-radius:7px;background:#292d31;color:#fff;font-weight:600;cursor:pointer";
  copy.onclick = () => { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(message); };
  actions.append(reload, copy);
  panel.append(heading, note, details, actions);
  loader.append(panel);
};
window.addEventListener("error", (event) => {
  if (!window.__classroomReady) window.__classroomFail(event.error || event.message || "JavaScript startup error");
});
window.addEventListener("unhandledrejection", (event) => {
  if (!window.__classroomReady) window.__classroomFail(event.reason || "Unhandled startup promise rejection");
});
