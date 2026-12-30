/* One story per font/shelf group. No click on a product is ever intercepted.
   Desktop: linger in the invisible upper-row measuring zone.
   Touch: tap an unoccupied part of its product cubby.
   Keyboard: focus a product; Esc dismisses the story without changing focus. */
(() => {
  const dwell = 1000;
  const leaveGrace = 650;
  const zones = [...document.querySelectorAll("[data-concept-zone]")];
  const cubbies = [...document.querySelectorAll("[data-concept-for]")];
  if (!zones.length && !cubbies.length) return;
  let pending = null;
  let active = null;
  let blocked = null;
  let blockedArea = null;
  let leaveTimer = null;
  let lastPointer = null;

  function clearPending() {
    if (pending) clearTimeout(pending.timer);
    pending = null;
  }
  function cancelLeave() {
    if (leaveTimer !== null) clearTimeout(leaveTimer);
    leaveTimer = null;
  }
  function hide() {
    cancelLeave();
    if (active) active.panel.hidden = true;
    active = null;
  }
  function close() { clearPending(); hide(); }
  function areaBetween(a, b) {
    const left = Math.min(a.left,b.left), right = Math.max(a.right,b.right);
    const top = Math.min(a.top,b.top), bottom = Math.max(a.bottom,b.bottom);
    return { left, right, top, bottom, width:right-left, height:bottom-top };
  }
  function dismiss() {
    const story = active;
    if (story) {
      blocked = story.id;
      blockedArea = areaBetween(story.el.getBoundingClientRect(), story.panel.getBoundingClientRect());
    } else if (pending) {
      blocked = pending.id;
      blockedArea = pending.el.getBoundingClientRect();
    }
    close();
    if (story?.source === "keyboard" && story.trigger) {
      story.trigger.focus({ preventScroll: true });
    }
  }
  function deferHide() {
    clearPending();
    if (leaveTimer !== null) return;
    leaveTimer = setTimeout(() => {
      leaveTimer = null;
      hide();
    }, leaveGrace);
  }
  function inside(rect, x, y) {
    return rect.width > 0 && rect.height > 0 &&
      x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
  }
  function identify(x, y) {
    const candidates = zones.filter(z => z.getBoundingClientRect().width > 0);
    // A desktop zone takes precedence. On the narrow layout use cubbies instead.
    for (const el of [...candidates, ...cubbies]) {
      const id = el.dataset.conceptZone || el.dataset.conceptFor;
      if (el.dataset.conceptFor && candidates.some(z => z.dataset.conceptZone === id)) continue;
      if (inside(el.getBoundingClientRect(), x, y)) return { id, el };
    }
    return null;
  }
  function position(panel, el) {
    const r = el.getBoundingClientRect();
    const gap = 12;
    const viewportW = document.documentElement.clientWidth;
    const viewportH = document.documentElement.clientHeight;
    const width = panel.offsetWidth, height = panel.offsetHeight;
    const left = Math.max(gap, Math.min(viewportW - width - gap, r.left + (r.width - width) / 2));
    // Prefer the wall just above the shelf. If scrolled, use the area below.
    let top = r.top - height - gap;
    if (top < gap) top = r.bottom + gap;
    if (top + height > viewportH - gap) {
      top = Math.max(gap, Math.min(viewportH - height - gap, r.top + (r.height - height) / 2));
    }
    panel.style.left = left + "px";
    panel.style.top = top + "px";
  }
  function show(hit, source) {
    clearPending();
    if (active && active.id === hit.id && active.source === source) return;
    hide();
    const panel = document.getElementById(hit.id);
    if (!panel) return;
    panel.hidden = false;
    position(panel, hit.el);
    active = { ...hit, panel, source };
  }
  function schedule(hit) {
    if (pending && pending.id === hit.id) return;
    clearPending();
    pending = { ...hit, timer: setTimeout(() => {
      const current = lastPointer && identify(lastPointer.x, lastPointer.y);
      if (current && current.id === hit.id && blocked !== hit.id) show(current, "mouse");
      else clearPending();
    }, dwell) };
  }
  document.addEventListener("pointermove", e => {
    if (e.pointerType !== "mouse") return;
    lastPointer = { x: e.clientX, y: e.clientY };
    const hit = identify(e.clientX, e.clientY);
    if (blocked && (!blockedArea || !inside(blockedArea, e.clientX, e.clientY))) {
      blocked = null;
      blockedArea = null;
    }
    if (active && inside(active.panel.getBoundingClientRect(), e.clientX, e.clientY)) {
      cancelLeave();
      clearPending();
      return;
    }
    if (!hit) {
      if (active?.source === "mouse") deferHide();
      else clearPending();
      return;
    }
    cancelLeave();
    if (active && active.id !== hit.id) hide();
    if (blocked === hit.id || (active && active.id === hit.id)) return;
    schedule(hit);
  }, { passive: true });
  document.addEventListener("pointerout", e => {
    if (e.pointerType === "mouse" && e.relatedTarget === null) {
      lastPointer = null; blocked = null; blockedArea = null;
      if (!active || active.source === "mouse") close();
      else clearPending();
    }
  });
  document.addEventListener("pointerup", e => {
    if (e.pointerType !== "touch") return;
    if (e.target.closest(".concept-close")) return;
    clearPending();
    // No interference with anchors; only a tap on the shelf background.
    const cubby = e.target.closest("[data-concept-for]");
    if (!cubby || e.target.closest("a")) { hide(); return; }
    const hit = { id: cubby.dataset.conceptFor, el: cubby };
    if (active && active.id === hit.id) hide();
    else show(hit, "touch");
  });
  document.addEventListener("focusin", e => {
    const link = e.target.closest("[data-concept-for] a");
    if (!link || !link.matches(":focus-visible")) {
      if (!e.target.closest(".font-concept") && blocked) {
        blocked = null;
        blockedArea = null;
      }
      return;
    }
    const cubby = link.closest("[data-concept-for]");
    const id = cubby.dataset.conceptFor;
    if (blocked === id) return;
    const zone = zones.find(z => z.dataset.conceptZone === id && z.getBoundingClientRect().width > 0);
    show({ id, el: zone || cubby, trigger: link }, "keyboard");
  });
  document.addEventListener("focusout", e => {
    if (active && active.source === "keyboard" && !e.relatedTarget?.closest("[data-concept-for] a, .font-concept")) hide();
  });
  document.addEventListener("click", e => {
    if (active && e.target.closest(".concept-close")) dismiss();
  });
  document.addEventListener("keydown", e => {
    if (e.key === "Escape") dismiss();
  });
  window.addEventListener("blur", () => { lastPointer = null; close(); });
  window.addEventListener("resize", close);
  document.addEventListener("scroll", () => {
    lastPointer = null; close();
  }, { passive: true });
})();
