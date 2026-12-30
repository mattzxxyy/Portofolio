"use strict";

const $ = selector => document.querySelector(selector);
const view = $("#view");
const modal = $("#buat-postingan");
const params = new URLSearchParams(location.search);
const lang = params.get("lang") === "en" ? "en" : "id";
const from = params.get("from") === "en" ? "en" : params.get("from") === "id" ? "id" : lang;
const tr = (id, en) => lang === "en" ? en : id;
const pair = (id, en) => [id, en];
const localized = value => Array.isArray(value) ? value[lang === "en" ? 1 : 0] : value;
const E = value => String(localized(value) ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const icon = (name, cls = "ikon-beranda") => '<svg class="' + cls + '" aria-hidden="true"><use href="assets/ikon/mahasiswa.svg#' + name + '"></use></svg>';
const avatar = (name, cls = "avatar-postingan", n = 0) => {
  const letters = String(localized(name)).split(" ").filter(Boolean).map(v => v[0]).filter((v,i,a) => i === 0 || i === a.length - 1).join("").toUpperCase();
  return '<span class="sehati-avatar sehati-corak-' + (n % 4) + ' ' + cls + '" aria-hidden="true">' + E(letters) + '</span>';
};
const categories = {story:pair("Cerita","Story"), discussion:pair("Diskusi","Discussion"), question:pair("Pertanyaan","Question")};
const categoryLabel = key => localized(categories[key] || categories.story);
const seed = () => ({
  posts: [
    {id:1,name:"Andi",n:1,time:"30/12/2026 · 10:20",category:"discussion",text:pair("Teman-teman, ada yang mau belajar prepared statement PHP bareng? Aku sudah membuat contoh sederhana untuk latihan.","Does anyone want to study PHP prepared statements together? I've prepared a simple practice example."),likes:8,liked:false,comments:[{name:"Mira",text:pair("Aku ikut! Kita bisa diskusi di Ruang Belajar.","Count me in! We can discuss it in the Study Rooms.")}]},
    {id:2,name:"Mira",n:2,time:"30/12/2026 · 09:45",category:"story",text:pair("Aku baru membuat ruang belajar Dasar Pemrograman. Yuk berbagi materi dan saling membantu.","I've just created a Programming Fundamentals study room. Let's share resources and help each other."),likes:5,liked:false,comments:[]}
  ],
  friends:[{name:"Andi",focus:"Backend Development",status:"friend"},{name:"Mira",focus:pair("Pemrograman C","C Programming"),status:"pending"},{name:"Budi",focus:"Web Design",status:"none"}],
  messages:{"Andi":[{mine:false,text:pair("Halo! Mau belajar database bareng?","Hi! Would you like to study databases together?")},{mine:true,text:pair("Boleh, kita pakai ruang belajar ya.","Sure, let's use the study room.")}],"Mira":[],"Budi":[]},
  rooms:[{id:1,name:pair("Pemrograman Web","Web Programming"),desc:pair("Belajar PHP, HTML, CSS, JS, dan database","Learn PHP, HTML, CSS, JavaScript, and databases"),joined:false,count:12,replies:[{name:"Andi",text:pair("Apa fungsi prepared statement pada PDO?","What is the purpose of prepared statements in PDO?")}]},{id:2,name:pair("Dasar Pemrograman","Programming Fundamentals"),desc:pair("Bahasa C, algoritma, dan problem solving","C programming, algorithms, and problem solving"),joined:true,count:9,replies:[{name:"Mira",text:pair("Ayo latihan perulangan dan validasi input.","Let's practice loops and input validation.")}]}],
  notices:[{text:pair("Mira mengirim permintaan teman.","Mira sent you a friend request."),read:false},{text:pair("Ada diskusi baru di Dasar Pemrograman.","There is a new discussion in Programming Fundamentals."),read:false}],
  pending:1,reports:1,profile:pair("Mahasiswa TI","IT Student"),bio:pair("Belajar pemrograman dan teknologi.","Learning programming and technology."),feedback:[]
});
const meta = {
  feed: ["Beranda","Home","Postingan terbaru mahasiswa TI","Latest posts from IT students"],
  notifications: ["Notifikasi","Notifications","Aktivitas akun dan interaksi terbaru","Recent account activity and interactions"],
  announcements: ["Pengumuman","Announcements","Informasi dari administrator sehaTI","Updates from sehaTI administrators"],
  friends: ["Teman","Friends","Temukan teman di angkatanmu","Find friends in your cohort"],
  messages: ["Pesan","Messages","Percakapan dengan teman","Conversations with friends"],
  rooms: ["Ruang Belajar","Study Rooms","Belajar dan berdiskusi bersama","Learn and discuss together"],
  feedback: ["Saran & Masukan","Feedback","Sampaikan masukan untuk sehaTI","Share your feedback about sehaTI"],
  settings: ["Pengaturan","Settings","Atur profil","Manage your profile"],
  admin: ["Panel Admin","Admin Panel","Pengelolaan akun dan konten","Manage accounts and content"],
  search: ["Hasil Pencarian","Search Results","Cari postingan, mahasiswa, dan ruang belajar","Find posts, students, and study rooms"]
};
const STORE = "sehati-language-transition-v1";
let state = seed(), current = "feed", contact = "Andi", roomId = null, search = "", openComments = new Set(), timer;
if (window.top === window.self && params.get("resume") === "1") {
  try {
    const saved = sessionStorage.getItem(STORE);
    sessionStorage.removeItem(STORE);
    if (saved) {
      const snapshot = JSON.parse(saved);
      if (snapshot.lang === lang && snapshot.from === from && snapshot.state && meta[snapshot.current]) {
        state = snapshot.state;
        current = snapshot.current;
        contact = snapshot.contact;
        roomId = snapshot.roomId;
        search = snapshot.search;
        openComments = new Set(snapshot.openComments || []);
      }
    }
  } catch (_) { /* A blocked storage API does not prevent switching language. */ }
}
function switchLanguage(next) {
  if (next === lang || !["id","en"].includes(next)) return;
  const url = new URL(location.href);
  url.searchParams.set("lang", next);
  url.searchParams.set("from", from);
  url.searchParams.delete("resume");
  if (window.top === window.self) {
    try {
      sessionStorage.setItem(STORE, JSON.stringify({lang:next,from,state,current,contact,roomId,search,openComments:[...openComments]}));
      url.searchParams.set("resume","1");
    } catch (_) {}
  }
  location.assign(url.toString());
}
const staticText = {
  skip:pair("Langsung ke konten","Skip to content"), menu:pair("Menu","Menu"),
  feed:pair("Beranda","Home"), notifications:pair("Notifikasi","Notifications"),
  announcements:pair("Pengumuman","Announcements"), friends:pair("Teman","Friends"),
  messages:pair("Pesan","Messages"), rooms:pair("Ruang Belajar","Study Rooms"),
  learn:pair("Belajar","Study"), feedback:pair("Saran & Masukan","Feedback"),
  settings:pair("Pengaturan","Settings"), compose:pair("Buat Postingan","Create Post"),
  cohort:pair("Angkatan 2026","Class of 2026"), exit:pair("Keluar dari Live Demo","Exit Live Demo"),
  profile:pair("Mahasiswa TI","IT Student"), body:pair("Isi postingan","Post content"),
  limit:pair("Maksimal 1.000 karakter","Maximum 1,000 characters"), category:pair("Kategori","Category"),
  story:categories.story,discussion:categories.discussion,question:categories.question,
  cancel:pair("Batal","Cancel"),publish:pair("Terbitkan","Publish"),
  search:pair("Cari di sehaTI","Search sehaTI"),share:pair("Apa yang ingin kamu bagikan?","What would you like to share?"),
  studentNav:pair("Navigasi mahasiswa","Student navigation"), mainNav:pair("Menu utama","Main menu"),
  helpNav:pair("Bantuan dan pengaturan","Help and settings"), shortcuts:pair("Pintasan mahasiswa","Student shortcuts"),
  close:pair("Tutup","Close"), language:pair("Pilihan bahasa","Language selection")
};
function initializeLocale() {
  document.documentElement.lang = lang;
  document.querySelectorAll("[data-i18n]").forEach(el => {el.textContent = localized(staticText[el.dataset.i18n]);});
  document.querySelectorAll("[data-i18n-placeholder]").forEach(el => {el.placeholder = localized(staticText[el.dataset.i18nPlaceholder]);});
  document.querySelectorAll("[data-i18n-label]").forEach(el => {el.setAttribute("aria-label", localized(staticText[el.dataset.i18nLabel]));});
  document.querySelectorAll("[data-lang]").forEach(el => el.setAttribute("aria-pressed", String(el.dataset.lang === lang)));
  $("#exitDemo").href = from === "en" ? "../../index-en.html#proyek" : "../../index.html#proyek";
}
const note = text => state.notices.unshift({text,read:false});
function toast(text) { $("#toast").textContent = localized(text); $("#toast").classList.add("visible"); clearTimeout(timer); timer = setTimeout(() => $("#toast").classList.remove("visible"),1900); }
function closeMenu() { $("#menu-mahasiswa").classList.remove("menu-terbuka"); $("#toggleMenu").setAttribute("aria-expanded","false"); $("#backdrop").hidden = true; }
function go(next) { if (!meta[next]) return; current = next; roomId = null; closeMenu(); render(); }
const btn = (text, action, id = "", style = "btn") => '<button type="button" class="' + style + '" data-action="' + action + '" data-id="' + id + '">' + E(text) + '</button>';
const safe = (id,en) => E(tr(id,en));
const renderers = {feed,notifications:notices,announcements,friends,messages,rooms,feedback,settings,admin,search:results};

function render() {
  $(".profile strong").textContent = localized(state.profile);
  $(".penulis-aktif strong").textContent = localized(state.profile);
  const initials = String(localized(state.profile)).split(" ").filter(Boolean).map(s=>s[0]).filter((v,i,a)=>i===0||i===a.length-1).join("").toUpperCase();
  $(".profile .sehati-avatar").textContent = initials;
  $(".penulis-aktif .avatar-profil").textContent = initials;
  $("#heading").textContent = meta[current][lang === "en" ? 1 : 0];
  $("#subheading").textContent = meta[current][lang === "en" ? 3 : 2];
  document.title = "sehaTI | " + $("#heading").textContent;
  $("#composeButton").hidden = current !== "feed";
  $("#composeButton").classList.toggle("demo-hidden",current !== "feed");
  document.querySelectorAll("[data-view]").forEach(a => current === a.dataset.view ? a.setAttribute("aria-current","page") : a.removeAttribute("aria-current"));
  const unread = state.notices.filter(n=>!n.read).length;
  $("#badge").textContent = unread; $("#badge").hidden = unread === 0;
  view.innerHTML = renderers[current]();
}
function postCard(p) {
  return '<article class="kartu-postingan"><header class="kepala-postingan">' + avatar(p.name,"avatar-postingan",p.n) +
    '<div class="info-penulis"><h2>' + E(p.name) + '</h2><small>' + safe("TI 2026","IT 2026") + ' · ' + E(p.time) + '</small></div><span class="kategori-postingan">' + E(categoryLabel(p.category)) + '</span></header>' +
    '<p class="isi-postingan">' + E(p.text) + '</p><details class="pilihan-postingan pilihan-publik"><summary aria-label="' + safe("Opsi postingan","Post options") + '">•••</summary><div class="isi-pilihan">' + btn(tr("Laporkan","Report"),"report",p.id,"demo-report") + '</div></details>' +
    '<footer class="interaksi-postingan"><form><button type="button" class="tombol-reaksi" data-action="like" data-id="' + p.id + '" aria-pressed="' + p.liked + '">' + icon("suka") + ' ' + safe("Suka","Like") + ' <span class="jumlah-reaksi">' + p.likes + '</span></button></form>' +
    '<details class="diskusi-postingan" ' + (openComments.has(p.id) ? "open" : "") + '><summary data-action="comments" data-id="' + p.id + '">' + icon("pesan") + ' ' + safe("Komentar","Comments") + ' <span class="jumlah-reaksi">' + p.comments.length + '</span></summary>' +
    (openComments.has(p.id) ? '<div class="blok-komentar">' + p.comments.map(c=>'<div class="komentar-item demo-reply"><strong class="judul-komentar">' + E(c.name) + '</strong><div class="isi-komentar">' + E(c.text) + '</div></div>').join("") +
    '<form class="demo-inline" data-form="comment" data-id="' + p.id + '"><input name="text" aria-label="' + safe("Tulis komentar","Write a comment") + '" placeholder="' + safe("Tulis komentar…","Write a comment…") + '" maxlength="300" required><button class="btn btn-primary">' + safe("Kirim","Send") + '</button></form></div>' : "") +
    '</details></footer></article>';
}
function feed() {
  return '<section class="daftar-postingan" aria-label="' + safe("Postingan terbaru","Latest posts") + '">' + state.posts.map(postCard).join("") + '</section>';
}
function notices() {
  return '<div class="demo-panel"><div class="demo-content-top"><h2>' + safe("Notifikasi terbaru","Recent Notifications") + '</h2>' + btn(tr("Tandai semua dibaca","Mark all as read"),"read") + '</div></div>' +
  state.notices.map(n=>'<div class="demo-notice ' + (n.read ? "read" : "") + '">' + E(n.text) + '<small>' + safe("Baru saja","Just now") + '</small></div>').join("");
}
function announcements() {
  return '<article class="kartu-pengumuman demo-panel"><span class="demo-chip">' + safe("Pengumuman","Announcement") + '</span><h2>' + safe("Selamat datang di sehaTI!","Welcome to sehaTI!") + '</h2><p>' +
  safe("Gunakan ruang belajar untuk berdiskusi dan berbagi informasi kuliah bersama teman angkatan.","Use the study rooms to discuss coursework and share information with your classmates.") + '</p><p class="demo-muted">' + safe("Administrator","Administrator") + '</p></article>';
}
function friends() {
  return '<div class="daftar-teman">' + state.friends.map((f,i)=>'<article class="kartu-teman demo-panel demo-row">' + avatar(f.name,"avatar-menu",i+1) + '<div class="demo-grow"><h3>' + E(f.name) + '</h3><p class="demo-muted">' + E(f.focus) + ' · ' + safe("TI 2026","IT 2026") + '</p></div>' +
  (f.status==="friend" ? btn(tr("Pesan","Message"),"messageTo",i) : f.status==="pending" ? btn(tr("Terima","Accept"),"friend",i,"btn btn-primary") : f.status==="sent" ? '<span class="demo-chip">' + safe("Permintaan dikirim","Request sent") + '</span>' : btn(tr("Tambah teman","Add friend"),"friend",i,"btn btn-primary")) + '</article>').join("") + '</div>';
}
function messages() {
  return '<div class="demo-panel"><div class="demo-row">' + avatar(contact,"avatar-menu",1) + '<div><h2>' + E(contact) + '</h2><p class="demo-muted">' + safe("Teman","Friend") + '</p></div></div><div class="demo-chat">' +
  (state.messages[contact] || []).map(m=>'<div class="demo-bubble ' + (m.mine ? "mine" : "") + '">' + E(m.text) + '<small>' + (m.mine? safe("Kamu","You") : "") + '</small></div>').join("") + '</div>' +
  '<form class="demo-inline" data-form="message"><input name="text" aria-label="' + safe("Tulis pesan","Write a message") + '" placeholder="' + safe("Tulis pesan…","Write a message…") + '" required maxlength="300"><button class="btn btn-primary">' + safe("Kirim","Send") + '</button></form></div>';
}
function rooms() {
  if (roomId !== null) {
    const r = state.rooms.find(x=>x.id===roomId);
    if (!r) { roomId = null; return rooms(); }
    return '<div class="demo-panel">' + btn(tr("← Kembali","← Back"),"backRooms") + '<h2 style="margin-top:15px">' + E(r.name) + '</h2><p>' + E(r.desc) + '</p>' +
      (r.joined ? '<span class="demo-chip">' + safe("Sudah bergabung","Joined") + '</span>' : btn(tr("Gabung ruang","Join room"),"join",r.id,"btn btn-primary")) + '</div><div class="demo-panel"><h2>' + safe("Diskusi","Discussion") + '</h2>' +
      r.replies.map(c=>'<div class="komentar-item demo-reply"><strong>' + E(c.name) + '</strong><div>' + E(c.text) + '</div></div>').join("") +
      (r.joined ? '<form class="demo-inline" data-form="room" data-id="' + r.id + '"><input name="text" aria-label="' + safe("Balas diskusi","Reply to discussion") + '" placeholder="' + safe("Tulis balasan…","Write a reply…") + '" required maxlength="300"><button class="btn btn-primary">' + safe("Balas","Reply") + '</button></form>' : '<p class="demo-muted">' + safe("Gabung untuk ikut berdiskusi.","Join to participate in the discussion.") + '</p>') + '</div>';
  }
  return '<div class="demo-grid">' + state.rooms.map(r=>'<article class="demo-room"><h2>' + E(r.name) + '</h2><p class="demo-muted">' + E(r.desc) + '</p><p>' + r.count + ' ' + safe("anggota",r.count===1?"member":"members") + '</p><div class="demo-room-actions">' +
   (r.joined ? '<span class="demo-chip">' + safe("Bergabung","Joined") + '</span>' : btn(tr("Gabung","Join"),"join",r.id,"btn btn-primary")) + btn(tr("Lihat diskusi","View discussion"),"room",r.id) + '</div></article>').join("") + '</div>';
}
function feedback() {
  return '<div class="demo-panel demo-form"><h2>' + safe("Sampaikan masukan","Share your feedback") + '</h2><form data-form="feedback"><label for="masukan">' + safe("Isi masukan","Your feedback") + '</label><textarea id="masukan" name="text" rows="4" required maxlength="500"></textarea><button class="tombol-tulis">' + safe("Kirim masukan","Send feedback") + '</button></form>' +
  state.feedback.map(t=>'<div class="komentar-item demo-reply">' + E(t) + '</div>').join("") + '</div>';
}
function settings() {
  return '<div class="demo-panel demo-form"><h2>' + safe("Profil mahasiswa","Student Profile") + '</h2><form data-form="profile"><label for="namaDemo">' + safe("Nama","Name") + '</label><input id="namaDemo" name="name" value="' + E(state.profile) + '" required maxlength="50"><label for="bioDemo">' + safe("Bio","Bio") + '</label><textarea id="bioDemo" name="bio" maxlength="200">' + E(state.bio) + '</textarea><button class="tombol-tulis">' + safe("Simpan perubahan","Save changes") + '</button></form></div>';
}
function admin() {
  return '<div class="demo-stats"><div class="demo-stat"><strong>24</strong><span>' + safe("Mahasiswa","Students") + '</span></div><div class="demo-stat"><strong>' + state.pending + '</strong><span>' + safe("Pendaftaran","Registrations") + '</span></div><div class="demo-stat"><strong>' + state.reports + '</strong><span>' + safe("Laporan konten","Content reports") + '</span></div></div><section class="demo-panel"><h2>' + safe("Pendaftaran","Registrations") + '</h2>' +
  (state.pending ? '<div class="demo-row">' + avatar(tr("Mahasiswa TI B","IT Student B"),"avatar-menu",1) + '<div class="demo-grow">' + safe("Mahasiswa TI B","IT Student B") + '</div>' + btn(tr("Setujui","Approve"),"approve","","btn btn-primary") + '</div>' : '<p>' + safe("Contoh akun disetujui.","Sample account approved.") + '</p>') + '</section><section class="demo-panel"><h2>' + safe("Moderasi Konten","Content Moderation") + '</h2>' +
  (state.reports ? '<p>' + safe("Contoh laporan yang menunggu penanganan.","A sample report is awaiting review.") + '</p>' + btn(tr("Tandai selesai","Mark resolved"),"resolve","","btn btn-primary") : '<p>' + safe("Tidak ada laporan terbuka.","No open reports.") + '</p>') + '</section>';
}
function results() {
  const q = search.toLowerCase();
  const contains = fields => fields.map(localized).join(" ").toLowerCase().includes(q);
  const ps = state.posts.filter(p=>contains([p.name,p.text,categoryLabel(p.category)]));
  const fs = state.friends.filter(f=>contains([f.name,f.focus]));
  const rs = state.rooms.filter(r=>contains([r.name,r.desc]));
  const count = ps.length+fs.length+rs.length;
  return '<div class="demo-search-summary">' + safe("Hasil untuk","Results for") + ' <strong>' + E(search) + '</strong> · ' + count + ' ' + safe("hasil",count===1?"result":"results") + '</div>' +
  ps.map(postCard).join("") + fs.map(f=>'<div class="demo-panel">' + E(f.name) + ' · ' + safe("Mahasiswa","Student") + '</div>').join("") + rs.map(r=>'<div class="demo-panel demo-row"><div class="demo-grow">' + E(r.name) + ' · ' + safe("Ruang Belajar","Study Room") + '</div>' + btn(tr("Buka","Open"),"searchRoom",r.id) + '</div>').join("");
}

document.addEventListener("click",ev=>{
  const language = ev.target.closest("[data-lang]");
  if (language) { switchLanguage(language.dataset.lang); return; }
  const a = ev.target.closest("[data-view]");
  if (a) { ev.preventDefault(); go(a.dataset.view); }
  if (ev.target.closest("[data-compose]")) { modal.showModal(); $("#isiPostingan").focus(); }
  if (ev.target.closest("[data-close]")) modal.close();
});
$("#toggleMenu").addEventListener("click",()=>{
  const on = $("#toggleMenu").getAttribute("aria-expanded") !== "true";
  $("#menu-mahasiswa").classList.toggle("menu-terbuka",on);
  $("#toggleMenu").setAttribute("aria-expanded",String(on));
  $("#backdrop").hidden = !on;
});
$("#backdrop").addEventListener("click",closeMenu);
$("#searchForm").addEventListener("submit",ev=>{
  ev.preventDefault();
  search = String(new FormData(ev.target).get("q") ?? "").trim();
  if(search) go("search");
});
$("#postForm").addEventListener("submit",ev=>{
  ev.preventDefault();
  const data = new FormData(ev.target), text = String(data.get("isi") ?? "").trim();
  if (!text) return;
  const category = String(data.get("kategori") || "story");
  state.posts.unshift({id:Date.now(),name:state.profile,n:0,time:pair("Baru saja","Just now"),category:categories[category]?category:"story",text,likes:0,liked:false,comments:[]});
  ev.target.reset(); modal.close(); go("feed"); toast(pair("Postingan berhasil diterbitkan.","Your post was published."));
});
view.addEventListener("click",ev=>{
  const b = ev.target.closest("[data-action]"); if (!b) return; ev.preventDefault();
  const t = b.dataset.action, id = Number(b.dataset.id), p = state.posts.find(x=>x.id===id);
  if(t==="like"&&p){p.liked=!p.liked;p.likes+=p.liked?1:-1;}
  else if(t==="comments"&&p){openComments.has(id)?openComments.delete(id):openComments.add(id);}
  else if(t==="report"&&p){state.reports++;note(pair("Laporan konten diterima.","Your content report was received."));toast(pair("Laporan dikirim.","Report sent."));}
  else if(t==="friend"){const f=state.friends[id];if(f.status==="pending"){f.status="friend";note(pair("Kamu menerima permintaan "+f.name+".","You accepted "+f.name+"'s request."));}else if(f.status==="none"){f.status="sent";note(pair("Permintaan teman dikirim.","Friend request sent."));}}
  else if(t==="messageTo"){contact=state.friends[id].name;go("messages");return;}
  else if(t==="room"){roomId=id;}
  else if(t==="searchRoom"){go("rooms");roomId=id;}
  else if(t==="backRooms"){roomId=null;}
  else if(t==="join"){const r=state.rooms.find(x=>x.id===id);if(!r.joined){r.joined=true;r.count++;note(pair("Kamu bergabung di "+r.name[0],"You joined "+r.name[1]));}roomId=id;}
  else if(t==="read")state.notices.forEach(n=>n.read=true);
  else if(t==="approve")state.pending=0;
  else if(t==="resolve")state.reports=Math.max(0,state.reports-1);
  render();
});
view.addEventListener("submit",ev=>{
  const f=ev.target;if(!f.matches("form[data-form]"))return;ev.preventDefault();
  const d=new FormData(f),text=String(d.get("text")??"").trim(),id=Number(f.dataset.id),t=f.dataset.form;
  if(t==="profile"){
    const name=String(d.get("name")??"").trim();
    if(name){
      if(name!==localized(state.profile))state.profile=name;
      const bio=String(d.get("bio")??"");
      if(bio!==localized(state.bio))state.bio=bio;
      toast(pair("Profil tersimpan.","Profile saved."));
    }
  }else if(text){
    if(t==="comment"){const p=state.posts.find(x=>x.id===id);if(p)p.comments.push({name:state.profile,text});}
    else if(t==="message"){(state.messages[contact]??=[]).push({mine:true,text});}
    else if(t==="room"){const r=state.rooms.find(x=>x.id===id);if(r?.joined)r.replies.push({name:state.profile,text});}
    else if(t==="feedback"){state.feedback.push(text);toast(pair("Masukan tersimpan.","Feedback saved."));}
  }
  render();
});
initializeLocale();
render();
