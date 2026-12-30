// Mengambil elemen nama dan membaca pengaturan pengurangan gerak perangkat
const namaKetik = document.querySelector("#namaKetik");
const kurangiGerakNama = window.matchMedia("(prefers-reduced-motion: reduce)");

let efekKetikNama;

// Mengatur animasi ketik nama Matius serta menampilkan nama biasa jika animasi tidak tersedia
function jalankanKetikNama() {
  if (efekKetikNama) {
    efekKetikNama.destroy();
    efekKetikNama = null;
  }

  namaKetik.textContent = "Matius";

  if (kurangiGerakNama.matches || typeof Typed === "undefined") {
    return;
  }

  namaKetik.textContent = "";

  efekKetikNama = new Typed("#namaKetik", {
    strings: ["Matius"],
    typeSpeed: 150,
    backSpeed: 150,
    backDelay: 1100,
    startDelay: 300,
    smartBackspace: false,
    loop: false,
    showCursor: false,
    cursorChar: "|",
  });
}

// Menjalankan efek ketik jika elemen nama ada dan memperbaruinya saat pengaturan gerak berubah
if (namaKetik) {
  jalankanKetikNama();

  kurangiGerakNama.addEventListener("change", jalankanKetikNama);
}

// Mengambil tombol pembuka, kotak informasi, dan tombol penutup detail kontak
const tombolKontak = document.querySelector("#tombolKontak");
const pesanKontak = document.querySelector("#pesanKontak");
const tutupPesanKontak = document.querySelector("#tutupPesanKontak");

// Menampilkan detail kontak saat tombol diklik dan menyembunyikannya saat tombol tutup diklik
if (tombolKontak && pesanKontak && tutupPesanKontak) {
  tombolKontak.addEventListener("click", function () {
    pesanKontak.classList.remove("d-none");
  });

  tutupPesanKontak.addEventListener("click", function () {
    pesanKontak.classList.add("d-none");
  });
}

// Preserve the current section when switching languages and close mobile navigation after a selection.
document.querySelectorAll("[data-language-switch]").forEach(link => {
  link.addEventListener("click", event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
    const hash = window.location.hash;
    if (hash && document.getElementById(hash.slice(1))) {
      event.preventDefault();
      const target = new URL(link.getAttribute("href"), window.location.href);
      target.hash = hash;
      window.location.assign(target.toString());
    }
  });
});
const menuNavigasi = document.getElementById("menuNavigasi");
if (menuNavigasi) {
  menuNavigasi.querySelectorAll('.nav-link[href^="#"]').forEach(link => {
    link.addEventListener("click", () => {
      if (window.innerWidth < 992 && menuNavigasi.classList.contains("show") && typeof bootstrap !== "undefined") {
        bootstrap.Collapse.getOrCreateInstance(menuNavigasi, {toggle:false}).hide();
      }
    });
  });
}
