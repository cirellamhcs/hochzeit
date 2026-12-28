// ---------- Konfetti (wie auf der Einladung: oben dicht, unten rechts vereinzelt) ----------
(function confetti() {
  const box = document.querySelector(".confetti");
  if (!box) return;
  let seed = 8052027; // fester Seed → immer gleiches Muster
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const pieces = [];
  const add = (n, x0, x1, y0, y1) => {
    for (let i = 0; i < n; i++) pieces.push([x0 + rnd() * (x1 - x0), y0 + rnd() * (y1 - y0)]);
  };
  add(34, 8, 92, 0, 5);     // Band oben
  add(6, 0, 12, 4, 16);     // oben links
  add(8, 86, 100, 4, 20);   // oben rechts
  add(10, 80, 98, 64, 92);  // unten rechts beim Datum
  add(3, 4, 14, 62, 70);    // links
  pieces.forEach(([x, y], i) => {
    // Lücke um das Herz oben lassen
    if (y < 6 && x > 44 && x < 56) return;
    const el = document.createElement("i");
    const t = rnd();
    if (t < 0.12) {
      el.className = "star";
      el.textContent = "✦";
      el.style.fontSize = 8 + rnd() * 8 + "px";
    } else if (t < 0.5) {
      el.className = "dot";
      const d = 3 + rnd() * 6;
      el.style.width = el.style.height = d + "px";
    } else {
      el.style.width = 4 + rnd() * 9 + "px";
      el.style.height = 2 + rnd() * 4 + "px";
    }
    el.style.left = x + "%";
    el.style.top = y + "%";
    el.style.setProperty("--r", Math.round(rnd() * 180 - 90) + "deg");
    el.style.setProperty("--o", (0.55 + rnd() * 0.45).toFixed(2));
    el.style.animationDelay = (0.2 + rnd() * 0.9).toFixed(2) + "s";
    box.appendChild(el);
  });
})();

// ---------- Abschnitte sanft einblenden ----------
(function reveal() {
  const els = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) return els.forEach((e) => e.classList.add("in"));
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    });
  }, { rootMargin: "0px 0px -10% 0px" });
  els.forEach((e) => io.observe(e));
})();

// ---------- Countdown ----------
(function countdown() {
  const el = document.querySelector(".countdown");
  if (!el) return;
  const target = new Date(el.dataset.date).getTime();
  const units = {
    days: el.querySelector('[data-unit="days"]'),
    hours: el.querySelector('[data-unit="hours"]'),
    minutes: el.querySelector('[data-unit="minutes"]'),
  };

  function tick() {
    const diff = Math.max(0, target - Date.now());
    if (diff === 0) {
      el.innerHTML = '<p class="script" style="font-size:34px">Heute ist der große Tag!</p>';
      return;
    }
    units.days.textContent = Math.floor(diff / 864e5);
    units.hours.textContent = Math.floor((diff / 36e5) % 24);
    units.minutes.textContent = Math.floor((diff / 6e4) % 60);
    setTimeout(tick, 30_000);
  }
  tick();
})();

// ---------- RSVP-Formular (mehrere Personen) ----------
(function rsvp() {
  const MAX = 15;
  const form = document.getElementById("rsvp-form");
  const list = document.getElementById("guests");
  const tpl = document.getElementById("guest-tpl");
  const guestsField = document.getElementById("guests-field");
  const guestsLabel = document.getElementById("guests-label");
  const messageField = document.getElementById("message-field");
  const addBtn = document.getElementById("add-guest");
  const errorBox = document.getElementById("form-error");
  const thanks = document.getElementById("thanks");
  const thanksTitle = document.getElementById("thanks-title");
  const thanksText = document.getElementById("thanks-text");
  const button = document.getElementById("submit");
  let uid = 0;

  const attending = () => form.querySelector('input[name="attending"]:checked')?.value;

  function addGuest(focus = true) {
    const li = tpl.content.firstElementChild.cloneNode(true);
    const group = "meal-" + ++uid;
    li.querySelectorAll('.guest-meal input[type="radio"]').forEach((r) => (r.name = group));
    li.querySelector(".guest-remove").addEventListener("click", () => {
      li.remove();
      renumber();
    });
    li.addEventListener("input", () => li.classList.remove("invalid"));
    li.addEventListener("change", () => li.classList.remove("invalid"));
    list.appendChild(li);
    renumber();
    if (focus) li.querySelector(".guest-name").focus();
  }

  function renumber() {
    const items = [...list.children];
    items.forEach((li, i) => {
      li.querySelector(".guest-title").textContent = "Person " + (i + 1);
      li.querySelector(".guest-name").setAttribute("aria-label", "Name von Person " + (i + 1));
    });
    list.classList.toggle("multi", items.length > 1);
    addBtn.hidden = items.length >= MAX;
  }

  function updateMode() {
    const a = attending();
    if (!a) return;
    if (!list.children.length) addGuest(false);
    guestsField.hidden = messageField.hidden = button.hidden = false;
    guestsLabel.textContent = a === "yes" ? "Wer kommt?" : "Wer kann nicht kommen?";
    form.classList.toggle("declining", a === "no");
    list.querySelectorAll(".guest-meal").forEach((m) => (m.hidden = a === "no"));
    tpl.content.querySelector(".guest-meal").hidden = a === "no";
  }

  form.addEventListener("change", (e) => {
    if (e.target.name === "attending") updateMode();
  });
  addBtn.addEventListener("click", () => addGuest());

  function showError(msg, li) {
    errorBox.textContent = msg;
    errorBox.hidden = false;
    if (li) {
      li.classList.add("invalid");
      li.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    errorBox.hidden = true;
    list.querySelectorAll(".invalid").forEach((li) => li.classList.remove("invalid"));

    const a = attending();
    if (!a) return showError("Bitte sagt uns, ob ihr kommt.");

    const guests = [];
    for (const [i, li] of [...list.children].entries()) {
      const name = li.querySelector(".guest-name").value.trim();
      if (!name) return showError(`Bitte gib den Namen von Person ${i + 1} an.`, li);
      const meal = li.querySelector(".guest-meal input[type=radio]:checked")?.value;
      if (a === "yes" && !meal) return showError(`Bitte wähle das Essen für ${name}.`, li);
      guests.push({ name, child: li.querySelector(".guest-child").checked, meal: a === "yes" ? meal : null });
    }

    const fd = new FormData(form);
    const payload = { attending: a, guests, message: fd.get("message"), website: fd.get("website") };

    button.disabled = true;
    button.textContent = "Wird gesendet …";
    try {
      const res = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error || "Etwas ist schiefgelaufen.");

      const firsts = guests.map((g) => g.name.split(/\s+/)[0]);
      const names = firsts.length > 1 ? firsts.slice(0, -1).join(", ") + " und " + firsts.at(-1) : firsts[0];
      const plural = guests.length > 1;
      if (a === "yes") {
        thanksTitle.textContent = `Juhu, ${names}!`;
        thanksText.textContent = plural
          ? "Wir freuen uns sehr, dass ihr dabei seid. Bis bald!"
          : "Wir freuen uns sehr, dass du dabei bist. Bis bald!";
      } else {
        thanksTitle.textContent = `Danke, ${names}!`;
        thanksText.textContent = plural
          ? "Schade, dass ihr nicht kommen könnt. Wir denken an euch!"
          : "Schade, dass du nicht kommen kannst. Wir denken an dich!";
      }
      form.hidden = true;
      thanks.hidden = false;
      thanks.scrollIntoView({ behavior: "smooth", block: "center" });
    } catch (err) {
      showError(err.message + " Bitte versucht es noch einmal.");
    } finally {
      button.disabled = false;
      button.textContent = "Antwort senden";
    }
  });

  document.getElementById("again").addEventListener("click", () => {
    form.reset();
    list.innerHTML = "";
    guestsField.hidden = messageField.hidden = button.hidden = true;
    thanks.hidden = true;
    form.hidden = false;
    form.scrollIntoView({ behavior: "smooth", block: "start" });
  });
})();
