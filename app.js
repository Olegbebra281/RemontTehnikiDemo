(function () {
  var C = window.CARD || {};
  var byId = function (id) { return document.getElementById(id); };
  var s = function (v) { return v == null ? "" : String(v); };

  function make(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = s(text);
    return node;
  }

  function setText(id, value) {
    var node = byId(id);
    if (!node) return;
    if (!value) { node.hidden = true; return; }
    node.textContent = s(value);
    node.hidden = false;
  }

  function soft(hex) {
    var m = /^#?([0-9a-f]{6})$/i.exec(s(hex));
    if (!m) return "";
    var n = parseInt(m[1], 16);
    return "rgba(" + (n >> 16 & 255) + "," + (n >> 8 & 255) + "," + (n & 255) + ",0.09)";
  }

  var phoneHref = C.phone ? "tel:" + s(C.phone).replace(/[^\d+]/g, "") : "";

  document.title = C.title || [C.name, C.job].filter(Boolean).join(", ");
  var meta = document.querySelector('meta[name="description"]');
  if (meta) meta.setAttribute("content", C.title || s(C.lead).slice(0, 160));
  if (C.accent) {
    document.documentElement.style.setProperty("--accent", C.accent);
    if (soft(C.accent)) document.documentElement.style.setProperty("--accent-soft", soft(C.accent));
  }

  if (C.avatar) byId("avatar").src = C.avatar;
  else byId("avatar").hidden = true;
  setText("name", C.name);
  setText("job", C.job);
  setText("city", C.city);
  setText("lead", C.lead);

  if (phoneHref) {
    byId("phoneBtn").href = phoneHref;
    byId("phoneBtn").textContent = C.phone;
    byId("barPhone").href = phoneHref;
    byId("barPhone").textContent = "Позвонить";
  } else {
    byId("phoneBtn").hidden = true;
    byId("barPhone").hidden = true;
  }

  var services = C.services || [];
  var list = byId("services");
  services.forEach(function (item) {
    var li = make("li");
    var left = make("div");
    left.appendChild(make("div", "pName", item.name));
    if (item.note) left.appendChild(make("div", "pNote", item.note));
    li.appendChild(left);
    li.appendChild(make("div", "pPrice", item.price));
    list.appendChild(li);
  });
  if (!services.length) byId("servicesBlock").hidden = true;
  setText("priceNote", C.priceNote);

  var select = byId("serviceSelect");
  if (services.length) {
    var first = make("option", null, "Выберите из списка");
    first.value = "";
    select.appendChild(first);
    services.forEach(function (item) {
      var opt = make("option", null, item.name);
      opt.value = item.name;
      select.appendChild(opt);
    });
    var other = make("option", null, "Другое");
    other.value = "Другое";
    select.appendChild(other);
  } else {
    byId("serviceLabel").hidden = true;
  }

  var photos = C.photos || [];
  var gallery = byId("photos");
  photos.forEach(function (item) {
    var fig = make("figure");
    var img = make("img");
    img.src = item.src;
    img.alt = item.caption || "Фото работы";
    img.loading = "lazy";
    fig.appendChild(img);
    if (item.caption) fig.appendChild(make("figcaption", null, item.caption));
    gallery.appendChild(fig);
  });
  if (!photos.length) byId("photosBlock").hidden = true;

  var steps = C.steps || [];
  var stepList = byId("steps");
  steps.forEach(function (item) {
    var li = make("li");
    var box = make("div");
    box.appendChild(make("div", "sTitle", item.title));
    if (item.text) box.appendChild(make("div", "sText", item.text));
    li.appendChild(box);
    stepList.appendChild(li);
  });
  if (!steps.length) byId("stepsBlock").hidden = true;

  var trust = C.trust || [];
  var trustList = byId("trust");
  trust.forEach(function (item) {
    trustList.appendChild(make("li", null, item));
  });
  if (!trust.length) trustList.hidden = true;

  var symptoms = C.symptoms || [];
  var chips = byId("symptoms");
  var symptomBox = byId("symptomResult");

  function pickSymptom(item, chip) {
    Array.prototype.forEach.call(chips.children, function (node) {
      node.classList.remove("active");
    });
    chip.classList.add("active");
    symptomBox.innerHTML = "";
    symptomBox.appendChild(make("div", "sName", item.service));
    symptomBox.appendChild(make("div", "sPrice", item.price));
    var link = make("a", "sLink", "Оставить заявку");
    link.href = "#form";
    link.addEventListener("click", function () {
      var select = byId("serviceSelect");
      for (var i = 0; i < select.options.length; i++) {
        if (select.options[i].value === item.service) {
          select.selectedIndex = i;
          break;
        }
      }
    });
    symptomBox.appendChild(link);
    symptomBox.classList.add("show");
  }

  symptoms.forEach(function (item) {
    var chip = make("button", "chip", item.symptom);
    chip.type = "button";
    chip.addEventListener("click", function () { pickSymptom(item, chip); });
    chips.appendChild(chip);
  });
  if (!symptoms.length) byId("symptomsBlock").hidden = true;

  var reviews = C.reviews || [];
  var reviewsBox = byId("reviews");
  reviews.forEach(function (item) {
    var card = make("div", "review");
    card.appendChild(make("p", "rText", item.text));
    card.appendChild(make("p", "rWho", [item.name, item.place].filter(Boolean).join(", ")));
    reviewsBox.appendChild(card);
  });
  if (!reviews.length) byId("reviewsBlock").hidden = true;

  var faq = C.faq || [];
  var faqBox = byId("faq");
  faq.forEach(function (item) {
    var details = document.createElement("details");
    details.appendChild(make("summary", null, item.q));
    details.appendChild(make("p", "a", item.a));
    faqBox.appendChild(details);
  });
  if (!faq.length) byId("faqBlock").hidden = true;

  if ("IntersectionObserver" in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    Array.prototype.forEach.call(document.querySelectorAll(".block"), function (block) {
      block.classList.add("reveal");
      observer.observe(block);
    });
  }

  setText("formTitle", C.formTitle || "Оставить заявку");
  setText("formNote", C.formNote);
  setText("footerNote", C.footerNote);
  setText("hours", C.hours);

  var contacts = byId("contacts");
  function addContact(href, text) {
    var a = make("a", "btn ghost", text);
    a.href = href;
    if (href.indexOf("http") === 0) { a.target = "_blank"; a.rel = "noopener"; }
    contacts.appendChild(a);
  }
  if (phoneHref) addContact(phoneHref, C.phone);
  if (C.whatsapp) addContact(C.whatsapp, "WhatsApp");
  if (C.telegram) addContact(C.telegram, "Telegram");
  if (!contacts.children.length) contacts.hidden = true;

  var form = byId("leadForm");
  var errBox = byId("formError");
  var okBox = byId("formOk");
  var button = byId("submitBtn");
  var phoneInput = form.elements.phone;
  var startedAt = Date.now();
  var busy = false;

  function maskPhone(value) {
    var d = s(value).replace(/\D/g, "");
    if (!d) return "";
    if (d[0] === "8") d = "7" + d.slice(1);
    if (d[0] !== "7") d = "7" + d;
    d = d.slice(0, 11);
    var out = "+7";
    if (d.length > 1) out += " (" + d.slice(1, 4);
    if (d.length >= 5) out += ") " + d.slice(4, 7);
    if (d.length >= 8) out += "-" + d.slice(7, 9);
    if (d.length >= 10) out += "-" + d.slice(9, 11);
    return out;
  }

  phoneInput.addEventListener("input", function () {
    phoneInput.value = maskPhone(phoneInput.value);
  });
  phoneInput.addEventListener("focus", function () {
    if (!phoneInput.value) phoneInput.value = "+7 ";
  });

  function fail(message) {
    okBox.textContent = "";
    errBox.textContent = message;
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (busy) return;
    errBox.textContent = "";
    okBox.textContent = "";

    var name = s(form.elements.name.value).trim();
    var phone = s(form.elements.phone.value).trim();
    var service = s(form.elements.service.value);
    var comment = s(form.elements.comment.value).trim();

    if (name.length < 2) { fail("Напишите, как к вам обращаться"); form.elements.name.focus(); return; }
    if (phone.replace(/\D/g, "").length < 11) { fail("Проверьте номер телефона"); phoneInput.focus(); return; }

    busy = true;
    button.disabled = true;
    button.textContent = "Отправляю";

    fetch(C.api || "/api/lead", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        site: s(C.site || C.name),
        name: name,
        phone: phone,
        service: service,
        comment: comment,
        page: location.href,
        website: s(form.elements.website.value),
        ms: Date.now() - startedAt
      })
    })
      .then(function (res) {
        return res.json().catch(function () { return {}; }).then(function (data) {
          if (!res.ok) throw new Error(data.error || "Не получилось отправить");
          return data;
        });
      })
      .then(function () {
        form.reset();
        form.hidden = true;
        okBox.textContent = "Заявка отправлена. " +
          (C.name ? C.name + " свяжется с вами" : "С вами свяжутся") +
          (C.phone ? ". Если срочно, позвоните: " + C.phone : "") + ".";
      })
      .catch(function () {
        fail("Не получилось отправить" + (C.phone ? ". Позвоните: " + C.phone : ". Попробуйте ещё раз."));
      })
      .then(function () {
        busy = false;
        button.disabled = false;
        button.textContent = C.formButton || "Отправить";
      });
  });
})();
