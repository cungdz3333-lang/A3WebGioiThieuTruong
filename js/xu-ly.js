// Menu trên điện thoại
const danhMuc = document.querySelector("#danh-muc");
const moDanhMuc = document.querySelector("#mo-danh-muc");
function doiMenu(nut, muc) {
  const dangMo = muc.classList.toggle("mo");
  nut.setAttribute("aria-expanded", dangMo);
}
moDanhMuc.onclick = function () {
  doiMenu(moDanhMuc, danhMuc);
};
for (const nut of danhMuc.querySelectorAll("button")) {
  nut.onclick = function () {
    doiMenu(nut, nut.parentElement);
  };
}
document.addEventListener("click", function (e) {
  if (danhMuc.classList.contains("mo") && (!e.target.closest("header") || e.target.closest("a"))) {
    doiMenu(moDanhMuc, danhMuc);
  }
});
// Vòng lặp chỉ số dùng chung cho ảnh và bài viết
function viTri(so, tong) {
  return (so + tong) % tong;
}
const giamChuyenDong = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const bia = document.querySelector("#trinh-chieu");
if (bia) {
  const anh = bia.querySelectorAll(".anh-bia");
  const vach = document.querySelectorAll("#vach button");
  let soAnh = 0;
  function doiAnh(so) {
    soAnh = viTri(so, anh.length);
    for (let i = 0; i < anh.length; i++) {
      anh[i].classList.toggle("hien", i == soAnh);
      vach[i].classList.toggle("chon", i == soAnh);
    }
  }
  for (let i = 0; i < anh.length; i++) {
    vach[i].onclick = function () { doiAnh(i); };
  }
  bia.querySelector(".truoc").onclick = function () { doiAnh(soAnh - 1); };
  bia.querySelector(".sau").onclick = function () { doiAnh(soAnh + 1); };
  setInterval(function () {
    if (!giamChuyenDong && !document.hidden && !bia.querySelector(":focus-visible")) doiAnh(soAnh + 1);
  }, 7500);

  for (const hop of document.querySelectorAll(".hop-tin")) {
    // Dịch danh sách tin từng bài, về đầu khi tới cuối
    const dayTin = hop.querySelector(".day-tin");
    const tin = dayTin.querySelectorAll("article");
    function chuyenTin(huong) {
      const buoc = tin[1].offsetLeft - tin[0].offsetLeft;
      const cuoi = dayTin.scrollWidth - dayTin.clientWidth;
      let dich = dayTin.scrollLeft + huong * buoc;
      if (dich > cuoi + 2) dich = 0;
      if (dich < -2) dich = cuoi;
      dayTin.scrollTo({left: dich, behavior: giamChuyenDong ? "auto" : "smooth"});
    }
    hop.querySelector(".truoc").onclick = function () { chuyenTin(-1); };
    hop.querySelector(".sau").onclick = function () { chuyenTin(1); };

    // Nội dung bài nằm ngay trong từng thẻ article
    const hopTin = document.querySelector("#doc-tin");
    const baiViet = document.querySelector("#bai-viet");
    let soTin = 0;
    function docTin(so) {
      soTin = viTri(so, tin.length);
      const bai = tin[soTin];
      baiViet.querySelector("small").replaceWith(bai.querySelector("small").cloneNode(true));
      baiViet.querySelector("h2").textContent = bai.querySelector("h3").textContent;
      baiViet.querySelector("img").src = bai.querySelector("img").src;
      const noiDung = document.querySelector("#noi-dung-tin");
      noiDung.replaceChildren();
      for (const p of bai.querySelectorAll("p")) noiDung.append(p.cloneNode(true));
      if (!hopTin.open) hopTin.showModal();
      hopTin.scrollTop = 0;
      hopTin.querySelector(".hang button:first-child").onclick = function () { docTin(soTin - 1); };
      hopTin.querySelector(".hang button:last-child").onclick = function () { docTin(soTin + 1); };
    }
    for (let i = 0; i < tin.length; i++) {
      tin[i].querySelector("button").onclick = function () { docTin(i); };
    }
  }
  for (const nut of document.querySelectorAll("[data-bai]")) {
    nut.onclick = function () { document.getElementById(nut.dataset.bai).querySelector("button").click(); };
  }
  if (location.hash == "#tin-intense") document.querySelector("#tin-intense button").click();
}
// Trang giới thiệu, chỉ phóng to ảnh trong khuôn viên
const xemAnh = document.querySelector("#xem-anh");
if (xemAnh) {
  let nhomAnh, soAnh;
  function phongTo(so) {
    soAnh = viTri(so, nhomAnh.length);
    const anh = nhomAnh[soAnh];
    xemAnh.querySelector("img").src = anh.src;
    xemAnh.querySelector("b").textContent = anh.alt;
    if (!xemAnh.open) xemAnh.showModal();
  }
  for (const nhom of document.querySelectorAll(".bo-anh")) {
    const nut = nhom.querySelectorAll("button");
    for (let i = 0; i < nut.length; i++) {
      nut[i].onclick = function () {
        nhomAnh = nhom.querySelectorAll("img");
        phongTo(i);
      };
    }
  }
  xemAnh.querySelector(".hang button:first-child").onclick = function () { phongTo(soAnh - 1); };
  xemAnh.querySelector(".hang button:last-child").onclick = function () { phongTo(soAnh + 1); };
  xemAnh.onkeydown = function (e) {
    if (e.key == "ArrowLeft") phongTo(soAnh - 1);
    if (e.key == "ArrowRight") phongTo(soAnh + 1);
  };
}
// Tìm kiếm không phân biệt dấu tiếng Việt
const hopTim = document.querySelector("#tim-kiem");
const oNhap = hopTim.querySelector("input");
const ketQua = document.querySelector("#ket-qua");
function boDau(chu) {
  return chu.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").trim();
}
function timKiem() {
  ketQua.replaceChildren();
  for (const muc of document.querySelectorAll("nav a, .day-tin button")) {
    if (!boDau(muc.textContent).includes(boDau(oNhap.value))) continue;
    const dong = document.createElement("a");
    dong.textContent = muc.textContent;
    dong.href = muc.href || "#tin-tuc";
    dong.onclick = function (e) {
      hopTim.close();
      if (!muc.href) { e.preventDefault(); muc.click(); }
    };
    ketQua.append(dong);
  }
}
oNhap.oninput = timKiem;
oNhap.onkeydown = function (e) {
  if (e.key == "Enter" && ketQua.firstElementChild) {
    e.preventDefault();
    ketQua.firstElementChild.click();
  }
};
document.querySelector("#tim").onclick = function () {
  if (danhMuc.classList.contains("mo")) doiMenu(moDanhMuc, danhMuc);
  oNhap.value = "";
  timKiem();
  hopTim.showModal();
};

// Hiện từng mục một lần khi cuộn tới
const theoDoi = new IntersectionObserver(function (cacMuc) {
  for (const muc of cacMuc) {
    if (muc.isIntersecting) {
      muc.target.classList.add("xuat-hien");
      theoDoi.unobserve(muc.target);
    }
  }
});
for (const muc of document.querySelectorAll("section, .khu")) theoDoi.observe(muc);
const mucLuc = document.querySelectorAll(".muc-luc a");
window.onscroll = function () {
  document.querySelector("#len-dau").classList.toggle("hien", window.scrollY > 500);
  let dangDoc = mucLuc[0];
  for (const muc of mucLuc) {
    if (document.querySelector(muc.hash).offsetTop <= window.scrollY + 150) dangDoc = muc;
  }
  if (!dangDoc || dangDoc.classList.contains("chon")) return;
  const thanh = dangDoc.parentElement;
  thanh.scrollLeft = dangDoc.offsetLeft - (thanh.clientWidth - dangDoc.offsetWidth) / 2;
  for (const muc of mucLuc) muc.classList.toggle("chon", muc == dangDoc);
};
window.onscroll();
for (let i = 0; i < 40; i++) {
  const bong = document.createElement("i");
  bong.style.left = Math.random() * 100 + "%";
  bong.style.animationDuration = (10 + Math.random() * 12) + "s";
  bong.style.animationDelay = -Math.random() * 20 + "s";
  document.querySelector("#tuyet").append(bong);
}
