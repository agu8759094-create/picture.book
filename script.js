// 表紙＝cover.png、1ページ目〜30ページ目＝1.png〜30.png
const COVER_IMAGE = "cover.png";
const PAGE_IMAGES = Array.from({ length: 30 }, (_, i) => `${i + 1}.png`);
const IMAGE_LIST = [COVER_IMAGE, ...PAGE_IMAGES];

// ページ番号（1〜30）ごとの初期文章マップ（書かなかったページは自動文章になる）
const INITIAL_PAGE_TEXTS = {
  1: "もんたの暮らす「わんわんランド」には、大きな公園。ふかふかの芝生。おいしいごはん。たくさんのおもちゃ",
  2: "みんなが楽しく暮らしていました。",
  3: "……でも。困ったことがありました。「広場が、よごれてる！」　「お水がたりないよ！」　「だれか、なんとかしてよー！」犬たちは、みんな困っていました。",
  4:"でも、「だれが決めるの？」「どうやって決めるの？」だれも知りません。",
  5:"そんなある日。「ハックション！」もんたは、大きなくしゃみをしました。",
  6:"すると……ピカーーーーッ！「わわわわわ！」もんたの体が、光につつまれました。",
  7:"ぐるぐるぐる……そして、",
  8:"ドスン！",
  9:"目を開けると、そこは知らない場所でした。",
  10:"そして遠くには…「わあ！」東京タワー！もんたは、東京の港区にワープしてきてしまったのです。",
  11:"歩くと、きれいな公園を見つけました。子どもたちが遊んでいます。ベンチもあります。木もあります。道もきれいです。",
  12:"「どうして、このまちはこんなにきれいなんだろう？」",
  13:"もんたは不思議に思いました。",
  14:"すると、まちのために働く人たちを見かけました。もんたはびっくりしました。「わん！」",
  15:"まちには、みんなの暮らしを支えるために働いている人がいるんだ！",
  16:"さらにもんたは、港区役所へ行きました。「区役所は、まちの人たちのために、いろいろな仕事をしているんだよ。」",
  17:"もんたは耳をピンッと立てました。「わん……！」そして、ひらめきました。」",
  18:"「これを、わんわんランドでもやったらいいんじゃない？",
  19:"「人間のまちではね、みんなのためにまちをよくする仕事をしている人たちがいるんだよ！」もんたが言うと、犬たちは集まりました。  「へえ！」　「どんな仕事？」　「だれが決めるの？」もんたは言いました。「みんなで話して、みんなで決めるんだって！」",
  20:"ところが、一匹の犬が言いました。「じゃあ、一番大きな犬が決めればいいじゃん。」「いやいや、一番速い犬だよ！」「ぼくは声が大きいから、ぼくが決める！」",
  21:"みんなが好き勝手に話し始めました。もんたは困ってしまいました。",
  22:"そこでもんたは言いました。「だったら、みんなの代表を選ぼう！」「みんなの話を聞いて、みんなのために考えてくれる犬を選ぶんだよ。」,",
  23:"犬たちは目を丸くしました。「それが……選挙！」",
  24:"わんわんランドで、はじめての選挙が始まりました。手を挙げたのは「もっと遊べるところを増やします」エリー。「公園をきれいにします」チーズ。",
  25:"そして……「ぼくも出ます！」「みんなが来たいと思えるような街を作ります」もんたも立候補しました。",
  26:"選挙の日。犬たちは一匹ずつ、選び、投票しました。「この犬なら、みんなのために考えてくれそう。」「この犬なら、公園をきれいにしてくれそう。」「この犬なら、小さい犬の話も聞いてくれそう。」一票。また一票。",
  27:"そして……「結果を発表します！」ドキドキ。「一番票を集めたのは……」"

  // 必要なページだけ増やせる！
};

function createDefaultSpreads() {
  const list = [
    {
      isCover: true,
      leftImg: null,
      leftText: "",
      leftStamps: [],
      rightImg: COVER_IMAGE,
      rightText: "絵本のタイトルを入力してください", // ← 表紙の初期文章
      rightStamps: [ ]
    }
  ];

  for (let s = 0; s < 15; s++) {
    const leftPageNum = s * 2 + 1;   // 1, 3, 5, ..., 29
    const rightPageNum = s * 2 + 2;  // 2, 4, 6, ..., 30
    list.push({
      isCover: false,
      leftImg: `${leftPageNum}.png`,
      leftText: INITIAL_PAGE_TEXTS[leftPageNum] ?? `${leftPageNum}ページ目のおはなしが入ります。`,
      leftStamps: [],
      rightImg: `${rightPageNum}.png`,
      rightText: INITIAL_PAGE_TEXTS[rightPageNum] ?? `${rightPageNum}ページ目のおはなしが入ります。`,
      rightStamps: []
    });
  }

  return list;
}

const STORAGE_KEY = "picture_book_simulator_30p_v3";
let state = loadState();
let isFlipping = false;
let editingSide = null;
let selectedStamp = null; // { side: 'left'|'right', id: string }
let suppressNextPageClick = false; // ドラッグ直後の誤クリック防止フラグ

const leftTextInput = document.getElementById("leftTextInput");
const rightTextInput = document.getElementById("rightTextInput");
const bookWrapperEl = document.getElementById("bookWrapper");
const bookSpreadEl = document.getElementById("bookSpread");
const textBoxesRowEl = document.getElementById("textBoxesRow");
const stampEditorPanel = document.getElementById("stampEditorPanel");
const stampTextInput = document.getElementById("stampTextInput");
const stampStyleSelect = document.getElementById("stampStyleSelect");

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        currentSpreadIndex: 0,
        fitMode: "cover",
        spreads: createDefaultSpreads()
      };
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.spreads) || parsed.spreads.length !== 16) {
      throw new Error("Invalid spread count");
    }
    return {
      currentSpreadIndex: Number.isInteger(parsed.currentSpreadIndex) ? parsed.currentSpreadIndex : 0,
      fitMode: parsed.fitMode === "contain" ? "contain" : "cover",
      spreads: parsed.spreads
    };
  } catch (e) {
    return {
      currentSpreadIndex: 0,
      fitMode: "cover",
      spreads: createDefaultSpreads()
    };
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

leftTextInput.addEventListener("input", () => {
  const cur = state.spreads[state.currentSpreadIndex];
  if (!cur.isCover) {
    cur.leftText = leftTextInput.value;
  }
  saveState();
});

rightTextInput.addEventListener("input", () => {
  const cur = state.spreads[state.currentSpreadIndex];
  cur.rightText = rightTextInput.value;
  saveState();
});

function setFitMode(mode) {
  state.fitMode = mode;
  if (mode === "contain") {
    bookWrapperEl.classList.add("fit-contain");
    document.getElementById("btnContain").classList.add("active");
    document.getElementById("btnCover").classList.remove("active");
  } else {
    bookWrapperEl.classList.remove("fit-contain");
    document.getElementById("btnCover").classList.add("active");
    document.getElementById("btnContain").classList.remove("active");
  }
  saveState();
}

function createPageContentElement(imgName) {
  const wrapper = document.createElement("div");
  wrapper.style.width = "100%";
  wrapper.style.height = "100%";
  wrapper.style.display = "flex";
  wrapper.style.alignItems = "center";
  wrapper.style.justifyContent = "center";

  const img = document.createElement("img");
  img.src = imgName;
  img.alt = imgName;

  img.onerror = () => {
    wrapper.innerHTML = `
      <div class="placeholder-box">
        <div class="file-badge">${imgName}</div>
        <span>A4横向き枠（297×210mm比率）<br>同じフォルダに置くと表示されます</span>
      </div>
    `;
  };

  wrapper.appendChild(img);
  return wrapper;
}

function renderPageImage(containerId, imgName) {
  const container = document.getElementById(containerId);
  container.innerHTML = "";
  if (!imgName) return;
  container.appendChild(createPageContentElement(imgName));
}

// ▼▼▼ セリフスタンプ描画＆ドラッグ移動 ▼▼▼
function renderStamps(side) {
  const cur = state.spreads[state.currentSpreadIndex];
  const stamps = side === "left" ? cur.leftStamps : cur.rightStamps;
  const layer = document.getElementById(side === "left" ? "leftStampsLayer" : "rightStampsLayer");
  layer.innerHTML = "";

  stamps.forEach((stamp) => {
    const el = document.createElement("div");
    el.className = `serif-stamp style-${stamp.style || "speech"}`;
    if (selectedStamp && selectedStamp.side === side && selectedStamp.id === stamp.id) {
      el.classList.add("selected");
    }
    el.style.left = `${stamp.x}%`;
    el.style.top = `${stamp.y}%`;
    el.textContent = stamp.text;

    let startX = 0;
    let startY = 0;
    let movedDistance = 0;
    let hasDragged = false;

    el.addEventListener("pointerdown", (e) => {
      if (e.button !== 0 && e.pointerType === "mouse") return;
      e.stopPropagation();

      startX = e.clientX;
      startY = e.clientY;
      movedDistance = 0;
      hasDragged = false;

      el.setPointerCapture(e.pointerId);
      const rect = layer.getBoundingClientRect();

      const onPointerMove = (moveEvent) => {
        const dx = moveEvent.clientX - startX;
        const dy = moveEvent.clientY - startY;
        movedDistance = Math.hypot(dx, dy);

        if (movedDistance >= 6 && !hasDragged) {
          hasDragged = true;
          el.classList.add("dragging");
          selectStamp(side, stamp.id);
        }

        if (hasDragged) {
          const xPct = ((moveEvent.clientX - rect.left) / rect.width) * 100;
          const yPct = ((moveEvent.clientY - rect.top) / rect.height) * 100;
          stamp.x = Math.max(8, Math.min(92, xPct));
          stamp.y = Math.max(10, Math.min(90, yPct));
          el.style.left = `${stamp.x}%`;
          el.style.top = `${stamp.y}%`;
        }
      };

      const onPointerUp = (upEvent) => {
        if (el.hasPointerCapture(upEvent.pointerId)) {
          el.releasePointerCapture(upEvent.pointerId);
        }
        el.removeEventListener("pointermove", onPointerMove);
        el.removeEventListener("pointerup", onPointerUp);
        el.removeEventListener("pointercancel", onPointerUp);
        el.classList.remove("dragging");

        suppressNextPageClick = true;
        setTimeout(() => {
          suppressNextPageClick = false;
        }, 80);

        if (hasDragged) {
          saveState();
        } else {
          selectStamp(side, stamp.id);
        }
      };

      el.addEventListener("pointermove", onPointerMove);
      el.addEventListener("pointerup", onPointerUp);
      el.addEventListener("pointercancel", onPointerUp);
    });

    el.addEventListener("click", (e) => {
      e.stopPropagation();
    });

    layer.appendChild(el);
  });
}

function addStamp(side) {
  const cur = state.spreads[state.currentSpreadIndex];
  if (side === "left" && cur.isCover) {
    alert("表紙の左側は見返しです。右側の表紙（②）にセリフを追加してください！");
    return;
  }
  const targetList = side === "left" ? cur.leftStamps : cur.rightStamps;
  const newStamp = {
    id: `stamp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    text: "セリフを入力",
    x: 50,
    y: 50,
    style: "speech"
  };
  targetList.push(newStamp);
  saveState();
  renderStamps(side);
  selectStamp(side, newStamp.id);
  stampTextInput.focus();
  stampTextInput.select();
}

function selectStamp(side, id) {
  selectedStamp = { side, id };
  renderStamps("left");
  renderStamps("right");

  const cur = state.spreads[state.currentSpreadIndex];
  const list = side === "left" ? cur.leftStamps : cur.rightStamps;
  const stamp = list.find((s) => s.id === id);
  if (!stamp) return;

  stampEditorPanel.style.display = "flex";
  stampTextInput.value = stamp.text;
  stampStyleSelect.value = stamp.style || "speech";
}

function deselectStamp() {
  selectedStamp = null;
  stampEditorPanel.style.display = "none";
  renderStamps("left");
  renderStamps("right");
}

stampTextInput.addEventListener("input", () => {
  if (!selectedStamp) return;
  const cur = state.spreads[state.currentSpreadIndex];
  const list = selectedStamp.side === "left" ? cur.leftStamps : cur.rightStamps;
  const stamp = list.find((s) => s.id === selectedStamp.id);
  if (stamp) {
    stamp.text = stampTextInput.value;
    saveState();
    renderStamps(selectedStamp.side);
  }
});

stampStyleSelect.addEventListener("change", () => {
  if (!selectedStamp) return;
  const cur = state.spreads[state.currentSpreadIndex];
  const list = selectedStamp.side === "left" ? cur.leftStamps : cur.rightStamps;
  const stamp = list.find((s) => s.id === selectedStamp.id);
  if (stamp) {
    stamp.style = stampStyleSelect.value;
    saveState();
    renderStamps(selectedStamp.side);
  }
});

function deleteSelectedStamp() {
  if (!selectedStamp) return;
  const cur = state.spreads[state.currentSpreadIndex];
  const key = selectedStamp.side === "left" ? "leftStamps" : "rightStamps";
  cur[key] = cur[key].filter((s) => s.id !== selectedStamp.id);
  saveState();
  deselectStamp();
}

function clearCurrentStamps() {
  const cur = state.spreads[state.currentSpreadIndex];
  if (cur.leftStamps.length === 0 && cur.rightStamps.length === 0) return;
  if (confirm("この見開きのセリフスタンプをすべて削除しますか？")) {
    cur.leftStamps = [];
    cur.rightStamps = [];
    saveState();
    deselectStamp();
  }
}

// ▼▼▼ 画面全体の描画更新 ▼▼▼
function renderSpread() {
  const idx = state.currentSpreadIndex;
  const data = state.spreads[idx];
  const leftContainer = document.getElementById("leftImageContainer");

  if (data.isCover) {
    bookWrapperEl.classList.add("is-cover-spread");
    document.getElementById("leftPageLabel").textContent = "見返し";
    document.getElementById("rightPageLabel").textContent = "② 表紙（cover.png）";

    leftContainer.innerHTML = `
      <div class="cover-back-plate">
        <div class="cover-badge">COVER / 全30ページ</div>
        <p>右側の表紙イラストをクリックして画像を変更できます。<br>「次の見開き ▶」で1〜2ページ目へ進みます。</p>
      </div>
    `;
    renderPageImage("rightImageContainer", data.rightImg);

    leftTextInput.value = "";
    leftTextInput.disabled = true;
    leftTextInput.placeholder = "表紙の左側は見返しです";
    document.getElementById("leftImageNameDisplay").textContent = "—";
    document.getElementById("rightTextLabel").textContent = "4（表紙のタイトル・紹介文）";
    rightTextInput.value = data.rightText;
    document.getElementById("rightImageNameDisplay").textContent = data.rightImg;

    document.getElementById("spreadIndicator").textContent = "表紙 / 全30ページ（15見開き）";
  } else {
    bookWrapperEl.classList.remove("is-cover-spread");
    const leftPageNum = (idx - 1) * 2 + 1;
    const rightPageNum = (idx - 1) * 2 + 2;

    document.getElementById("leftPageLabel").textContent = `① ${leftPageNum}ページ目`;
    document.getElementById("rightPageLabel").textContent = `② ${rightPageNum}ページ目`;

    renderPageImage("leftImageContainer", data.leftImg);
    renderPageImage("rightImageContainer", data.rightImg);

    leftTextInput.disabled = false;
    leftTextInput.placeholder = "ここに左ページのお話を入力してください...";
    document.getElementById("leftTextLabel").textContent = `3（${leftPageNum}ページ目の文章）`;
    document.getElementById("rightTextLabel").textContent = `4（${rightPageNum}ページ目の文章）`;
    leftTextInput.value = data.leftText;
    rightTextInput.value = data.rightText;
    document.getElementById("leftImageNameDisplay").textContent = data.leftImg;
    document.getElementById("rightImageNameDisplay").textContent = data.rightImg;

    document.getElementById("spreadIndicator").textContent =
      `見開き ${idx} / 15（${leftPageNum}〜${rightPageNum} / 全30ページ）`;
  }

  renderStamps("left");
  renderStamps("right");

  document.getElementById("prevBtn").disabled = idx === 0;
  document.getElementById("nextBtn").disabled = idx === state.spreads.length - 1;

  renderDots();
  saveState();
}

function renderDots() {
  const dotsContainer = document.getElementById("dotsContainer");
  dotsContainer.innerHTML = "";
  state.spreads.forEach((sp, idx) => {
    const dot = document.createElement("div");
    dot.className = "dot" + (sp.isCover ? " cover-dot" : "") + (idx === state.currentSpreadIndex ? " active" : "");
    dot.title = sp.isCover ? "表紙" : `見開き ${idx}`;
    dot.onclick = () => goToSpread(idx);
    dotsContainer.appendChild(dot);
  });
}

function changeSpread(direction) {
  const nextIdx = state.currentSpreadIndex + direction;
  if (nextIdx >= 0 && nextIdx < state.spreads.length) {
    goToSpread(nextIdx);
  }
}

// ▼▼▼ 3D ページめくりアニメーション ▼▼▼
function goToSpread(targetIndex) {
  if (isFlipping || targetIndex === state.currentSpreadIndex) return;
  isFlipping = true;
  deselectStamp();

  const isNext = targetIndex > state.currentSpreadIndex;
  const oldData = state.spreads[state.currentSpreadIndex];
  const newData = state.spreads[targetIndex];

  const flipSheet = document.createElement("div");
  flipSheet.className = "flip-sheet " + (isNext ? "flip-next" : "flip-prev");

  const frontFace = document.createElement("div");
  frontFace.className = "flip-face flip-front";
  const frontImgName = isNext ? oldData.rightImg : oldData.leftImg;
  if (frontImgName) {
    frontFace.appendChild(createPageContentElement(frontImgName));
  } else {
    frontFace.style.background = "#f6eadc";
  }
  const frontShadow = document.createElement("div");
  frontShadow.className = "flip-shadow";
  frontFace.appendChild(frontShadow);

  const backFace = document.createElement("div");
  backFace.className = "flip-face flip-back";
  const backImgName = isNext ? newData.leftImg : newData.rightImg;
  if (backImgName) {
    backFace.appendChild(createPageContentElement(backImgName));
  } else {
    backFace.style.background = "#f6eadc";
  }
  const backShadow = document.createElement("div");
  backShadow.className = "flip-shadow";
  backFace.appendChild(backShadow);

  flipSheet.appendChild(frontFace);
  flipSheet.appendChild(backFace);
  bookSpreadEl.appendChild(flipSheet);

  if (isNext && newData.rightImg) {
    renderPageImage("rightImageContainer", newData.rightImg);
  } else if (!isNext && newData.leftImg) {
    renderPageImage("leftImageContainer", newData.leftImg);
  }

  textBoxesRowEl.classList.add("text-fading");

  setTimeout(() => {
    state.currentSpreadIndex = targetIndex;
    renderSpread();
    flipSheet.remove();
    textBoxesRowEl.classList.remove("text-fading");
    isFlipping = false;
  }, 620);
}

// ▼▼▼ ページクリック＆画像選択モーダル ▼▼▼
function handlePageClick(side, event) {
  if (isFlipping || suppressNextPageClick) return;
  if (event.target.closest(".serif-stamp")) return;

  const cur = state.spreads[state.currentSpreadIndex];
  if (side === "left" && cur.isCover) return;

  if (selectedStamp) {
    deselectStamp();
    return;
  }

  openImageModal(side);
}

function openImageModal(side) {
  editingSide = side;
  const cur = state.spreads[state.currentSpreadIndex];
  const currentImg = side === "left" ? cur.leftImg : cur.rightImg;

  const pageLabel = cur.isCover
    ? "② 表紙（A4横）"
    : side === "left"
      ? `① ${(state.currentSpreadIndex - 1) * 2 + 1}ページ目（A4横）`
      : `② ${(state.currentSpreadIndex - 1) * 2 + 2}ページ目（A4横）`;

  document.getElementById("modalTitle").textContent = `${pageLabel} に配置する画像を選択（全31枚）`;

  const grid = document.getElementById("imageGrid");
  grid.innerHTML = "";

  IMAGE_LIST.forEach((imgName) => {
    const item = document.createElement("div");
    item.className = "image-option" + (imgName === currentImg ? " selected" : "");
    item.onclick = () => selectImage(imgName);

    item.innerHTML = `
      <div class="image-option-thumb">
        <img src="${imgName}" alt="${imgName}" onerror="this.parentElement.textContent='No Image'">
      </div>
      <span>${imgName}</span>
    `;
    grid.appendChild(item);
  });

  document.getElementById("imageModal").classList.add("open");
}

function selectImage(imgName) {
  const cur = state.spreads[state.currentSpreadIndex];
  if (editingSide === "left") {
    cur.leftImg = imgName;
  } else if (editingSide === "right") {
    cur.rightImg = imgName;
  }
  saveState();
  renderSpread();
  closeImageModal();
}

function closeImageModal() {
  document.getElementById("imageModal").classList.remove("open");
  editingSide = null;
}

function closeModalOnBg(event) {
  if (event.target.id === "imageModal") {
    closeImageModal();
  }
}

function resetAllData() {
  if (confirm("保存されている画像配置・文章・セリフスタンプをすべて初期状態に戻しますか？")) {
    localStorage.removeItem(STORAGE_KEY);
    state = {
      currentSpreadIndex: 0,
      fitMode: "cover",
      spreads: createDefaultSpreads()
    };
    deselectStamp();
    setFitMode("cover");
    renderSpread();
  }
}

// 初期化
setFitMode(state.fitMode);
renderSpread();