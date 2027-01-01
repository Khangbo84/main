let packs = [];
let series = [];
const MAX_SERIES = 3;
const config = {
  imgPath: "../banner/maps/",
  galleryPath: "../gallery/maps/",
  downloadPath: "../download/map/"
};

const grid = document.getElementById("grid");
const search = document.getElementById("search");
const seriesBox = document.getElementById("series");
const empty = document.getElementById("empty");
const popup = document.getElementById("popup");
const changelogSection = document.getElementById("popup-changelog-section");
const changelogVersion = document.getElementById("popup-changelog-version");
const changelogContent = document.getElementById("popup-changelog");

let currentCategory = "all";

/* ===== FETCH ===== */
Promise.all([
  fetch("../configuration/maps.json").then(r => r.json()),
  // series.json lỗi hoặc thiếu thì trang vẫn hiện card bình thường
  fetch("../configuration/series.json").then(r => r.json()).catch(e => { console.warn("series.json:", e); return []; })
]).then(([maps, seriesData]) => {
  packs = maps;
  series = seriesData;
  applyFilter();
});

/* ===== RENDER ===== */
function el(tag, className, text){
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function createCard(p, inSeries){
  const c = el("button", "card");
  const img = el("img");
  img.src = config.imgPath + p.image;
  img.alt = "";
  const body = el("span", "card-body");
  if (!inSeries) body.append(el("span", "type", p.type));
  body.append(el("strong", "card-title", p.title));
  if (inSeries) {
    body.append(el("span", "card-desc", p.desc), el("span", "card-version", p.version));
  }
  c.append(img, body);
  c.onclick = () => openPopup(p);
  return c;
}

// Trả về danh sách tên đã nằm trong series
function renderSeries(show){
  seriesBox.innerHTML = "";
  const used = new Set();
  if (!show) return used;

  for (const s of series) {
    if (seriesBox.children.length >= MAX_SERIES) break;
    const items = (s.items || []).map(name => {
      const found = packs.find(p => p.title === name);
      if (!found) console.warn("Không tìm thấy item trong maps.json:", name);
      return found;
    }).filter(Boolean);
    if (!items.length) continue;

    const section = el("section", "series");
    section.style.setProperty("--bg", `url("${new URL(config.imgPath + (s.image || items[0].image), location.href).href}")`);
    const row = el("div", "series-row");
    items.forEach(p => { used.add(p.title); row.append(createCard(p, true)); });
    section.append(el("h2", "", s.header), el("p", "", s.desc));
    if (items.length > 1) section.append(el("p", "swipe", "Swipe to see all parts >"));
    section.append(row);
    seriesBox.append(section);
  }
  return used;
}

/* ===== FILTER ===== */
function applyFilter(){
  const q = search.value.trim().toLowerCase();
  // Section series chỉ hiện ở All khi không tìm kiếm
  const used = renderSeries(currentCategory === "all" && !q);

  const list = packs.filter(p =>
    !used.has(p.title) &&
    p.title.toLowerCase().includes(q) &&
    (currentCategory === "all" || p.category === currentCategory)
  );

  grid.innerHTML = "";
  list.forEach(p => grid.append(createCard(p)));
  empty.hidden = list.length > 0 || used.size > 0;
}

search.addEventListener("input", applyFilter);

document.querySelectorAll(".category-filter button").forEach(btn => {
  btn.classList.add("btn");
  btn.onclick = () => {
    document.querySelectorAll(".category-filter button")
      .forEach(b => b.classList.remove("active"));

    btn.classList.add("active");
    currentCategory = btn.dataset.cat;
    applyFilter();
  };
});

function renderChangelog(changelog){
  changelogVersion.innerHTML = "";

  const entries = typeof changelog === "string"
    ? [["Current version", changelog]]
    : changelog && typeof changelog === "object" && !Array.isArray(changelog)
      ? Object.entries(changelog)
      : [];

  if (!entries.length) {
    changelogSection.hidden = true;
    changelogContent.textContent = "";
    return;
  }

  entries.forEach(([version]) => {
    const option = document.createElement("option");
    option.value = version;
    option.textContent = version;
    changelogVersion.appendChild(option);
  });

  const updateContent = () => {
    const selectedEntry = entries.find(([version]) => version === changelogVersion.value);
    changelogContent.textContent = selectedEntry ? selectedEntry[1] : "";
  };

  changelogVersion.onchange = updateContent;
  changelogVersion.value = entries[0][0];
  updateContent();
  changelogSection.hidden = false;
}

/* ===== POPUP ===== */
function openPopup(data) {
  document.body.classList.add("no-scroll"); //  khóa nền

  document.getElementById("popup-cover").src = config.imgPath + data.image;
  document.getElementById("popup-title").textContent = data.title;
  document.getElementById("popup-desc").textContent = data.desc || "";
  document.getElementById("popup-version").textContent = data.version || "";
  document.getElementById("popup-download").href = data.download ? config.downloadPath + data.download : "#";
  renderChangelog(data.changelog);

  const gallery = document.getElementById("popup-gallery");
  gallery.innerHTML = "";

  if (Array.isArray(data.gallery)) {
    data.gallery.forEach(src => {
      const imageSrc = config.galleryPath + src;
      const img = document.createElement("img");
      img.src = imageSrc;
      img.onclick = () => openImage(imageSrc);
      gallery.appendChild(img);
    });
  }

  popup.classList.remove("hidden");
}

function closePopup(){
  popup.classList.add("hidden");
  document.body.classList.remove("no-scroll"); //  mở lại scroll
}

popup.querySelector(".popup-close").onclick = closePopup;
popup.querySelector(".popup-overlay").onclick = closePopup;

/* ===== IMAGE ZOOM ===== */
const viewer = document.getElementById("imgViewer");
const viewerImg = document.getElementById("imgViewerSrc");

function openImage(src){
  viewerImg.src = src;
  viewer.classList.remove("hidden");
}

viewer.querySelector(".img-overlay").onclick = () => {
  viewer.classList.add("hidden");
};
