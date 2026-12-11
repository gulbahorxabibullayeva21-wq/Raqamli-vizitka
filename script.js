document.addEventListener("DOMContentLoaded", () => {
  const DEFAULT_PROFILE = {
    name: "Xabibullayeva Gulbahor",
    role: "Muhandis-pedagog • Kompyuter grafikasi fani o'qituvchisi",
    city: "Andijon viloyati, Xonobod shahri",
    bio: "Veb-texnologiyalar, kompyuter grafikasi, 3D modellashtirish va ta'limda raqamli yechimlar bilan shug'ullanaman.",
    skills: ["HTML5 & CSS3", "JavaScript", "3D Modellashtirish", "Kompyuter Grafikasi"],
    phone: "+998 91 171 14 07",
    email: "gulbahorxabibullayeva21@gmail.com",
    link: "t.me/veb_vizitka_demo",
    github: "https://github.com",
    photo: ""
  };

  const KEY = "vizitka_ishlaydigan_v3";
  let profile = loadProfile();
  let draftPhoto = profile.photo || "";

  function loadProfile() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return { ...DEFAULT_PROFILE };
      return { ...DEFAULT_PROFILE, ...JSON.parse(raw) };
    } catch {
      return { ...DEFAULT_PROFILE };
    }
  }

  function saveProfile(data) {
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
    } catch {
      notify("Rasm hajmi katta bo'lishi mumkin, matnlar saqlandi.");
    }
  }

  function notify(msg) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.remove("hide");
    clearTimeout(notify.t);
    notify.t = setTimeout(() => toast.classList.add("hide"), 2200);
  }

  function initials(fullName) {
    const parts = (fullName || "").trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return "RV";
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }

  function safeUrl(value) {
    const clean = (value || "").trim();
    if (!clean) return "#";
    if (clean.startsWith("http://") || clean.startsWith("https://")) return clean;
    return "https://" + clean;
  }

  function drawQrPattern(text) {
    const canvas = document.getElementById("qrCanvas");
    const summary = document.getElementById("qrSummary");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const size = canvas.width;
    const cells = 21;
    const pad = 14;
    const cellSize = Math.floor((size - pad * 2) / cells);

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, size, size);

    let hash = 2166136261;
    for (let i = 0; i < text.length; i++) {
      hash ^= text.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }

    function drawFinder(ox, oy) {
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(ox, oy, cellSize * 7, cellSize * 7);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(ox + cellSize, oy + cellSize, cellSize * 5, cellSize * 5);
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(ox + cellSize * 2, oy + cellSize * 2, cellSize * 3, cellSize * 3);
    }

    drawFinder(pad, pad);
    drawFinder(pad + (cells - 7) * cellSize, pad);
    drawFinder(pad, pad + (cells - 7) * cellSize);

    ctx.fillStyle = "#0f172a";
    for (let r = 0; r < cells; r++) {
      for (let c = 0; c < cells; c++) {
        const inTopLeft = r < 8 && c < 8;
        const inTopRight = r < 8 && c >= cells - 8;
        const inBottomLeft = r >= cells - 8 && c < 8;
        if (inTopLeft || inTopRight || inBottomLeft) continue;

        const code = text.charCodeAt((r * cells + c) % text.length) || 37;
        const bit = ((hash >>> ((r + c) % 24)) + code + r * 7 + c * 13) % 2 === 0;
        if (bit) {
          ctx.fillRect(pad + c * cellSize, pad + r * cellSize, cellSize - 1, cellSize - 1);
        }
      }
    }

    if (summary) {
      summary.textContent = text;
    }
  }

  function renderUI() {
    document.getElementById("viewName").textContent = profile.name;
    document.getElementById("viewRole").textContent = profile.role;
    document.getElementById("viewCity").textContent = profile.city;
    document.getElementById("viewBio").textContent = profile.bio;
    document.getElementById("viewPhone").textContent = profile.phone;
    document.getElementById("viewEmail").textContent = profile.email;
    document.getElementById("viewLink").textContent = profile.link;

    document.getElementById("linkTg").href = safeUrl(profile.link);
    document.getElementById("linkGh").href = safeUrl(profile.github);

    const avText = document.getElementById("avatarText");
    const avPhoto = document.getElementById("avatarPhoto");
    if (profile.photo) {
      avPhoto.src = profile.photo;
      avPhoto.classList.remove("hide");
      avText.classList.add("hide");
    } else {
      avText.textContent = initials(profile.name);
      avText.classList.remove("hide");
      avPhoto.classList.add("hide");
    }

    const wrap = document.getElementById("skillsWrap");
    wrap.innerHTML = "";
    profile.skills.forEach((item) => {
      const el = document.createElement("span");
      el.className = "skill";
      el.textContent = item;
      wrap.appendChild(el);
    });

    const qrInfo = `${profile.name} | ${profile.phone} | ${profile.email} | ${profile.link}`;
    drawQrPattern(qrInfo);
  }

  function fillForm() {
    document.getElementById("inName").value = profile.name;
    document.getElementById("inRole").value = profile.role;
    document.getElementById("inCity").value = profile.city;
    document.getElementById("inBio").value = profile.bio;
    document.getElementById("inSkills").value = profile.skills.join(", ");
    document.getElementById("inPhone").value = profile.phone;
    document.getElementById("inEmail").value = profile.email;
    document.getElementById("inLink").value = profile.link;
    document.getElementById("inGithub").value = profile.github;
  }

  renderUI();
  fillForm();

  const btnEdit = document.getElementById("btnEdit");
  const editBox = document.getElementById("editBox");
  if (btnEdit && editBox) {
    btnEdit.addEventListener("click", () => {
      draftPhoto = profile.photo || "";
      fillForm();
      editBox.classList.toggle("hide");
      if (!editBox.classList.contains("hide")) {
        editBox.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  }

  const inPhoto = document.getElementById("inPhoto");
  if (inPhoto) {
    inPhoto.addEventListener("change", (event) => {
      const file = event.target.files && event.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        draftPhoto = String(reader.result || "");
        notify("Rasm tanlandi. Saqlashni bosing.");
      };
      reader.readAsDataURL(file);
    });
  }

  const btnRemovePhoto = document.getElementById("btnRemovePhoto");
  if (btnRemovePhoto) {
    btnRemovePhoto.addEventListener("click", () => {
      draftPhoto = "";
      profile.photo = "";
      saveProfile(profile);
      renderUI();
      notify("Rasm o'chirildi.");
    });
  }

  const editForm = document.getElementById("editForm");
  if (editForm) {
    editForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const parsedSkills = document
        .getElementById("inSkills")
        .value.split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      profile = {
        name: document.getElementById("inName").value.trim() || DEFAULT_PROFILE.name,
        role: document.getElementById("inRole").value.trim() || DEFAULT_PROFILE.role,
        city: document.getElementById("inCity").value.trim() || DEFAULT_PROFILE.city,
        bio: document.getElementById("inBio").value.trim() || DEFAULT_PROFILE.bio,
        skills: parsedSkills.length ? parsedSkills : DEFAULT_PROFILE.skills,
        phone: document.getElementById("inPhone").value.trim() || DEFAULT_PROFILE.phone,
        email: document.getElementById("inEmail").value.trim() || DEFAULT_PROFILE.email,
        link: document.getElementById("inLink").value.trim() || DEFAULT_PROFILE.link,
        github: document.getElementById("inGithub").value.trim() || DEFAULT_PROFILE.github,
        photo: draftPhoto
      };

      saveProfile(profile);
      renderUI();
      editBox.classList.add("hide");
      notify("Ma'lumotlar saqlandi!");
    });
  }

  const btnReset = document.getElementById("btnReset");
  if (btnReset) {
    btnReset.addEventListener("click", () => {
      profile = { ...DEFAULT_PROFILE };
      draftPhoto = "";
      saveProfile(profile);
      renderUI();
      fillForm();
      notify("Standart ma'lumotlar tiklandi.");
    });
  }

  document.querySelectorAll(".copy-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.getAttribute("data-target");
      const targetEl = document.getElementById(targetId);
      const text = targetEl ? targetEl.textContent : "";
      if (!text) return;

      const finishCopy = () => {
        btn.textContent = "Nusxalandi ✓";
        btn.classList.add("done");
        notify("Nusxalandi: " + text);
        setTimeout(() => {
          btn.textContent = "Nusxalash";
          btn.classList.remove("done");
        }, 1600);
      };

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(finishCopy).catch(() => {
          fallbackCopy(text, finishCopy);
        });
      } else {
        fallbackCopy(text, finishCopy);
      }
    });
  });

  function fallbackCopy(text, done) {
    const temp = document.createElement("textarea");
    temp.value = text;
    document.body.appendChild(temp);
    temp.select();
    document.execCommand("copy");
    document.body.removeChild(temp);
    done();
  }

  const btnShare = document.getElementById("btnShare");
  if (btnShare) {
    btnShare.addEventListener("click", () => {
      const info = `${profile.name} — ${profile.role}\nTel: ${profile.phone}\nEmail: ${profile.email}`;
      if (navigator.share) {
        navigator.share({ title: profile.name, text: info, url: location.href }).catch(() => {});
      } else {
        fallbackCopy(info, () => notify("Vizitka ma'lumoti nusxalandi!"));
      }
    });
  }

  const btnVcf = document.getElementById("btnVcf");
  if (btnVcf) {
    btnVcf.addEventListener("click", () => {
      const vcf = [
        "BEGIN:VCARD",
        "VERSION:3.0",
        `FN:${profile.name}`,
        `TITLE:${profile.role}`,
        `TEL:${profile.phone}`,
        `EMAIL:${profile.email}`,
        `ADR:;;${profile.city}`,
        `URL:${safeUrl(profile.link)}`,
        `NOTE:${profile.bio}`,
        "END:VCARD"
      ].join("\n");

      const blob = new Blob([vcf], { type: "text/vcard;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "vizitka.vcf";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      notify(".vcf kontakt fayli yuklandi.");
    });
  }

  const btnQr = document.getElementById("btnQr");
  const qrArea = document.getElementById("qrArea");
  if (btnQr && qrArea) {
    btnQr.addEventListener("click", () => {
      qrArea.classList.toggle("hide");
      const open = !qrArea.classList.contains("hide");
      btnQr.textContent = open ? "QR-kodni yashirish" : "QR-kodni ko'rsatish";
    });
  }

  const btnTheme = document.getElementById("btnTheme");
  if (btnTheme) {
    btnTheme.addEventListener("click", () => {
      const dark = document.body.classList.toggle("dark-mode");
      btnTheme.textContent = dark ? "Yorug' rejim" : "Qorong'i rejim";
    });
  }
});