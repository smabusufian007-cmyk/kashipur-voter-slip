/* =========================================================================
   কাশীপুর ইউনিয়ন ভোটার স্লিপ অ্যাপ
   -------------------------------------------------------------------
   প্রার্থী/এলাকা বদলাতে চাইলে নিচের CONFIG অবজেক্টটা বদলালেই হবে।
   অন্য কোথাও কোড স্পর্শ করার দরকার নেই।
   ========================================================================= */
const CONFIG = {
  areaName: "কাশীপুর ইউনিয়ন",          // স্প্ল্যাশ স্ক্রিনে এলাকার নাম
  candidateName: "অ্যাডভোকেট আক্তার হোসেন", // প্রার্থীর নাম
  candidateTag: "১১ দলীয় জোট মনোনীত পদপ্রার্থী", // প্রার্থীর পরিচয়/স্লোগান লাইন
  candidatePhoto: "assets/candidate.jpg",  // প্রার্থীর ছবি (এই ফোল্ডারেই রাখবেন)
  poweredBy: "INNOVA IT",                  // নিচে "Powered by" এর পরে যা দেখাবে
  slipSlogan: "নির্বাচনের দিন অবশ্যই ভোট কেন্দ্রে গিয়ে ভোট দিন।", // স্লিপের নিচে স্লোগান
  whatsappNumber: "",                       // ফাঁকা রাখলে হোয়াটসঅ্যাপ লিংক দেখাবে না
};

// ক্যান্ডিডেট তথ্য স্ক্রিনে বসানো
document.getElementById("splashArea").textContent = CONFIG.areaName;
document.getElementById("splashName").textContent = CONFIG.candidateName;
document.getElementById("splashTag").textContent = CONFIG.candidateTag;
document.getElementById("splashPhoto").src = CONFIG.candidatePhoto;
document.getElementById("poweredBy").textContent = CONFIG.poweredBy;
document.getElementById("searchTitle").textContent = CONFIG.areaName + "র ভোটার খুঁজুন";
document.getElementById("slipCandName").textContent = CONFIG.candidateName;
document.getElementById("slipCandTag").textContent = CONFIG.candidateTag;
document.getElementById("slipPhoto").src = CONFIG.candidatePhoto;
document.getElementById("slipSlogan").textContent = CONFIG.slipSlogan;

/* ---------------------------------------------------------------------
   স্ক্রিন নেভিগেশন
--------------------------------------------------------------------- */
function showScreen(id) {
  document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
  document.getElementById(id).classList.add("active");
  window.scrollTo(0, 0);
}
document.getElementById("goSearchBtn").addEventListener("click", () => showScreen("screen-search"));
document.querySelectorAll(".back-btn").forEach((b) => {
  b.addEventListener("click", () => showScreen(b.dataset.back));
});

/* ---------------------------------------------------------------------
   ওয়ার্ড অনুযায়ী ডেটা লোড (lazy-load, প্রয়োজন হলেই ফাইল আনে)
--------------------------------------------------------------------- */
const wardCache = {}; // {"1": [...voters], "2": [...]}

async function loadWard(wardNo) {
  if (wardCache[wardNo]) return wardCache[wardNo];
  const res = await fetch(`data/ward_${wardNo}.json`);
  if (!res.ok) throw new Error("ডেটা লোড করা যায়নি");
  const data = await res.json();
  wardCache[wardNo] = data;
  return data;
}

/* ---------------------------------------------------------------------
   সার্চ
--------------------------------------------------------------------- */
function norm(s) {
  return (s || "").toString().trim().toLowerCase();
}

document.getElementById("doSearchBtn").addEventListener("click", async () => {
  const ward = document.getElementById("wardSelect").value;
  const name = norm(document.getElementById("qName").value);
  const father = norm(document.getElementById("qFather").value);
  const mother = norm(document.getElementById("qMother").value);
  const dob = norm(document.getElementById("qDob").value);
  const msg = document.getElementById("searchMsg");
  msg.textContent = "";

  if (!ward) {
    msg.textContent = "আগে ওয়ার্ড নির্বাচন করুন।";
    return;
  }
  if (!name && !father && !mother && !dob) {
    msg.textContent = "নাম, পিতা/মাতার নাম বা জন্ম তারিখের অন্তত একটা লিখুন।";
    return;
  }

  msg.textContent = "খুঁজছি...";
  let voters;
  try {
    voters = await loadWard(ward);
  } catch (e) {
    msg.textContent = "ডেটা লোড করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।";
    return;
  }

  const results = voters.filter((v) => {
    if (name && !norm(v.n).includes(name)) return false;
    if (father && !norm(v.f).includes(father)) return false;
    if (mother && !norm(v.m).includes(mother)) return false;
    if (dob && !norm(v.d).includes(dob)) return false;
    return true;
  }).slice(0, 100); // পারফরম্যান্সের জন্য সর্বোচ্চ ১০০টা দেখানো হয়

  msg.textContent = results.length ? "" : "কোনো ভোটার পাওয়া যায়নি, তথ্য আবার চেক করুন।";
  renderResults(results, ward);
  if (results.length) showScreen("screen-results");
});

function renderResults(results, ward) {
  const box = document.getElementById("resultsList");
  box.innerHTML = "";
  if (!results.length) {
    box.innerHTML = '<div class="no-result">কোনো ভোটার পাওয়া যায়নি।</div>';
    return;
  }
  results.forEach((v) => {
    const card = document.createElement("div");
    card.className = "result-card";
    const warn = v.q
      ? '<div class="qa-warning">⚠️ এই এন্ট্রির তথ্য OCR দিয়ে বের করা, মূল তালিকায় একবার মিলিয়ে দেখুন</div>'
      : "";
    card.innerHTML = `
      <div class="result-name">${v.n}</div>
      <div class="result-voterno">ভোটার নং: ${v.v}</div>
      <div class="result-sub">
        <b>পিতা:</b> ${v.f || "—"}<br>
        <b>মাতা:</b> ${v.m || "—"}<br>
        <b>জন্ম তারিখ:</b> ${v.d || "—"}<br>
        <b>ওয়ার্ড:</b> ${ward} নং &nbsp; <b>এরিয়া:</b> ${v.an || "—"}
      </div>
      ${warn}`;
    card.addEventListener("click", () => openSlip(v, ward));
    box.appendChild(card);
  });
}

/* ---------------------------------------------------------------------
   ভোটার স্লিপ স্ক্রিন
--------------------------------------------------------------------- */
let currentVoter = null;
function openSlip(v, ward) {
  currentVoter = { ...v, ward };
  document.getElementById("slipName").textContent = v.n;
  document.getElementById("slipVoterNo").textContent = v.v || "—";
  document.getElementById("slipFather").textContent = v.f || "—";
  document.getElementById("slipMother").textContent = v.m || "—";
  document.getElementById("slipDob").textContent = v.d || "—";
  document.getElementById("slipWard").textContent = ward;
  document.getElementById("slipArea").textContent = v.an || "—";
  document.getElementById("slipAddr").textContent = v.a || "—";
  const warnBox = document.getElementById("slipQaWarning");
  warnBox.style.display = v.q ? "block" : "none";
  showScreen("screen-slip");
}

/* ---- প্রিন্ট (প্রার্থী সহ) ---- */
document.getElementById("printWithBtn").addEventListener("click", () => {
  document.getElementById("slipCard").closest("body") || null;
  document.body.classList.remove("no-print-candidate");
  window.print();
});

/* ---- প্রিন্ট (প্রার্থী ছাড়া, শুধু স্লিপ) ---- */
document.getElementById("printOnlyBtn").addEventListener("click", () => {
  document.body.classList.add("no-print-candidate");
  window.print();
  setTimeout(() => document.body.classList.remove("no-print-candidate"), 500);
});

/* ---- শেয়ার (ছবি) : ক্যানভাসে স্লিপ এঁকে ছবি হিসেবে শেয়ার/ডাউনলোড ---- */
document.getElementById("shareImgBtn").addEventListener("click", async () => {
  if (!currentVoter) return;
  const blob = await renderSlipToImage(currentVoter);
  const file = new File([blob], "voter-slip.png", { type: "image/png" });

  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: "ভোটার স্লিপ", text: currentVoter.n });
      return;
    } catch (e) { /* ব্যবহারকারী বাতিল করলে নিচের ডাউনলোডে চলে যাবে */ }
  }
  // ফলব্যাক: ছবি ডাউনলোড করুন
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `voter-slip-${currentVoter.v || "slip"}.png`;
  a.click();
  URL.revokeObjectURL(url);
});

async function renderSlipToImage(v) {
  await document.fonts.ready; // ফন্ট পুরোপুরি লোড না হওয়া পর্যন্ত অপেক্ষা, যাতে বাংলা না ভাঙে

  const W = 1000, H = 1350;
  const canvas = document.createElement("canvas");
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext("2d");

  // ব্যাকগ্রাউন্ড
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#0b4d3a";
  ctx.fillRect(0, 0, W, 170);

  // প্রার্থীর ছবি + নাম (হেডার)
  await new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      ctx.save();
      ctx.beginPath();
      ctx.arc(110, 85, 55, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(img, 55, 30, 110, 110);
      ctx.restore();
      resolve();
    };
    img.onerror = resolve;
    img.src = CONFIG.candidatePhoto;
  });

  ctx.fillStyle = "#ffffff";
  ctx.font = "700 34px 'Noto Sans Bengali'";
  ctx.fillText(CONFIG.candidateName, 190, 75);
  ctx.font = "400 22px 'Noto Sans Bengali'";
  ctx.fillText(CONFIG.candidateTag, 190, 112);

  // টাইটেল
  ctx.fillStyle = "#0b4d3a";
  ctx.font = "700 36px 'Noto Sans Bengali'";
  ctx.textAlign = "center";
  ctx.fillText("ভোটার তথ্য স্লিপ", W / 2, 230);
  ctx.textAlign = "left";
  ctx.strokeStyle = "#0b4d3a";
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(60, 255); ctx.lineTo(W - 60, 255); ctx.stroke();

  // তথ্য লাইনগুলো
  let y = 310;
  const lineGap = 58;
  ctx.font = "700 32px 'Noto Sans Bengali'";
  ctx.fillStyle = "#111111";
  wrapText(ctx, v.n, 60, y, W - 120, 40);
  y += lineGap;

  ctx.font = "700 26px 'Noto Sans Bengali'";
  ctx.fillStyle = "#c0392b";
  ctx.fillText(`ভোটার নং: ${v.v || "—"}`, 60, y);
  y += lineGap;

  ctx.font = "400 26px 'Noto Sans Bengali'";
  ctx.fillStyle = "#111111";
  const rows = [
    [`পিতা: ${v.f || "—"}`],
    [`মাতা: ${v.m || "—"}`],
    [`জন্ম তারিখ: ${v.d || "—"}`],
    [`ওয়ার্ড: ${v.ward} নং,  এরিয়া: ${v.an || "—"}`],
  ];
  rows.forEach(([line]) => {
    y = wrapText(ctx, line, 60, y, W - 120, 36);
    y += 18;
  });

  y += 10;
  y = wrapText(ctx, `ঠিকানা: ${v.a || "—"}`, 60, y, W - 120, 36);

  // নিচে স্লোগান
  ctx.textAlign = "center";
  ctx.font = "700 28px 'Noto Sans Bengali'";
  ctx.fillStyle = "#0b4d3a";
  wrapText(ctx, CONFIG.slipSlogan, W / 2, H - 90, W - 100, 38, true);

  return new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
}

// ক্যানভাসে লম্বা টেক্সট লাইন অনুযায়ী ভেঙে বাংলা লেখা - কোনো অংশ কাটা পড়বে না
function wrapText(ctx, text, x, y, maxWidth, lineHeight, centered = false) {
  const words = text.split(" ");
  let line = "";
  for (let i = 0; i < words.length; i++) {
    const test = line + words[i] + " ";
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line.trim(), x, y);
      line = words[i] + " ";
      y += lineHeight;
    } else {
      line = test;
    }
  }
  ctx.fillText(line.trim(), x, y);
  return y + lineHeight;
}
