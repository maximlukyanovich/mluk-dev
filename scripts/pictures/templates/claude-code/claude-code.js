// The parts of the Claude Code panel that depend on the text's width: a code
// block with a line wider than itself gets the fade at its right edge and the
// scrollbar's thumb. A long reply or a card that does not fit is named in the
// console; render.mjs and `pnpm pictures` (build.mjs) print it.
document.fonts.ready.then(() => {
  for (const code of document.querySelectorAll(".cc .code")) {
    const pre = code.querySelector("pre");
    if (!pre || pre.scrollWidth <= pre.clientWidth + 1) continue;
    code.classList.add("wide");
    const thumb = code.appendChild(document.createElement("span"));
    thumb.className = "thumb";
    const track = pre.clientWidth - 18;
    thumb.style.width = `${Math.round((track * pre.clientWidth) / pre.scrollWidth)}px`;
  }
  for (const line of document.querySelectorAll(".cc .box .in p")) {
    if (line.scrollWidth > line.clientWidth + 1) {
      console.warn(`a command wraps, break its line: ${line.textContent}`);
    }
  }
  const start = document.querySelector(".cc .thread.start");
  if (start && start.scrollHeight > start.clientHeight + 1) {
    console.warn(
      "the thread runs under the input field: raise the body height",
    );
  }
});
