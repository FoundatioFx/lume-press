/** Code block copy buttons and code group tabs, ported from VitePress. */
const shellLanguages = ["shellscript", "shell", "bash", "sh", "zsh"];
const copyTimeouts = new WeakMap();

window.addEventListener("click", (event) => {
  const target = event.target;
  if (!(target instanceof Element)) {
    return;
  }

  if (target.matches('div[class*="language-"] > button.copy')) {
    void copyCode(target);
  } else if (target.matches(".vp-code-group input")) {
    activateCodeGroupTab(target);
  }
});

async function copyCode(button) {
  const wrapper = button.parentElement;
  const pre = wrapper?.querySelector("pre");
  if (!wrapper || !pre) {
    return;
  }

  const clone = pre.cloneNode(true);
  clone
    .querySelectorAll(".vp-copy-ignore, .diff.remove")
    .forEach((node) => node.remove());
  clone.innerHTML = clone.innerHTML.replace(/\n+/g, "\n");
  let text = clone.textContent ?? "";
  const language = /language-(\w+)/.exec(wrapper.className)?.[1] ?? "";
  if (shellLanguages.includes(language)) {
    text = text.replace(/^ *(\$|>) /gm, "").trim();
  }

  await copyToClipboard(text);
  button.classList.add("copied");
  clearTimeout(copyTimeouts.get(button));
  copyTimeouts.set(
    button,
    setTimeout(() => {
      button.classList.remove("copied");
      button.blur();
      copyTimeouts.delete(button);
    }, 2000),
  );
}

async function copyToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const element = document.createElement("textarea");
    const focused = document.activeElement;
    element.value = text;
    element.setAttribute("readonly", "");
    element.style.cssText =
      "contain:strict;position:absolute;inset-inline-start:-9999px;font-size:12pt";
    const selection = document.getSelection();
    const range =
      selection && selection.rangeCount > 0 ? selection.getRangeAt(0) : null;
    document.body.append(element);
    element.select();
    document.execCommand("copy");
    element.remove();
    if (range) {
      selection.removeAllRanges();
      selection.addRange(range);
    }
    focused?.focus();
  }
}

function activateCodeGroupTab(input) {
  const group = input.parentElement?.parentElement;
  const blocks = group?.querySelector(".blocks");
  if (!group || !blocks) {
    return;
  }

  const index = [...group.querySelectorAll("input")].indexOf(input);
  const current = [...blocks.children].find((child) =>
    child.classList.contains("active"),
  );
  const next = blocks.children[index];
  if (!current || !next || current === next) {
    return;
  }

  current.classList.remove("active");
  next.classList.add("active");
  group
    .querySelector(`label[for="${input.id}"]`)
    ?.scrollIntoView({ block: "nearest" });
}
