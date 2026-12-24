import './style.css';
import QRCode from 'qrcode';
import * as exifr from 'exifr';
import markFrameAssetUrl from '../bingkai-a1.webp';
import { FilesetResolver, PoseLandmarker, ObjectDetector } from '@mediapipe/tasks-vision';

const app = document.querySelector('#app');
app.innerHTML = `
<div class="shell" data-active-view="secret">
  <header><div class="brand"><div class="logo">M</div><div><h1>AI Motion Analyzer</h1><div class="sub">Video analysis · Private messages</div></div></div><div class="header-tools"><div class="pill">LOCAL VIDEO PROCESSING</div></div></header>
  <nav class="app-switcher" aria-label="Pilih aplikasi"><button class="app-switch" id="motionMenuBtn" type="button"><span>◉</span><b>AI MOTION</b><small>Analisis video</small></button><button class="app-switch active" id="secretMenuBtn" type="button" aria-current="page"><span>✦</span><b>SECRET MESSAGES</b><small>Kode dan pesan</small></button><button class="app-switch" id="photoMenuBtn" type="button"><span>▧</span><b>PHOTO MARKING</b><small>Foto bertanda lokasi</small></button></nav>
  <div class="layout">

    <section class="activity-panel secret-panel" id="secretMessages">
      <div class="evidence-title"><div><span class="report-kicker">PRIVATE TEXT LAB</span><h2>SECRET MESSAGES</h2></div><span class="light-badge">TWO-WAY</span></div>
      <p class="activity-hint">Pilih alat yang ingin kamu gunakan. Setiap fitur dibuka terpisah agar halaman lebih ringkas.</p>
      <div class="secret-tool-menu" role="tablist" aria-label="Menu Secret Messages">
        <button class="secret-tool-tab active" type="button" data-tool="encoding" aria-selected="true"><span>⌨️</span><b>ENCODING</b><small>Binary · Base64 · ROT13</small></button>
        <button class="secret-tool-tab" type="button" data-tool="qr" aria-selected="false"><span>▦</span><b>QR MESSAGE</b><small>Buat & pindai kode QR</small></button>
        <button class="secret-tool-tab" type="button" data-tool="aes" aria-selected="false"><span>🔐</span><b>AES-256</b><small>Enkripsi & dekripsi</small></button>
      </div>
      <div class="secret-tool-description" id="secretToolDescription">Encoding digunakan untuk mengubah bentuk teks menjadi Binary, Base64, atau ROT13. Ini bukan enkripsi keamanan.</div>
      <div class="secret-tool-panel active" id="secretToolEncoding">      <div class="secret-mode-card">
        <label class="secret-choice-label" for="secretMode">LANGKAH 1 · PILIH YANG INGIN KAMU LAKUKAN</label>
        <select id="secretMode" class="secret-mode-select"><option value="encode">✍️  Saya punya pesan dan ingin mengubahnya menjadi kode</option><option value="decode">📖  Saya punya kode dan ingin membacanya menjadi pesan</option></select>
        <div id="secretModeGuide" class="secret-mode-guide">Ketik pesan biasa, lalu pilih jenis kode yang ingin digunakan.</div>
      </div>
      <div class="secret-grid">
        <label><span id="secretFormatLabel">LANGKAH 2 · PILIH KODE YANG AKAN DIBUAT</span><select id="secretFormat"><option value="binary">Bilangan biner (0 dan 1)</option><option value="base64">Kode Base64</option><option value="rot13">Kode ROT13</option></select></label>
      </div>
      <label class="secret-label" for="secretInput"><span id="secretInputLabel">LANGKAH 3 · TULIS PESAN BIASA</span></label>
      <textarea id="secretInput" rows="5" placeholder="Contoh: Halo, apa kabar?"></textarea>
      <div class="actions secret-actions"><button class="btn primary" id="secretConvert">Ubah sekarang</button><label class="btn" for="secretFile">Masukkan file pesan</label><input id="secretFile" type="file" accept=".json,.txt,application/json,text/plain"><button class="btn" id="secretClear">Hapus isi</button></div>
      <div id="secretStatus" class="activity-hint" aria-live="polite">Belum ada pesan yang diproses.</div>
      <div class="secret-progress" id="secretProgress" hidden><div class="secret-progress-head"><span id="secretProgressLabel">Memproses…</span><b id="secretProgressValue">0%</b></div><div class="secret-progress-track" role="progressbar" aria-label="Kemajuan proses pesan" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" id="secretProgressBar"><span id="secretProgressFill"></span></div></div>
      <label class="secret-label" for="secretOutput"><span id="secretOutputLabel">HASIL KODE · SIAP DISALIN ATAU DIUNDUH</span></label><textarea id="secretOutput" rows="6" readonly placeholder="Kode hasil perubahan akan tampil di sini…"></textarea>
      <div class="actions secret-actions"><button class="btn" id="secretCopy" disabled>Salin hasil</button><button class="btn" id="secretDownload" disabled>Unduh paket pesan</button><button class="btn" id="secretUseOutput" disabled>Pindahkan hasil ke masukan</button></div>
      <p class="secret-note"><b>Perhatian:</b> Bilangan biner, Base64, dan ROT13 adalah cara mengubah bentuk tulisan, bukan pengamanan rahasia yang kuat. Jangan gunakan untuk menyimpan kata sandi atau data penting.</p>
      </div>
      <section class="aes-panel qr-panel secret-tool-panel" id="secretToolQr">
        <div class="evidence-title"><div><span class="report-kicker">QR SECRET MESSAGE</span><h2>QR MESSAGE GENERATOR</h2></div><span class="light-badge">SCAN & SHARE</span></div>
        <p class="activity-hint">Buat kode QR dari teks biasa atau paket AES-256 yang sudah dienkripsi. Untuk pesan rahasia, gunakan paket AES-256, bukan teks biasa.</p>
        <label class="secret-label" for="qrMode">SUMBER ISI QR</label>
        <select id="qrMode" class="secret-mode-select"><option value="text">Teks biasa</option><option value="aes">Paket AES-256 terenkripsi</option></select>
        <label class="secret-label" for="qrInput"><span id="qrInputLabel">PESAN YANG AKAN DIBUAT MENJADI QR</span></label>
        <div class="aes-file-row"><label class="btn aes-file-button" for="qrPackageFile">📂 Pilih Paket JSON AES</label><input id="qrPackageFile" type="file" accept=".json,application/json"><span id="qrFileName" class="aes-file-name">Opsional untuk paket AES</span></div>
        <textarea id="qrInput" rows="4" placeholder="Tulis pesan atau tempel paket terenkripsi…"></textarea>
        <div class="actions secret-actions"><button class="btn primary" id="qrGenerate">Buat kode QR</button><button class="btn" id="qrClear">Bersihkan</button></div>
        <div id="qrStatus" class="activity-hint" aria-live="polite">Kode QR belum dibuat.</div>
        <div id="qrResult" class="qr-result" hidden><canvas id="qrCanvas" aria-label="Kode QR pesan"></canvas><div class="actions"><button class="btn" id="qrDownload">Unduh gambar QR</button></div></div>
        <p class="secret-note"><b>Privasi:</b> QR berisi teks biasa dapat dibaca siapa pun yang memindainya. Untuk membagikan pesan rahasia, buat paket AES-256 terlebih dahulu, lalu masukkan paket JSON-nya ke sini. Ukuran paket yang besar dapat menghasilkan QR yang padat dan sulit dipindai.</p>
      </section>
      <section class="aes-panel secret-tool-panel" id="secretToolAes">
        <div class="evidence-title"><div><span class="report-kicker">SECURE MESSAGE</span><h2>AES-256 ENCRYPTION</h2></div><span class="light-badge">AES-GCM</span></div>
        <p class="activity-hint">Enkripsi dan dekripsi berjalan di perangkat ini. Passphrase tidak dikirim atau disimpan oleh aplikasi.</p>
        <label class="secret-label" for="aesMode">TINDAKAN</label><select id="aesMode" class="secret-mode-select"><option value="encrypt">Enkripsi pesan</option><option value="decrypt">Dekripsi paket</option></select>
        <label class="secret-label" for="aesPassword">PASSPHRASE</label><input id="aesPassword" type="password" autocomplete="new-password" placeholder="Minimal 10 karakter">
        <label class="secret-label" for="aesInput"><span id="aesInputLabel">PESAN YANG AKAN DIENKRIPSI</span></label><div class="aes-file-row"><label class="btn aes-file-button" for="aesPackageFile">📂 Pilih Paket JSON</label><input id="aesPackageFile" type="file" accept=".json,application/json"><span id="aesFileName" class="aes-file-name">Belum ada file dipilih</span></div><textarea id="aesInput" rows="5" placeholder="Tulis pesan rahasia…"></textarea>
        <div class="actions secret-actions"><button class="btn primary" id="aesProcess">Enkripsi sekarang</button><button class="btn" id="aesClear">Bersihkan</button></div>
        <div id="aesStatus" class="activity-hint" aria-live="polite">Siap digunakan.</div>
        <label class="secret-label" for="aesOutput">HASIL / PAKET TERENKRIPSI</label><textarea id="aesOutput" rows="6" readonly placeholder="Hasil akan muncul di sini…"></textarea>
        <div class="actions secret-actions"><button class="btn" id="aesCopy" disabled>Salin hasil</button><button class="btn" id="aesDownload" disabled>Unduh paket</button><button class="btn" id="aesUse" disabled>Gunakan sebagai masukan</button></div>
        <p class="secret-note"><b>Penting:</b> Passphrase yang hilang tidak dapat dipulihkan. Simpan terpisah dari paket terenkripsi.</p>
      </section>

    </section>
    <section class="photo-marking-panel" id="photoMarking">
<div class="photo-heading"><div><span class="photo-kicker">PHOTO MARKING STUDIO</span><h2>PHOTO MARKING</h2><p>Lengkapi laporan kegiatan sebelum membuka kamera.</p></div><span class="photo-status">LOCAL EDIT</span></div>
<div class="pm-report-setup">
 <div class="pm-form-title">DATA LAPORAN KEGIATAN</div>
 <label>Nama petugas
  <div class="pm-staff-row"><select id="markStaffSelect"><option value="">Pilih petugas tersimpan</option></select><button class="btn" id="markSaveStaff" type="button">Simpan nama</button></div>
  <input id="markName" maxlength="50" placeholder="Ketik nama petugas">
 </label>
 <label>Kegiatan<select id="markActivity"><option value="WBP Tamping Kebersihan">WBP Tamping Kebersihan</option><option value="WBP Tamping Bimker">WBP Tamping Bimker</option></select></label>
 <label>Jumlah orang<div class="pm-count-row"><button class="btn" id="markCountMinus" type="button">−</button><input id="markCount" type="number" min="1" max="999" value="1" inputmode="numeric"><button class="btn" id="markCountPlus" type="button">+</button><span>orang</span></div></label>
 <label>Status kegiatan<div class="pm-status-row"><button class="btn primary" id="markStatusOut" type="button" aria-pressed="true">Keluar</button><button class="btn" id="markStatusIn" type="button" aria-pressed="false">Kembali / Masuk</button></div></label>
 <div class="pm-report-preview"><b>LAPORAN OTOMATIS</b><p id="markReportText" aria-live="polite">Izin melaporkan pak, 1 orang WBP Tamping Kebersihan telah keluar dari dalam lapas.</p><button class="btn" id="markCopyReport" type="button">Salin laporan</button></div>
 <button class="btn primary pm-open-camera" id="markSaveOpenCamera" type="button">Simpan & Buka Kamera</button>
</div>
<div class="photo-upload"><label class="btn primary" for="markPhotoFile">Pilih dari galeri</label><input id="markPhotoFile" type="file" accept="image/*"><button class="btn" id="markOpenCamera" type="button">Buka kamera</button><span id="markPhotoName">Belum ada foto dipilih</span></div>
<div class="mark-camera" id="markCameraPanel" hidden><div class="mark-camera-top"><span>PHOTO MARKING · KAMERA POTRET 9:16</span><button class="mark-camera-exit" id="markCloseCamera" type="button" aria-label="Tutup kamera">✕</button></div><div class="mark-camera-stage"><video id="markCameraVideo" autoplay playsinline muted></video><img id="markCameraFrame" alt="Bingkai Photo Marking 9:16"><div class="mark-live-meta" id="markLiveMeta"><span id="markLiveDate"></span><span id="markLiveTime"></span><span id="markLiveOfficer"></span><span id="markLivePlace">Mencari lokasi…</span><span id="markLiveCoords">Menunggu GPS…</span></div></div><div class="mark-camera-bottom"><span class="mark-camera-hint">Pastikan objek berada di dalam bingkai</span><button class="mark-shutter" id="markCapture" type="button" aria-label="Ambil foto"><span></span></button><span class="mark-camera-mode">9:16 · HD</span></div></div>
<div class="photo-preview-wrap"><canvas id="markPhotoCanvas"></canvas><div id="markPhotoEmpty">▧<b>Pratinjau foto</b><span>Pilih foto dari galeri untuk memulai.</span></div></div>
<div class="photo-controls">
<label>Lokasi / tempat<input id="markPlace" maxlength="80" placeholder="Nama tempat atau alamat"></label>
<label>Format kamera<input value="Potret · 9:16" readonly></label><label>Bingkai aktif<input value="Bingkai resmi bingkai-a1.webp" readonly></label>
<label>Tanggal & waktu<input id="markDate" type="datetime-local"></label>
<label>Koordinat GPS<input id="markCoords" placeholder="Belum tersedia" readonly></label>
<div class="photo-actions"><button class="btn" id="markGps">Ambil lokasi GPS</button><button class="btn" id="markNow">Gunakan waktu sekarang</button></div>

</div>
<div class="photo-actions"><button class="btn primary" id="markDownload" disabled>Unduh foto bertanda</button><button class="btn" id="markReset">Reset</button></div>
<p class="photo-disclaimer">GPS perangkat menunjukkan lokasi saat tombol ditekan, bukan bukti lokasi pengambilan foto. Jika tersedia, tanggal dan koordinat EXIF asli akan digunakan.</p>
<div id="markStatus" class="activity-hint" aria-live="polite">Pilih foto untuk memulai.</div>
</section>
    <section class="panel">
      <h2>Video analysis</h2>
      <div class="stage" id="stage">
        <div class="placeholder" id="placeholder">◎<strong>Masukkan video untuk memulai</strong><span>Video landscape maupun portrait akan menyesuaikan otomatis.</span></div>
        <video id="video" playsinline controls hidden></video><canvas id="overlay"></canvas>
      </div>
      <div class="actions"><label class="btn primary" for="file">Pilih video</label><input id="file" type="file" accept="video/*"><button class="btn" id="analyze" disabled>Analisis gerakan</button><button class="btn" id="export" disabled>Ekspor CSV</button></div>
      <div class="status" id="status">Menunggu video.</div><section class="light-panel"><div class="light-head"><div><b>Kualitas pencahayaan</b><small id="lightStatus">Menunggu video untuk diperiksa</small></div><span id="lightBadge" class="light-badge">—</span></div><label class="light-toggle"><input type="checkbox" id="autoLight" checked> Tingkatkan pencahayaan otomatis saat analisis</label><div class="light-controls"><label>Kecerahan <output id="brightValue">115%</output><input id="brightness" type="range" min="100" max="180" value="115"></label><label>Kontras <output id="contrastValue">110%</output><input id="contrast" type="range" min="100" max="160" value="110"></label></div><p>Video asli tidak diubah. Penyesuaian hanya diterapkan pada pratinjau dan frame yang dianalisis; detail yang hilang karena gelap tidak dapat dipulihkan sepenuhnya.</p></section><section class="evidence-panel"><div class="evidence-title"><div><span class="report-kicker">INCIDENT REVIEW</span><h2>Peninjauan kejadian</h2></div><span class="light-badge">BETA</span></div><p class="evidence-intro">Catat bagian video yang perlu ditinjau. Penanda adalah observasi untuk pemeriksaan manusia, bukan kesimpulan tentang penyebab atau pelaku.</p><div class="evidence-meta"><div><small>Nama file</small><b id="evidenceFile">Belum ada video</b></div><div><small>SHA-256 video asli</small><b id="evidenceHash">Belum dihitung</b></div></div><label class="evidence-label">Jenis kejadian<select id="eventType"><option>Gerakan mendadak</option><option>Perubahan posisi / terjatuh (perlu verifikasi)</option><option>Interaksi dengan benda (perlu verifikasi)</option><option>Orang masuk / keluar area</option><option>Bagian video tidak terlihat jelas</option><option>Catatan umum</option></select></label><label class="evidence-label">Catatan pengamat<textarea id="eventNote" rows="2" placeholder="Tuliskan apa yang terlihat, tanpa menyimpulkan hal yang belum pasti..."></textarea></label><div class="actions"><button class="btn" id="addMarker" disabled>Tambahkan penanda pada waktu video</button><button class="btn" id="exportEvidence" disabled>Ekspor catatan peninjauan</button></div><div id="markerList" class="marker-list"><p class="report-empty">Belum ada penanda kejadian.</p></div><p class="evidence-footnote">Simpan file video asli secara terpisah. Hash membantu memeriksa apakah file berubah, tetapi tidak membuktikan keaslian sumber atau kebenaran suatu kejadian.</p></section><section class="light-panel age-panel"><b>Konteks kelompok usia (opsional)</b><small>Pilih hanya jika usia diketahui dari pengguna/wali. Aplikasi tidak menebak usia atau status anak dari penampilan.</small><select id="ageContext"><option value="Tidak diketahui">Tidak diketahui</option><option value="Anak-anak (di bawah 13 tahun)">Anak-anak (di bawah 13 tahun)</option><option value="Remaja (13–17 tahun)">Remaja (13–17 tahun)</option><option value="Dewasa (18 tahun ke atas)">Dewasa (18 tahun ke atas)</option></select></section>
      <section class="report-panel" id="reportPanel"><div class="report-heading"><div><span class="report-kicker">AI ACTIVITY REPORT</span><h2>Laporan hasil analisis</h2></div><button class="btn" id="reportDownload" disabled>Unduh laporan</button></div><div id="reportContent" class="report-content"><p class="report-empty">Laporan akan dibuat setelah video selesai dianalisis.</p></div></section><section class="object-panel"><div class="evidence-title"><div><span class="report-kicker">PENGENALAN OBJEK</span><h2>Objek yang terlihat</h2></div><span class="light-badge">BETA</span></div><p class="evidence-intro">Mendeteksi kategori benda umum yang terlihat pada cuplikan video. Hasil deteksi tidak membuktikan kepemilikan, sentuhan, atau tindakan terhadap benda.</p><div id="objectSummary" class="object-summary"><p class="report-empty">Objek akan ditampilkan setelah analisis.</p></div><div id="objectEvents" class="object-events"></div><div class="track-heading">Riwayat lintasan objek</div><div id="trackSummary" class="track-summary"><p class="report-empty">Lintasan objek akan muncul setelah analisis.</p></div><div class="track-heading">Kedekatan tangan dengan objek (indikasi)</div><div id="proximitySummary" class="track-summary"><p class="report-empty">Indikasi kedekatan akan muncul setelah analisis.</p></div></section><section class="signal-panel"><div class="evidence-title"><div><span class="report-kicker">AUTOMATIC REVIEW</span><h2>Sinyal gerakan untuk ditinjau</h2></div><span class="light-badge">BETA</span></div><p class="evidence-intro">Sistem menandai perubahan pose yang cukup besar agar dapat diperiksa. Penanda bukan bukti jatuh, kekerasan, kecelakaan, atau penyebab kejadian.</p><div id="signalList"><p class="report-empty">Sinyal akan muncul setelah analisis gerakan.</p></div></section><section class="activity-panel"><h2>Deteksi aktivitas awal</h2><div id="activitySummary" class="activity-summary">Analisis video untuk melihat perkiraan aktivitas.</div><div id="activityTimeline" class="activity-timeline"></div><p class="activity-hint">Label aktivitas saat ini berbasis aturan gerakan tubuh dan masih berupa perkiraan. Interaksi dengan benda belum dapat dipastikan hanya dari pose tubuh.</p></section><section class="activity-panel"><h2>Garis waktu gabungan</h2><p class="activity-hint">Menggabungkan aktivitas pose, deteksi objek, indikasi kedekatan, sinyal otomatis, dan penanda pengamat berdasarkan waktu video.</p><div id="unifiedTimeline" class="activity-timeline"><p class="report-empty">Garis waktu akan dibuat setelah analisis.</p></div></section><section class="activity-panel replay-panel"><h2>Putar ulang sekitar kejadian</h2><p class="activity-hint">Pilih kejadian pada garis waktu, lalu putar bagian video sebelum dan sesudahnya.</p><div class="compare-controls"><label>Sebelum (detik)<input id="replayBefore" type="number" min="0" max="60" step="1" value="5"></label><label>Sesudah (detik)<input id="replayAfter" type="number" min="1" max="60" step="1" value="5"></label><button class="btn" id="replayEvent" disabled>Putar ulang kejadian</button></div><button class="btn" id="exportEventClip" disabled>Ekspor klip video</button><div id="replayStatus" class="activity-hint">Pilih kejadian pada garis waktu terlebih dahulu.</div></section><section class="activity-panel compare-panel"><h2>Perbandingan dua cuplikan</h2><p class="activity-hint">Pilih dua waktu dari video yang sama untuk membandingkan frame asli secara berdampingan.</p><div class="compare-controls"><label>Cuplikan A (detik)<input id="compareTimeA" type="number" min="0" step="0.1" value="0"></label><label>Cuplikan B (detik)<input id="compareTimeB" type="number" min="0" step="0.1" value="2"></label><button class="btn" id="compareFrames" disabled>Bandingkan frame</button></div><div id="compareStatus" class="activity-hint">Pilih video terlebih dahulu.</div><div id="compareResult" class="compare-result"><div class="compare-card"><b>Cuplikan A</b><span>Belum diambil</span></div><div class="compare-card"><b>Cuplikan B</b><span>Belum diambil</span></div></div></section><div class="table-wrap"><table><thead><tr><th>Waktu (detik)</th><th>Siku kiri</th><th>Siku kanan</th><th>Lutut kiri</th><th>Lutut kanan</th></tr></thead><tbody id="rows"><tr><td colspan="5">Belum ada data analisis.</td></tr></tbody></table></div>
    </section>
    <aside class="panel">
      <h2>Ringkasan gerakan</h2>
      <div class="stats">
        <div class="stat"><small>Pose terdeteksi</small><strong id="frames">0</strong><span>sampel frame</span></div>
        <div class="stat"><small>Durasi video</small><strong id="duration">—</strong><span>menit:detik</span></div>
        <div class="stat"><small>Siku kiri</small><strong id="elbow">—</strong><span>rata-rata sudut</span></div>
        <div class="stat"><small>Lutut kiri</small><strong id="knee">—</strong><span>rata-rata sudut</span></div>
      </div>
      <div class="metric-list"><div class="metric"><span>Model</span><b>MediaPipe Pose</b></div><div class="metric"><span>Landmark tubuh</span><b>33 titik</b></div><div class="metric"><span>Interval sampel</span><b>± 0,20 detik</b></div><div class="metric"><span>Status</span><b id="modelState">Belum dimuat</b></div></div>
      <div class="note">Catatan: sudut adalah estimasi 2D dari landmark video, bukan pengukuran klinis. Hasil dapat berubah karena sudut kamera, pencahayaan, pakaian, dan bagian tubuh yang tertutup.</div>
    </aside>
  </div>
</div>`;


function secretUtf8ToBinary(value){return [...new TextEncoder().encode(value)].map(byte=>byte.toString(2).padStart(8,'0')).join(' ');}
function secretBinaryToUtf8(value){const clean=value.trim();if(!clean)return '';const groups=clean.split(/[\s,]+/).filter(Boolean);if(groups.some(group=>!/^[01]{8}$/.test(group)))throw new Error('Kode biner harus berupa kelompok 8 bit, misalnya 01001000 01101001.');return new TextDecoder('utf-8',{fatal:true}).decode(new Uint8Array(groups.map(group=>parseInt(group,2))));}
function secretToBase64(value){const bytes=new TextEncoder().encode(value);let binary='';bytes.forEach(byte=>binary+=String.fromCharCode(byte));return btoa(binary);}
function secretFromBase64(value){const binary=atob(value.replace(/\s+/g,''));return new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(binary,char=>char.charCodeAt(0)));}
function secretRot13(value){return value.replace(/[a-zA-Z]/g,char=>String.fromCharCode((char<='Z'?65:97)+((char.charCodeAt(0)-(char<='Z'?65:97)+13)%26)));}
let secretProgressHideTimer=null;
function setSecretProgress(percent,label,visible=true){
 const wrap=document.querySelector('#secretProgress'),fill=document.querySelector('#secretProgressFill'),value=document.querySelector('#secretProgressValue'),bar=document.querySelector('#secretProgressBar');
 if(!wrap)return;
 if(secretProgressHideTimer){clearTimeout(secretProgressHideTimer);secretProgressHideTimer=null;}
 wrap.hidden=!visible;
 const amount=Math.max(0,Math.min(100,Math.round(percent)));
 fill.style.width=amount+'%';value.textContent=amount+'%';bar.setAttribute('aria-valuenow',String(amount));
 document.querySelector('#secretProgressLabel').textContent=label||'Memproses…';
 if(visible&&amount>=100){
  secretProgressHideTimer=setTimeout(()=>{wrap.hidden=true;secretProgressHideTimer=null;},900);
 }
}
const secretNextFrame=()=>new Promise(resolve=>requestAnimationFrame(()=>resolve()));
async function processSecretMessage(){
 const input=document.querySelector('#secretInput').value,format=document.querySelector('#secretFormat').value,mode=document.querySelector('#secretMode').value,output=document.querySelector('#secretOutput'),status=document.querySelector('#secretStatus'),button=document.querySelector('#secretConvert');
 button.disabled=true;
 try{
  if(!input.trim())throw new Error('Masukkan pesan atau kode terlebih dahulu.');
  status.textContent='Menyiapkan proses…';setSecretProgress(8,'Menyiapkan pesan');await secretNextFrame();
  setSecretProgress(35,mode==='encode'?'Mengubah tulisan menjadi kode':'Membaca kode menjadi tulisan');await secretNextFrame();
  let result='';
  if(format==='binary')result=mode==='encode'?secretUtf8ToBinary(input):secretBinaryToUtf8(input);
  if(format==='base64')result=mode==='encode'?secretToBase64(input):secretFromBase64(input);
  if(format==='rot13')result=secretRot13(input);
  setSecretProgress(88,'Menyiapkan hasil');await secretNextFrame();
  output.value=result;
  ['secretCopy','secretDownload','secretUseOutput'].forEach(id=>document.querySelector('#'+id).disabled=!result);
  status.textContent=mode==='encode'?'Berhasil diubah menjadi '+({binary:'kode biner',base64:'Base64',rot13:'ROT13'}[format])+'.':'Berhasil diterjemahkan kembali menjadi teks.';
  setSecretProgress(100,'Selesai');
 }catch(error){output.value='';['secretCopy','secretDownload','secretUseOutput'].forEach(id=>document.querySelector('#'+id).disabled=true);status.textContent='Tidak dapat memproses: '+error.message;setSecretProgress(100,'Proses gagal');}
 finally{button.disabled=false;}
}
const appShell=document.querySelector('.shell');
function switchAppView(view){
 if(view!=='photo')closeMarkCamera();
 appShell.dataset.activeView=view;
 const buttons={motion:document.querySelector('#motionMenuBtn'),secret:document.querySelector('#secretMenuBtn'),photo:document.querySelector('#photoMenuBtn')};
 Object.entries(buttons).forEach(([key,button])=>{button.classList.toggle('active',key===view);if(key===view)button.setAttribute('aria-current','page');else button.removeAttribute('aria-current');});
 window.scrollTo({top:0,behavior:'smooth'});
}
document.querySelector('#motionMenuBtn').addEventListener('click',()=>switchAppView('motion'));
document.querySelector('#secretMenuBtn').addEventListener('click',()=>switchAppView('secret'));
document.querySelector('#photoMenuBtn').addEventListener('click',()=>switchAppView('photo'));
document.querySelector('#secretConvert').addEventListener('click',processSecretMessage);
function updateSecretModeUI(){
 const decoding=document.querySelector('#secretMode').value==='decode';
 const formatNames={binary:'Bilangan biner (0 dan 1)',base64:'Kode Base64',rot13:'Kode ROT13'};
 document.querySelector('#secretModeGuide').textContent=decoding?'Tempel kode yang kamu terima. Pilih jenis kode yang sesuai, lalu ubah menjadi pesan yang bisa dibaca.':'Ketik pesan biasa. Pilih bentuk kode yang kamu inginkan, lalu hasilnya bisa disalin atau diunduh.';
 document.querySelector('#secretFormatLabel').textContent=decoding?'LANGKAH 2 · PILIH JENIS KODE YANG KAMU PUNYA':'LANGKAH 2 · PILIH KODE YANG AKAN DIBUAT';
 document.querySelector('#secretInputLabel').textContent=decoding?'LANGKAH 3 · TEMPEL KODE DI SINI':'LANGKAH 3 · TULIS PESAN BIASA';
 document.querySelector('#secretOutputLabel').textContent=decoding?'HASIL PESAN · SIAP DIBACA ATAU DISALIN':'HASIL KODE · SIAP DISALIN ATAU DIUNDUH';
 document.querySelector('#secretInput').placeholder=decoding?(document.querySelector('#secretFormat').value==='binary'?'Contoh: 01001000 01101001':document.querySelector('#secretFormat').value==='base64'?'Tempel kode Base64 di sini':'Tempel kode ROT13 di sini'):'Contoh: Halo, apa kabar?';
 document.querySelector('#secretOutput').placeholder=decoding?'Pesan yang sudah dibaca akan muncul di sini…':'Kode hasil perubahan akan tampil di sini…';
}
document.querySelector('#secretMode').addEventListener('change',updateSecretModeUI);
document.querySelector('#secretFormat').addEventListener('change',updateSecretModeUI);
function invalidateSecretResult(){document.querySelector('#secretOutput').value='';['secretCopy','secretDownload','secretUseOutput'].forEach(id=>document.querySelector('#'+id).disabled=true);}
document.querySelector('#secretInput').addEventListener('input',invalidateSecretResult);
document.querySelector('#secretMode').addEventListener('change',invalidateSecretResult);
document.querySelector('#secretFormat').addEventListener('change',invalidateSecretResult);
updateSecretModeUI();
document.querySelector('#secretClear').addEventListener('click',()=>{setSecretProgress(0,'',false);document.querySelector('#secretInput').value='';document.querySelector('#secretOutput').value='';document.querySelector('#secretStatus').textContent='Kolom sudah dikosongkan. Silakan mulai lagi.';['secretCopy','secretDownload','secretUseOutput'].forEach(id=>document.querySelector('#'+id).disabled=true);document.querySelector('#secretFile').value='';});
document.querySelector('#secretCopy').addEventListener('click',async()=>{setSecretProgress(20,'Menyalin hasil');try{await navigator.clipboard.writeText(document.querySelector('#secretOutput').value);document.querySelector('#secretStatus').textContent='Hasil berhasil disalin.';setSecretProgress(100,'Penyalinan selesai');}catch(error){document.querySelector('#secretStatus').textContent='Salin otomatis tidak tersedia. Pilih hasil lalu salin secara manual.';setSecretProgress(100,'Salin manual diperlukan');}});
document.querySelector('#secretDownload').addEventListener('click',()=>{setSecretProgress(25,'Menyiapkan paket unduhan');const payload={app:'AI Motion Analyzer - Secret Messages',version:1,format:document.querySelector('#secretFormat').value,contentType:document.querySelector('#secretMode').value==='encode'?'encoded':'decoded',content:document.querySelector('#secretOutput').value};const blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download='pesan-rahasia-'+payload.format+'.json';link.click();setSecretProgress(100,'Paket siap diunduh');setTimeout(()=>URL.revokeObjectURL(url),1000);});
document.querySelector('#secretUseOutput').addEventListener('click',()=>{document.querySelector('#secretInput').value=document.querySelector('#secretOutput').value;document.querySelector('#secretMode').value=document.querySelector('#secretMode').value==='encode'?'decode':'encode';updateSecretModeUI();document.querySelector('#secretStatus').textContent='Hasil dipindahkan ke kolom masukan. Mode juga disesuaikan; tekan Ubah sekarang untuk melanjutkan.';});
document.querySelector('#secretFile').addEventListener('change',async event=>{const file=event.target.files?.[0];if(!file)return;try{setSecretProgress(10,'Membaca file pesan');if(file.size>2*1024*1024)throw new Error('Ukuran file maksimal 2 MB.');const text=await file.text();setSecretProgress(70,'Memeriksa isi file');if(file.name.toLowerCase().endsWith('.json')){const packageData=JSON.parse(text);if(packageData.app!=='AI Motion Analyzer - Secret Messages'||!['binary','base64','rot13'].includes(packageData.format)||typeof packageData.content!=='string')throw new Error('File paket pesan tidak dikenali atau tidak lengkap.');document.querySelector('#secretFormat').value=packageData.format;document.querySelector('#secretMode').value=packageData.contentType==='encoded'?'decode':'encode';document.querySelector('#secretInput').value=packageData.content;document.querySelector('#secretStatus').textContent='Paket pesan berhasil dimuat. Jenis kode dan tindakan sudah dipilih otomatis. Tekan Ubah sekarang untuk melihat hasil.';setSecretProgress(100,'File berhasil dimuat');}else{document.querySelector('#secretInput').value=text;document.querySelector('#secretMode').value='decode';document.querySelector('#secretStatus').textContent='File teks berhasil dimuat. Pilih jenis kode yang digunakan saat membuatnya, lalu tekan Ubah sekarang.';setSecretProgress(100,'File berhasil dimuat');}}catch(error){document.querySelector('#secretStatus').textContent='File tidak dapat dimuat: '+error.message;setSecretProgress(100,'File gagal dimuat');}event.target.value='';});


const aesTextEncoder=new TextEncoder(),aesTextDecoder=new TextDecoder('utf-8',{fatal:true});
function aesB64(bytes){let x='';bytes.forEach(b=>x+=String.fromCharCode(b));return btoa(x);}
function aesUnB64(value){return Uint8Array.from(atob(value),c=>c.charCodeAt(0));}
async function aesKey(pass,salt){const material=await crypto.subtle.importKey('raw',aesTextEncoder.encode(pass),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:310000,hash:'SHA-256'},material,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);}
async function runAes(){
 const mode=document.querySelector('#aesMode').value,pass=document.querySelector('#aesPassword').value,input=document.querySelector('#aesInput').value,out=document.querySelector('#aesOutput'),status=document.querySelector('#aesStatus'),btn=document.querySelector('#aesProcess');
 btn.disabled=true;out.value='';
 try{
  if(!crypto.subtle)throw Error('Web Crypto tidak tersedia. Buka situs melalui HTTPS dan browser terbaru.');
  if(pass.length<10)throw Error('Passphrase minimal 10 karakter.');
  if(!input.trim())throw Error('Masukkan pesan atau paket JSON.');
  status.textContent='Memproses secara lokal…';let result;
  if(mode==='encrypt'){
   const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12)),key=await aesKey(pass,salt);
   const cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,aesTextEncoder.encode(input));
   result=JSON.stringify({app:'AI Motion Analyzer - Secret Messages',version:1,format:'aes-256-gcm',kdf:'PBKDF2-SHA-256',iterations:310000,salt:aesB64(salt),iv:aesB64(iv),ciphertext:aesB64(new Uint8Array(cipher))},null,2);
  }else{
   const p=JSON.parse(input);
   if(p.app!=='AI Motion Analyzer - Secret Messages'||p.version!==1||p.format!=='aes-256-gcm'||p.kdf!=='PBKDF2-SHA-256'||p.iterations!==310000)throw Error('Paket tidak dikenali atau tidak lengkap.');
   const salt=aesUnB64(p.salt),iv=aesUnB64(p.iv),data=aesUnB64(p.ciphertext);
   if(salt.length!==16||iv.length!==12||data.length<16)throw Error('Struktur paket tidak valid.');
   const key=await aesKey(pass,salt),plain=await crypto.subtle.decrypt({name:'AES-GCM',iv},key,data);result=aesTextDecoder.decode(plain);
  }
  out.value=result;
  ['aesCopy','aesDownload','aesUse'].forEach(id=>document.querySelector('#'+id).disabled=false);
  status.textContent=mode==='encrypt'?'Enkripsi berhasil. Simpan paket dan passphrase secara terpisah.':'Dekripsi berhasil.';
 }catch(e){status.textContent='Gagal: '+(e.name==='OperationError'?'Passphrase salah atau paket rusak.':e.message);['aesCopy','aesDownload','aesUse'].forEach(id=>document.querySelector('#'+id).disabled=true);}
 finally{btn.disabled=false;}
}
function updateAesUI(){const dec=document.querySelector('#aesMode').value==='decrypt';document.querySelector('#aesInputLabel').textContent=dec?'TEMPEL PAKET JSON TERENKRIPSI':'PESAN YANG AKAN DIENKRIPSI';document.querySelector('#aesInput').placeholder=dec?'Tempel seluruh isi paket JSON…':'Tulis pesan rahasia…';document.querySelector('#aesProcess').textContent=dec?'Dekripsi sekarang':'Enkripsi sekarang';}
document.querySelector('#aesMode').addEventListener('change',updateAesUI);
function invalidateAesResult(){document.querySelector('#aesOutput').value='';['aesCopy','aesDownload','aesUse'].forEach(id=>document.querySelector('#'+id).disabled=true);}
document.querySelector('#aesInput').addEventListener('input',invalidateAesResult);
document.querySelector('#aesMode').addEventListener('change',invalidateAesResult);
updateAesUI();

document.querySelector('#aesPackageFile').addEventListener('change',async event=>{
 const file=event.target.files?.[0];if(!file)return;
 const status=document.querySelector('#aesStatus');
 try{
  if(file.size>2*1024*1024)throw Error('Ukuran paket maksimal 2 MB.');
  if(!file.name.toLowerCase().endsWith('.json'))throw Error('Pilih file berekstensi .json.');
  status.textContent='Membaca paket JSON…';
  const raw=await file.text(),pkg=JSON.parse(raw);
  if(pkg.app!=='AI Motion Analyzer - Secret Messages'||pkg.version!==1||pkg.format!=='aes-256-gcm'||pkg.kdf!=='PBKDF2-SHA-256'||pkg.iterations!==310000||typeof pkg.salt!=='string'||typeof pkg.iv!=='string'||typeof pkg.ciphertext!=='string')throw Error('File bukan paket AES-256 yang dikenali atau strukturnya tidak lengkap.');
  document.querySelector('#aesInput').value=raw;
  document.querySelector('#aesMode').value='decrypt';updateAesUI();
  document.querySelector('#aesFileName').textContent=file.name;
  status.textContent='Paket berhasil dimuat. Masukkan passphrase lalu tekan Dekripsi sekarang.';
 }catch(error){status.textContent='File tidak dapat dimuat: '+error.message;}
 event.target.value='';
});
document.querySelector('#aesProcess').addEventListener('click',runAes);
document.querySelector('#aesClear').addEventListener('click',()=>{['aesPassword','aesInput','aesOutput'].forEach(id=>document.querySelector('#'+id).value='');document.querySelector('#aesStatus').textContent='Kolom dibersihkan.';['aesCopy','aesDownload','aesUse'].forEach(id=>document.querySelector('#'+id).disabled=true);});
document.querySelector('#aesCopy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(document.querySelector('#aesOutput').value);document.querySelector('#aesStatus').textContent='Hasil disalin.';}catch{document.querySelector('#aesStatus').textContent='Salin manual: pilih teks hasil.';}});
document.querySelector('#aesDownload').addEventListener('click',()=>{const blob=new Blob([document.querySelector('#aesOutput').value],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='secret-message-aes256.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
document.querySelector('#aesUse').addEventListener('click',()=>{document.querySelector('#aesInput').value=document.querySelector('#aesOutput').value;document.querySelector('#aesMode').value=document.querySelector('#aesMode').value==='encrypt'?'decrypt':'encrypt';updateAesUI();});


function validateAesPackage(p){if(!p||p.app!=='AI Motion Analyzer - Secret Messages'||p.version!==1||p.format!=='aes-256-gcm'||p.kdf!=='PBKDF2-SHA-256'||p.iterations!==310000||typeof p.salt!=='string'||typeof p.iv!=='string'||typeof p.ciphertext!=='string')throw Error('Paket AES-256 tidak dikenali atau strukturnya tidak lengkap.');const salt=aesUnB64(p.salt),iv=aesUnB64(p.iv),cipher=aesUnB64(p.ciphertext);if(salt.length!==16||iv.length!==12||cipher.length<16)throw Error('Struktur paket AES-256 tidak valid.');return p;}
function updateQrMode(){const aes=document.querySelector('#qrMode').value==='aes';document.querySelector('#qrInputLabel').textContent=aes?'PAKET AES-256 TERENKRIPSI (JSON)':'PESAN YANG AKAN DIBUAT MENJADI QR';document.querySelector('#qrInput').placeholder=aes?'Pilih paket JSON AES atau tempel seluruh isinya…':'Tulis pesan yang ingin dimasukkan ke QR…';}
document.querySelector('#qrMode').addEventListener('change',updateQrMode);
function invalidateQrResult(){document.querySelector('#qrResult').hidden=true;}
document.querySelector('#qrInput').addEventListener('input',invalidateQrResult);
document.querySelector('#qrMode').addEventListener('change',invalidateQrResult);
updateQrMode();
document.querySelector('#qrPackageFile').addEventListener('change',async event=>{const file=event.target.files?.[0];if(!file)return;try{if(file.size>2*1024*1024)throw Error('Ukuran file maksimal 2 MB.');const raw=await file.text(),p=JSON.parse(raw);validateAesPackage(p);document.querySelector('#qrMode').value='aes';updateQrMode();document.querySelector('#qrInput').value=raw;document.querySelector('#qrFileName').textContent=file.name;document.querySelector('#qrStatus').textContent='Paket AES berhasil dimuat. Buat kode QR untuk membagikannya.';}catch(e){document.querySelector('#qrStatus').textContent='File tidak dapat dimuat: '+e.message;}event.target.value='';});
document.querySelector('#qrGenerate').addEventListener('click',async()=>{const input=document.querySelector('#qrInput').value.trim(),mode=document.querySelector('#qrMode').value,status=document.querySelector('#qrStatus'),canvas=document.querySelector('#qrCanvas');try{if(!input)throw Error('Masukkan teks atau paket terlebih dahulu.');if(mode==='aes'){const p=JSON.parse(input);validateAesPackage(p);}if(new TextEncoder().encode(input).length>1800)throw Error('Isi terlalu panjang untuk QR yang mudah dipindai. Maksimal 1.800 byte UTF-8.');status.textContent='Membuat kode QR…';await QRCode.toCanvas(canvas,input,{errorCorrectionLevel:'M',margin:3,width:320,color:{dark:'#061b16',light:'#ffffff'}});document.querySelector('#qrResult').hidden=false;status.textContent='Kode QR berhasil dibuat. Pindai dengan kamera untuk menguji isinya.';}catch(e){document.querySelector('#qrResult').hidden=true;status.textContent='QR gagal dibuat: '+e.message;}});
document.querySelector('#qrDownload').addEventListener('click',()=>{const canvas=document.querySelector('#qrCanvas'),a=document.createElement('a');a.href=canvas.toDataURL('image/png');a.download='secret-message-qr.png';a.click();});
document.querySelector('#qrClear').addEventListener('click',()=>{document.querySelector('#qrInput').value='';document.querySelector('#qrPackageFile').value='';document.querySelector('#qrFileName').textContent='Opsional untuk paket AES';document.querySelector('#qrResult').hidden=true;document.querySelector('#qrStatus').textContent='Kolom QR dibersihkan.';});


const secretToolDescriptions={encoding:'Encoding mengubah bentuk teks menjadi Binary, Base64, atau ROT13. Ini bukan enkripsi keamanan.',qr:'QR Message mengubah teks atau paket AES-256 menjadi gambar QR yang bisa dipindai. Untuk pesan rahasia, gunakan paket AES.',aes:'AES-256-GCM melindungi isi pesan dengan passphrase. Simpan passphrase secara terpisah dari paket terenkripsi.'};

// Privacy-first: remove any legacy local history from earlier versions.
try{localStorage.removeItem('ai-motion-secret-history-v1');}catch{}
function selectSecretTool(tool){
 document.querySelectorAll('.secret-tool-tab').forEach(button=>{const active=button.dataset.tool===tool;button.classList.toggle('active',active);button.setAttribute('aria-selected',String(active));});
 document.querySelectorAll('.secret-tool-panel').forEach(panel=>panel.classList.toggle('active',panel.id==='secretTool'+tool.charAt(0).toUpperCase()+tool.slice(1)));
 document.querySelector('#secretToolDescription').textContent=secretToolDescriptions[tool];
}
document.querySelectorAll('.secret-tool-tab').forEach(button=>button.addEventListener('click',()=>selectSecretTool(button.dataset.tool)));
selectSecretTool('encoding');


/* Photo Marking — fixed portrait 9:16 using uploaded frame asset */
let markingImage=null,markingUrl=null,markCameraStream=null,markFrameReady=false,markGpsWatch=null,markGeoTimer=null,markLastGeo=null,markLastReverse=0,markLivePlace='Mencari lokasi…',markLiveCoords='Menunggu GPS…';
const markCanvas=document.querySelector('#markPhotoCanvas'),markCtx=markCanvas.getContext('2d');
const markCameraPanel=document.querySelector('#markCameraPanel'),markCameraVideo=document.querySelector('#markCameraVideo'),markCameraFrame=document.querySelector('#markCameraFrame');
const markFrameImage=new Image(),markFrameCanvas=document.createElement('canvas'),markFrameCtx=markFrameCanvas.getContext('2d');
const MARK_FRAME_URL=markFrameAssetUrl;
markFrameImage.onload=()=>{markFrameCanvas.width=markFrameImage.naturalWidth;markFrameCanvas.height=markFrameImage.naturalHeight;markFrameCtx.drawImage(markFrameImage,0,0);const fw=markFrameCanvas.width,fh=markFrameCanvas.height;markFrameCtx.clearRect(Math.round(fw*.044),Math.round(fh*.095),Math.round(fw*.912),Math.round(fh*.712));markFrameReady=true;markCameraFrame.src=markFrameCanvas.toDataURL('image/png');if(markingImage)drawMarkedPhoto();};
markFrameImage.onerror=()=>{markFrameReady=false;document.querySelector('#markStatus').textContent='Bingkai gagal dimuat dari aset aplikasi. Muat ulang halaman atau periksa koneksi.';};
markFrameImage.src=MARK_FRAME_URL;
function closeMarkCamera(){if(markCameraStream){markCameraStream.getTracks().forEach(track=>track.stop());markCameraStream=null;}if(markGpsWatch!==null&&navigator.geolocation){navigator.geolocation.clearWatch(markGpsWatch);markGpsWatch=null;}if(markGeoTimer){clearInterval(markGeoTimer);markGeoTimer=null;}markCameraVideo.srcObject=null;markCameraPanel.hidden=true;document.body.classList.remove('mark-camera-open');}
/* Pre-camera report setup — saved locally on this device */
const PM_STAFF_KEY='photo-marking-staff-v1';
let markReportStatus='keluar';
function pmLoadStaff(){
 let names=[];try{names=JSON.parse(localStorage.getItem(PM_STAFF_KEY)||'[]');}catch{}
 const select=document.querySelector('#markStaffSelect');select.innerHTML='<option value="">Pilih petugas tersimpan</option>';
 names.forEach(name=>{const o=document.createElement('option');o.value=name;o.textContent=name;select.appendChild(o);});
}
function pmReportText(){
 const count=Math.max(1,Math.min(999,Number(document.querySelector('#markCount').value)||1));
 const activity=document.querySelector('#markActivity').value;
 const verb=markReportStatus==='keluar'?'telah keluar dari dalam lapas':'telah kembali masuk ke dalam lapas';
 return 'Izin melaporkan pak, '+count+' orang '+activity+' '+verb+'.';
}
function pmUpdateReport(){
 document.querySelector('#markReportText').textContent=pmReportText();
 document.querySelector('#markStatusOut').classList.toggle('primary',markReportStatus==='keluar');
 document.querySelector('#markStatusIn').classList.toggle('primary',markReportStatus==='masuk');
 document.querySelector('#markStatusOut').setAttribute('aria-pressed',String(markReportStatus==='keluar'));
 document.querySelector('#markStatusIn').setAttribute('aria-pressed',String(markReportStatus==='masuk'));
}
pmLoadStaff();
document.querySelector('#markStaffSelect').addEventListener('change',e=>{if(e.target.value){document.querySelector('#markName').value=e.target.value;updateMarkLiveOverlay();}});
document.querySelector('#markSaveStaff').addEventListener('click',()=>{
 const name=document.querySelector('#markName').value.trim();if(!name){document.querySelector('#markStatus').textContent='Isi nama petugas terlebih dahulu.';return;}
 let names=[];try{names=JSON.parse(localStorage.getItem(PM_STAFF_KEY)||'[]');}catch{}
 if(!names.includes(name))names.push(name);
 localStorage.setItem(PM_STAFF_KEY,JSON.stringify(names));pmLoadStaff();document.querySelector('#markStaffSelect').value=name;
 document.querySelector('#markStatus').textContent='Nama petugas disimpan di perangkat ini.';
});
document.querySelector('#markCountMinus').addEventListener('click',()=>{const el=document.querySelector('#markCount');el.value=Math.max(1,(Number(el.value)||1)-1);pmUpdateReport();});
document.querySelector('#markCountPlus').addEventListener('click',()=>{const el=document.querySelector('#markCount');el.value=Math.min(999,(Number(el.value)||1)+1);pmUpdateReport();});
document.querySelector('#markCount').addEventListener('input',pmUpdateReport);
document.querySelector('#markActivity').addEventListener('change',pmUpdateReport);
document.querySelector('#markStatusOut').addEventListener('click',()=>{markReportStatus='keluar';pmUpdateReport();});
document.querySelector('#markStatusIn').addEventListener('click',()=>{markReportStatus='masuk';pmUpdateReport();});
document.querySelector('#markCopyReport').addEventListener('click',()=>{navigator.clipboard?.writeText(pmReportText()).then(()=>document.querySelector('#markStatus').textContent='Laporan berhasil disalin.').catch(()=>document.querySelector('#markStatus').textContent='Tidak dapat menyalin otomatis.');});
document.querySelector('#markSaveOpenCamera').addEventListener('click',()=>{
 const name=document.querySelector('#markName').value.trim();if(!name){document.querySelector('#markStatus').textContent='Isi nama petugas sebelum membuka kamera.';document.querySelector('#markName').focus();return;}
 const record={name,activity:document.querySelector('#markActivity').value,count:Math.max(1,Number(document.querySelector('#markCount').value)||1),status:markReportStatus,savedAt:new Date().toISOString()};
 localStorage.setItem('photo-marking-current-report-v1',JSON.stringify(record));
 document.querySelector('#markDate').value=markLocalDate(new Date());document.querySelector('#markStatus').textContent='Data laporan disimpan di perangkat. Membuka kamera…';
 document.querySelector('#markOpenCamera').click();
});
try{
 const saved=JSON.parse(localStorage.getItem('photo-marking-current-report-v1')||'null');
 if(saved){document.querySelector('#markName').value=saved.name||'';document.querySelector('#markActivity').value=saved.activity||'WBP Tamping Kebersihan';document.querySelector('#markCount').value=saved.count||1;markReportStatus=saved.status==='masuk'?'masuk':'keluar';}
}catch{}
pmUpdateReport();
function updateMarkLiveOverlay(){
 const now=new Date(),fmt=new Intl.DateTimeFormat('id-ID',{day:'2-digit',month:'2-digit',year:'numeric'}),tf=new Intl.DateTimeFormat('id-ID',{hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false});
 document.querySelector('#markLiveDate').textContent=fmt.format(now);
 document.querySelector('#markLiveTime').textContent=tf.format(now);
 document.querySelector('#markLiveOfficer').textContent=document.querySelector('#markName').value.trim()||'Petugas';
 document.querySelector('#markLivePlace').textContent=markLivePlace;
 document.querySelector('#markLiveCoords').textContent=markLiveCoords;
}
function markReverseLookup(lat,lon){
 const now=Date.now();if(now-markLastReverse<45000)return;markLastReverse=now;
 const url='https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat='+encodeURIComponent(lat)+'&lon='+encodeURIComponent(lon)+'&zoom=12&addressdetails=1';
 fetch(url,{headers:{'Accept':'application/json'}}).then(r=>{if(!r.ok)throw Error('reverse geocode failed');return r.json();}).then(data=>{
  const a=data.address||{},locality=a.city||a.town||a.village||a.municipality||a.suburb||a.county||'',region=a.state||a.province||'',country=a.country||'Indonesia';
  const parts=[locality,region,country].filter(Boolean);if(parts.length){markLivePlace=parts.join(', ');document.querySelector('#markPlace').value=markLivePlace;}
  updateMarkLiveOverlay();drawMarkedPhoto();
 }).catch(()=>{markLivePlace='Nama lokasi belum tersedia';updateMarkLiveOverlay();});
}
function startMarkLiveLocation(){
 markLivePlace='Mencari lokasi…';markLiveCoords='Menunggu GPS…';markLastGeo=null;markLastReverse=0;updateMarkLiveOverlay();
 if(!navigator.geolocation){markLivePlace='GPS tidak didukung';updateMarkLiveOverlay();return;}
 markGpsWatch=navigator.geolocation.watchPosition(p=>{
  const lat=p.coords.latitude,lon=p.coords.longitude;
  markLiveCoords=lat.toFixed(6)+', '+lon.toFixed(6);
  document.querySelector('#markCoords').value=markLiveCoords;
  const moved=!markLastGeo||Math.abs(lat-markLastGeo.lat)+Math.abs(lon-markLastGeo.lon)>0.001;
  if(moved){markLastGeo={lat,lon};markReverseLookup(lat,lon);}
  updateMarkLiveOverlay();drawMarkedPhoto();
 },e=>{markLivePlace=e.code===1?'Izin lokasi ditolak':'GPS belum tersedia';markLiveCoords='Koordinat belum tersedia';updateMarkLiveOverlay();},{enableHighAccuracy:true,maximumAge:5000,timeout:20000});
 markGeoTimer=setInterval(updateMarkLiveOverlay,1000);
}
function markLocalDate(d){const p=n=>String(n).padStart(2,'0');return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())+'T'+p(d.getHours())+':'+p(d.getMinutes());}
function drawCover(ctx,img,x,y,w,h){const sw=img.videoWidth||img.naturalWidth||img.width,sh=img.videoHeight||img.naturalHeight||img.height,sr=sw/sh,dr=w/h;let sx=0,sy=0,sw2=sw,sh2=sh;if(sr>dr){sw2=sh*dr;sx=(sw-sw2)/2;}else{sh2=sw/dr;sy=(sh-sh2)/2;}ctx.drawImage(img,sx,sy,sw2,sh2,x,y,w,h);}
function drawMarkedPhoto(){
 if(!markingImage)return;
 if(!markFrameReady){document.querySelector('#markPhotoEmpty').hidden=false;document.querySelector('#markStatus').textContent='Foto sudah diproses, tetapi bingkai belum siap dimuat.';return;}
 /* Compose a 3:4 share canvas while preserving the complete original 9:16 frame. */
 const fw=markFrameCanvas.width,fh=markFrameCanvas.height;
 const frameOutH=1440,frameOutW=Math.round(frameOutH*fw/fh);
 const frameOut=document.createElement('canvas');frameOut.width=frameOutW;frameOut.height=frameOutH;
 const fctx=frameOut.getContext('2d');
 const sx=frameOutW/fw,sy=frameOutH/fh;
 const px=Math.round(fw*.044),py=Math.round(fh*.095),pw=Math.round(fw*.912),ph=Math.round(fh*.712);
 fctx.save();fctx.scale(sx,sy);drawCover(fctx,markingImage,px,py,pw,ph);fctx.drawImage(markFrameCanvas,0,0);fctx.restore();
 const date=new Date(document.querySelector('#markDate').value||Date.now()),name=document.querySelector('#markName').value.trim(),place=document.querySelector('#markPlace').value.trim(),coords=document.querySelector('#markCoords').value.trim();
 const dateText=new Intl.DateTimeFormat('id-ID',{day:'2-digit',month:'2-digit',year:'numeric'}).format(date),timeText=new Intl.DateTimeFormat('id-ID',{hour:'2-digit',minute:'2-digit',hour12:false}).format(date);
 const font=Math.round(fw*.021*sx);fctx.fillStyle='#f7fbff';fctx.textBaseline='middle';fctx.font='600 '+font+'px Arial';
 const write=(txt,x,y,max)=>{if(txt)fctx.fillText(txt,Math.round(x*sx),Math.round(y*sy),Math.round(max*sx));};
 write(dateText,Math.round(fw*.125),Math.round(fh*.871),Math.round(fw*.19));
 write(timeText,Math.round(fw*.437),Math.round(fh*.871),Math.round(fw*.16));
 write(name,Math.round(fw*.72),Math.round(fh*.871),Math.round(fw*.23));
 write(place,Math.round(fw*.12),Math.round(fh*.956),Math.round(fw*.37));
 write(coords,Math.round(fw*.65),Math.round(fh*.956),Math.round(fw*.30));
 markCanvas.width=1080;markCanvas.height=1440;
 const out=markCanvas.getContext('2d');
 const bg=out.createLinearGradient(0,0,1080,1440);bg.addColorStop(0,'#0b1b2c');bg.addColorStop(.5,'#071321');bg.addColorStop(1,'#101b2a');
 out.fillStyle=bg;out.fillRect(0,0,1080,1440);
 const frameX=Math.round((1080-frameOutW)/2);
 out.drawImage(frameOut,frameX,0,frameOutW,1440);
 /* Subtle side rails complete the 3:4 share layout without cropping the frame. */
 out.fillStyle='#c69b3c';out.fillRect(0,0,5,1440);out.fillRect(1075,0,5,1440);
 document.querySelector('#markPhotoEmpty').hidden=true;document.querySelector('#markDownload').disabled=false;
}document.querySelector('#markOpenCamera').addEventListener('click',async()=>{
 const status=document.querySelector('#markStatus');
 if(!window.isSecureContext){status.textContent='Kamera memerlukan koneksi HTTPS. Buka situs GitHub Pages melalui https://.';return;}
 if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){status.textContent='Browser tidak menyediakan akses kamera. Buka situs ini di Chrome dan izinkan kamera.';return;}
 try{
  closeMarkCamera();status.textContent='Meminta izin kamera…';
  markCameraStream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:'environment'}});
  markCameraVideo.srcObject=markCameraStream;markCameraPanel.hidden=false;document.body.classList.add('mark-camera-open');
  await markCameraVideo.play();
  status.textContent=markFrameReady?'Kamera aktif dengan bingkai potret 9:16 dan GPS langsung.':'Kamera aktif. Bingkai sedang dimuat; foto tetap dapat diambil.';startMarkLiveLocation();
 }catch(error){
  closeMarkCamera();
  const reasons={NotAllowedError:'Izin kamera ditolak. Buka pengaturan situs di Chrome lalu izinkan Kamera.',NotFoundError:'Kamera tidak ditemukan pada perangkat.',NotReadableError:'Kamera sedang digunakan aplikasi lain. Tutup aplikasi kamera lain lalu coba lagi.',OverconstrainedError:'Pengaturan kamera tidak didukung perangkat. Coba lagi dengan kamera standar.',SecurityError:'Akses kamera diblokir oleh pengaturan keamanan browser.'};
  status.textContent='Kamera tidak dapat dibuka: '+(reasons[error.name]||error.message||'Terjadi kesalahan kamera.');
 }
});
document.querySelector('#markCloseCamera').addEventListener('click',closeMarkCamera);
document.querySelector('#markCapture').addEventListener('click',()=>{
 if(!markCameraVideo.videoWidth){document.querySelector('#markStatus').textContent='Kamera belum siap. Coba beberapa saat lagi.';return;}
 const shot=document.createElement('canvas');const pw=Math.round(markFrameCanvas.width*.912),ph=Math.round(markFrameCanvas.height*.712);shot.width=pw;shot.height=ph;const sc=shot.getContext('2d');drawCover(sc,markCameraVideo,0,0,pw,ph);
 shot.toBlob(blob=>{if(!blob){document.querySelector('#markStatus').textContent='Gagal mengambil foto dari kamera.';return;}if(markingUrl)URL.revokeObjectURL(markingUrl);markingUrl=URL.createObjectURL(blob);const img=new Image();img.onload=()=>{markingImage=img;document.querySelector('#markPhotoName').textContent='Foto kamera baru';document.querySelector('#markDate').value=markLocalDate(new Date());document.querySelector('#markCoords').value='';document.querySelector('#markPhotoEmpty').hidden=false;drawMarkedPhoto();document.querySelector('#markStatus').textContent=markFrameReady?'Foto berhasil diambil dan bingkai 9:16 diterapkan. Mengambil lokasi GPS otomatis…':'Foto berhasil diambil. Menunggu bingkai dimuat.';closeMarkCamera();markGetLocation(true);};img.onerror=()=>document.querySelector('#markStatus').textContent='Foto hasil kamera gagal dimuat.';img.src=markingUrl;},'image/jpeg',.95);
});
document.querySelector('#markPhotoFile').addEventListener('change',async e=>{
 const file=e.target.files?.[0];if(!file)return;if(!file.type.startsWith('image/')){document.querySelector('#markStatus').textContent='Pilih gambar yang valid.';return;}if(markingUrl)URL.revokeObjectURL(markingUrl);markingUrl=URL.createObjectURL(file);const img=new Image();
 img.onload=async()=>{markingImage=img;document.querySelector('#markPhotoName').textContent=file.name;let gps=null,exif=null;try{gps=await exifr.gps(file);exif=await exifr.parse(file,['DateTimeOriginal','CreateDate']);}catch{}const dt=exif?.DateTimeOriginal||exif?.CreateDate;document.querySelector('#markDate').value=dt instanceof Date?markLocalDate(dt):markLocalDate(new Date());document.querySelector('#markCoords').value=gps?.latitude!=null&&gps?.longitude!=null?gps.latitude.toFixed(6)+', '+gps.longitude.toFixed(6):'';drawMarkedPhoto();document.querySelector('#markStatus').textContent=(gps?'GPS EXIF ditemukan. ':'GPS EXIF tidak ditemukan. ')+(dt?'Waktu EXIF ditemukan.':'Waktu saat ini digunakan.')+' Bingkai potret 9:16 diterapkan.';};img.onerror=()=>document.querySelector('#markStatus').textContent='Foto tidak dapat dibuka.';img.src=markingUrl;e.target.value='';
});
['markName','markPlace','markDate','markCoords'].forEach(id=>document.querySelector('#'+id).addEventListener('input',()=>{if(id==='markName')updateMarkLiveOverlay();drawMarkedPhoto();}));
async function markGetLocation(auto=false){
 const status=document.querySelector('#markStatus'),placeInput=document.querySelector('#markPlace'),coordInput=document.querySelector('#markCoords');
 if(!navigator.geolocation){status.textContent='GPS tidak didukung browser.';return;}
 status.textContent=auto?'Mengambil lokasi GPS untuk foto…':'Meminta izin lokasi GPS…';
 navigator.geolocation.getCurrentPosition(async p=>{
  const lat=p.coords.latitude,lon=p.coords.longitude;
  coordInput.value=lat.toFixed(6)+', '+lon.toFixed(6);drawMarkedPhoto();
  status.textContent='Koordinat GPS berhasil diambil. Mencari nama daerah…';
  try{
   const url='https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat='+encodeURIComponent(lat)+'&lon='+encodeURIComponent(lon)+'&zoom=12&addressdetails=1';
   const response=await fetch(url,{headers:{'Accept':'application/json'}});
   if(!response.ok)throw new Error('Layanan peta tidak merespons');
   const data=await response.json(),a=data.address||{};
   const locality=a.city||a.town||a.village||a.municipality||a.suburb||a.county||'';
   const region=a.state||a.province||'';
   const country=a.country||'Indonesia',parts=[locality,region,country].filter(Boolean);
   if(parts.length)placeInput.value=parts.join(', ');
   drawMarkedPhoto();
   status.textContent=parts.length?'Lokasi otomatis: '+parts.join(', ')+'. Koordinat GPS juga sudah terisi.':'Koordinat tersimpan, tetapi nama daerah tidak ditemukan. Isi lokasi secara manual.';
  }catch(error){status.textContent='Koordinat GPS tersimpan, tetapi nama daerah otomatis gagal dimuat. Periksa internet atau isi lokasi manual.';}
 },e=>{
  const msg={1:'Izin lokasi ditolak. Izinkan akses lokasi di pengaturan situs Chrome.',2:'Sinyal GPS belum tersedia. Coba di area terbuka.',3:'Pengambilan GPS melewati batas waktu. Coba lagi.'};
  status.textContent=msg[e.code]||'Lokasi tidak tersedia: '+e.message;
 },{enableHighAccuracy:true,timeout:20000,maximumAge:0});
}
document.querySelector('#markGps').addEventListener('click',()=>markGetLocation(false));
document.querySelector('#markNow').addEventListener('click',()=>{document.querySelector('#markDate').value=markLocalDate(new Date());drawMarkedPhoto();});
document.querySelector('#markDownload').addEventListener('click',()=>{if(!markingImage)return;markCanvas.toBlob(blob=>{if(!blob)return;const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='photo-marking-3x4-'+Date.now()+'.jpg';a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);},'image/jpeg',.94);});
document.querySelector('#markReset').addEventListener('click',()=>{closeMarkCamera();markingImage=null;if(markingUrl)URL.revokeObjectURL(markingUrl);markingUrl=null;markCanvas.width=markCanvas.height=0;document.querySelector('#markPhotoFile').value='';document.querySelector('#markPhotoName').textContent='Belum ada foto dipilih';document.querySelector('#markPhotoEmpty').hidden=false;document.querySelector('#markDownload').disabled=true;document.querySelector('#markStatus').textContent='Pratinjau dibersihkan.';});
const video = document.querySelector('#video');
const stage = document.querySelector('#stage');
const canvas = document.querySelector('#overlay');
const ctx = canvas.getContext('2d');
const analysisCanvas=document.createElement('canvas');
const analysisCtx=analysisCanvas.getContext('2d',{willReadFrequently:true});
let lightingInfo={mean:null,label:'Belum diperiksa'};
const brightnessInput=document.querySelector('#brightness');
const contrastInput=document.querySelector('#contrast');
const autoLightInput=document.querySelector('#autoLight');
const statusEl = document.querySelector('#status');
const analyzeBtn = document.querySelector('#analyze');
const exportBtn = document.querySelector('#export');
let landmarker = null, objectDetector = null, samples = [], objectUrl = null, busy = false, originalFile = null, originalHash = null, eventMarkers = [], objectObservations = [], objectTracks = [], trackEvents = [], proximityObservations = [], selectedEventTime = null, replayEndTime = null;

const links = [[11,12],[11,13],[13,15],[12,14],[14,16],[11,23],[12,24],[23,24],[23,25],[25,27],[27,29],[29,31],[24,26],[26,28],[28,30],[30,32],[15,17],[15,19],[15,21],[16,18],[16,20],[16,22]];
const angle = (a,b,c) => {
  const v1=[a.x-b.x,a.y-b.y], v2=[c.x-b.x,c.y-b.y];
  const dot=v1[0]*v2[0]+v1[1]*v2[1], mag=Math.hypot(...v1)*Math.hypot(...v2);
  return mag ? Math.round(Math.acos(Math.max(-1,Math.min(1,dot/mag)))*180/Math.PI) : null;
};
const average = key => {
  const values=samples.map(s=>s[key]).filter(v=>v!==null && Number.isFinite(v));
  return values.length ? Math.round(values.reduce((a,b)=>a+b,0)/values.length)+'°' : '—';
};
const fmt = seconds => Number.isFinite(seconds) ? Math.floor(seconds/60)+':'+String(Math.floor(seconds%60)).padStart(2,'0') : '—';

function getVideoFilter(){ const bright=Number(brightnessInput.value), contrast=Number(contrastInput.value); return autoLightInput.checked ? 'brightness('+bright+'%) contrast('+contrast+'%)' : 'none'; }
function updateFilterLabels(){ document.querySelector('#brightValue').textContent=brightnessInput.value+'%'; document.querySelector('#contrastValue').textContent=contrastInput.value+'%'; video.style.filter=getVideoFilter(); }
function inspectLighting(){ if(!video.videoWidth||!video.videoHeight)return; const w=96,h=Math.max(1,Math.round(96*video.videoHeight/video.videoWidth)); analysisCanvas.width=w;analysisCanvas.height=h;analysisCtx.filter='none';analysisCtx.drawImage(video,0,0,w,h);const data=analysisCtx.getImageData(0,0,w,h).data;let total=0;for(let i=0;i<data.length;i+=4)total+=.2126*data[i]+.7152*data[i+1]+.0722*data[i+2];const mean=total/(data.length/4);lightingInfo={mean,label:mean<55?'Gelap':mean<90?'Agak gelap':'Cukup terang'};document.querySelector('#lightStatus').textContent='Rata-rata cahaya: '+Math.round(mean)+'/255 · '+lightingInfo.label;document.querySelector('#lightBadge').textContent=lightingInfo.label;if(mean<90){autoLightInput.checked=true;brightnessInput.value=mean<55?'150':'125';contrastInput.value='115';}updateFilterLabels(); }
function drawAnalysisFrame(){analysisCanvas.width=video.videoWidth;analysisCanvas.height=video.videoHeight;analysisCtx.filter=getVideoFilter();analysisCtx.drawImage(video,0,0,analysisCanvas.width,analysisCanvas.height);analysisCtx.filter='none';return analysisCanvas;}
function fitVideoFrame() {
  if (!video.videoWidth || !video.videoHeight) return;
  const ratio=video.videoWidth/video.videoHeight;
  // Keep the stage in the same aspect ratio as the uploaded video.
  // Portrait videos become narrower/taller; landscape videos use the available width.
  stage.style.aspectRatio=String(ratio);
  stage.style.width=`min(100%, calc(70vh * ${ratio}))`;
  stage.style.maxHeight='70vh';
  canvas.width=video.videoWidth;
  canvas.height=video.videoHeight;
  canvas.style.width='100%';
  canvas.style.height='100%';
}
function draw(landmarks) {
  const w=canvas.width, h=canvas.height;
  ctx.clearRect(0,0,w,h);
  ctx.lineWidth=Math.max(3,w/360);
  ctx.strokeStyle='#f2c66d'; ctx.fillStyle='#fff1c9';
  for (const [a,b] of links) {
    if ((landmarks[a].visibility ?? 1)<.35 || (landmarks[b].visibility ?? 1)<.35) continue;
    ctx.beginPath(); ctx.moveTo(landmarks[a].x*w,landmarks[a].y*h); ctx.lineTo(landmarks[b].x*w,landmarks[b].y*h); ctx.stroke();
  }
  for (const p of landmarks) {
    if ((p.visibility ?? 1)<.35) continue;
    ctx.beginPath(); ctx.arc(p.x*w,p.y*h,Math.max(3,w/180),0,Math.PI*2); ctx.fill();
  }
}
async function loadObjectDetector(vision) { if(objectDetector) return objectDetector; const modelAssetPath='https://storage.googleapis.com/mediapipe-models/object_detector/efficientdet_lite0/float32/1/efficientdet_lite0.tflite'; objectDetector=await ObjectDetector.createFromOptions(vision,{baseOptions:{modelAssetPath,delegate:'CPU'},runningMode:'VIDEO',scoreThreshold:0.35,maxResults:8}); return objectDetector; }

const objectNameId = {
 person:'Orang', bicycle:'Sepeda', car:'Mobil', motorcycle:'Sepeda motor',
 airplane:'Pesawat', bus:'Bus', train:'Kereta api', truck:'Truk', boat:'Kapal',
 'traffic light':'Lampu lalu lintas', 'fire hydrant':'Hidran kebakaran', 'stop sign':'Rambu berhenti',
 'parking meter':'Meter parkir', bench:'Bangku', bird:'Burung', cat:'Kucing', dog:'Anjing',
 horse:'Kuda', sheep:'Domba', cow:'Sapi', elephant:'Gajah', bear:'Beruang', zebra:'Zebra',
 giraffe:'Jerapah', backpack:'Tas ransel', umbrella:'Payung', handbag:'Tas tangan', tie:'Dasi',
 suitcase:'Koper', frisbee:'Piring terbang', skis:'Ski', snowboard:'Papan seluncur salju',
 'sports ball':'Bola', kite:'Layang-layang', 'baseball bat':'Tongkat bisbol',
 'baseball glove':'Sarung tangan bisbol', skateboard:'Papan luncur', surfboard:'Papan selancar',
 'tennis racket':'Raket tenis', bottle:'Botol', 'wine glass':'Gelas anggur', cup:'Cangkir',
 fork:'Garpu', knife:'Pisau', spoon:'Sendok', bowl:'Mangkuk', banana:'Pisang', apple:'Apel',
 sandwich:'Roti lapis', orange:'Jeruk', broccoli:'Brokoli', carrot:'Wortel', 'hot dog':'Hot dog',
 pizza:'Piza', donut:'Donat', cake:'Kue', chair:'Kursi', couch:'Sofa',
 'potted plant':'Tanaman dalam pot', bed:'Tempat tidur', 'dining table':'Meja makan',
 toilet:'Toilet', tv:'Televisi', laptop:'Laptop', mouse:'Tetikus', remote:'Pengendali jarak jauh',
 keyboard:'Papan ketik', 'cell phone':'Ponsel', microwave:'Oven microwave', oven:'Oven',
 toaster:'Pemanggang roti', sink:'Wastafel', refrigerator:'Kulkas', book:'Buku', clock:'Jam',
 vase:'Vas', scissors:'Gunting', 'teddy bear':'Boneka beruang', 'hair drier':'Pengering rambut',
 toothbrush:'Sikat gigi'
};
function translateObjectName(name){return objectNameId[String(name||'').toLowerCase()]||name||'Objek';}

function drawObjectBoxes(detections){const w=canvas.width;ctx.lineWidth=Math.max(2,w/500);ctx.strokeStyle='#70d6a6';ctx.fillStyle='#70d6a6';ctx.font=Math.max(13,w/55)+'px sans-serif';for(const item of detections){const box=item.boundingBox;if(!box)continue;ctx.strokeRect(box.originX,box.originY,box.width,box.height);const category=item.categories?.[0];ctx.fillText(translateObjectName(category?.categoryName||'objek')+' '+Math.round((category?.score||0)*100)+'%',Math.max(2,box.originX),Math.max(14,box.originY-5));}}
function updateObjectTracks(detections,time,frameWidth,frameHeight){const seen=new Set();for(const detection of detections){const box=detection.boundingBox;if(!box)continue;const name=detection.categories?.[0]?.categoryName||'objek';const cx=(box.originX+box.width/2)/frameWidth,cy=(box.originY+box.height/2)/frameHeight;let best=null,bestDistance=.16;for(const track of objectTracks){if(seen.has(track.id)||track.name!==name)continue;const distance=Math.hypot(cx-track.cx,cy-track.cy);if(distance<bestDistance){best=track;bestDistance=distance;}}if(!best){best={id:objectTracks.length+1,name,firstSeen:time,lastSeen:time,cx,cy,observations:0,points:[]};objectTracks.push(best);trackEvents.push({time,type:'Objek pertama kali terdeteksi',trackId:best.id,name});}best.cx=cx;best.cy=cy;best.lastSeen=time;best.observations++;best.points.push({time,x:cx,y:cy});seen.add(best.id);}}
function finalizeObjectTracks(){for(const track of objectTracks){track.duration=Math.max(0,track.lastSeen-track.firstSeen);trackEvents.push({time:track.lastSeen,type:'Terakhir terlihat dalam frame',trackId:track.id,name:track.name});}trackEvents.sort((a,b)=>a.time-b.time);}
function renderTrackSummary(){const target=document.querySelector('#trackSummary');target.innerHTML=objectTracks.length?objectTracks.map(t=>'<div class="track-card"><b>#'+t.id+' · '+t.name+'</b><span>Terlihat '+t.firstSeen.toFixed(1)+'–'+t.lastSeen.toFixed(1)+' dtk · '+t.observations+' sampel</span><small>Posisi terakhir: '+Math.round(t.cx*100)+'% horizontal, '+Math.round(t.cy*100)+'% vertikal</small></div>').join(''):'<p class="report-empty">Belum ada lintasan objek yang dapat dibuat.</p>';}
function measureHandObjectProximity(landmarks,detections,time,frameWidth,frameHeight){
  if(!landmarks)return;
  const hands=[{name:'tangan kiri',point:landmarks[15]},{name:'tangan kanan',point:landmarks[16]}];
  for(const hand of hands){
    if(!hand.point||(hand.point.visibility??1)<.45)continue;
    const px=hand.point.x*frameWidth,py=hand.point.y*frameHeight;
    for(const detection of detections){
      const box=detection.boundingBox;if(!box)continue;
      const dx=Math.max(box.originX-px,0,px-(box.originX+box.width));
      const dy=Math.max(box.originY-py,0,py-(box.originY+box.height));
      const distance=Math.hypot(dx/frameWidth,dy/frameHeight);
      if(distance<=.055){
        const name=detection.categories?.[0]?.categoryName||'objek';
        const key=hand.name+'|'+name;
        const previous=proximityObservations[proximityObservations.length-1];
        if(previous&&previous.key===key&&time-previous.end<=.65){previous.end=time;previous.samples++;}
        else proximityObservations.push({key,hand:hand.name,object:name,start:time,end:time,samples:1});
      }
    }
  }
}
function renderProximitySummary(){
  const target=document.querySelector('#proximitySummary');
  target.innerHTML=proximityObservations.length?proximityObservations.map(x=>'<div class="track-card"><b>'+x.hand+' berada dekat '+translateObjectName(x.object)+'</b><span>'+x.start.toFixed(1)+'–'+x.end.toFixed(1)+' detik · '+x.samples+' sampel</span><small>Indikasi spasial; bukan bukti sentuhan atau penggunaan objek.</small></div>').join(''):'<p class="report-empty">Belum ada indikasi kedekatan tangan dengan objek yang terdeteksi.</p>';
}
function renderObjectSummary(){const counts={};for(const obs of objectObservations)for(const item of obs.items)counts[item.name]=(counts[item.name]||0)+1;const entries=Object.entries(counts).sort((a,b)=>b[1]-a[1]);document.querySelector('#objectSummary').innerHTML=entries.length?entries.map(([name,count])=>'<div class="object-chip"><b>'+name+'</b><span>'+count+' sampel terdeteksi</span></div>').join(''):'<p class="report-empty">Tidak ada objek yang terdeteksi dengan model ini. Objek kecil, tertutup, atau buram mungkin terlewat.</p>';document.querySelector('#objectEvents').innerHTML=objectObservations.slice(0,40).map(obs=>'<div class="object-event"><b>'+obs.time.toFixed(2)+' detik</b><span>'+obs.items.map(x=>translateObjectName(x.name)+' ('+Math.round(x.score*100)+'%)').join(', ')+'</span></div>').join('');}
async function loadModel() {
  if (landmarker) return landmarker;
  statusEl.textContent='Memuat model AI pose… pastikan internet stabil.';
  document.querySelector('#modelState').textContent='Memuat…';
  const vision=await FilesetResolver.forVisionTasks('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm');
  const modelAssetPath='https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_full/float16/1/pose_landmarker_full.task';
  try {
    landmarker=await PoseLandmarker.createFromOptions(vision,{baseOptions:{modelAssetPath,delegate:'GPU'},runningMode:'VIDEO',numPoses:1});
  } catch (gpuError) {
    console.warn('GPU tidak tersedia, mencoba CPU',gpuError);
    landmarker=await PoseLandmarker.createFromOptions(vision,{baseOptions:{modelAssetPath,delegate:'CPU'},runningMode:'VIDEO',numPoses:1});
  }
  document.querySelector('#modelState').textContent='Siap';
  return landmarker;
}
function classifyActivities() {
  const ankleMotion = samples.map((sample,index) => {
    if (!index) return 0;
    const prev=samples[index-1];
    const now=sample.points, before=prev.points;
    return Math.hypot(now[27].x-before[27].x,now[27].y-before[27].y)+Math.hypot(now[28].x-before[28].x,now[28].y-before[28].y);
  });
  return samples.map((sample,index) => {
    const p=sample.points;
    const leftKnee=sample.left_knee ?? 180, rightKnee=sample.right_knee ?? 180;
    const kneeAvg=(leftKnee+rightKnee)/2;
    const handRaised=(p[15].y < p[11].y-.04 && p[15].visibility>.45) || (p[16].y < p[12].y-.04 && p[16].visibility>.45);
    const armExtended=(sample.left_elbow>145 || sample.right_elbow>145);
    const moving=ankleMotion[index]>.035;
    if(handRaised && armExtended) return 'Menjangkau / tangan terangkat';
    if(kneeAvg<125) return 'Posisi duduk / jongkok';
    if(moving) return 'Bergerak / kemungkinan berjalan';
    return 'Berdiri / posisi relatif stabil';
  });
}
function detectReviewSignals(){
  const signals=[];
  for(let i=1;i<samples.length;i++){
    const a=samples[i-1],b=samples[i],pa=a.points,pb=b.points;
    const center=p=>({x:(p[11].x+p[12].x+p[23].x+p[24].x)/4,y:(p[11].y+p[12].y+p[23].y+p[24].y)/4});
    const ca=center(pa),cb=center(pb);
    const delta=Math.hypot(cb.x-ca.x,cb.y-ca.y);
    const shoulderA={x:(pa[11].x+pa[12].x)/2,y:(pa[11].y+pa[12].y)/2};
    const hipA={x:(pa[23].x+pa[24].x)/2,y:(pa[23].y+pa[24].y)/2};
    const shoulderB={x:(pb[11].x+pb[12].x)/2,y:(pb[11].y+pb[12].y)/2};
    const hipB={x:(pb[23].x+pb[24].x)/2,y:(pb[23].y+pb[24].y)/2};
    const angleA=Math.atan2(hipA.y-shoulderA.y,hipA.x-shoulderA.x);
    const angleB=Math.atan2(hipB.y-shoulderB.y,hipB.x-shoulderB.x);
    let rotation=Math.abs(angleB-angleA);rotation=Math.min(rotation,Math.PI*2-rotation);
    if(delta>.105) signals.push({time:b.time,type:'Perubahan posisi tubuh mendadak',detail:'Pusat pose tubuh berpindah cukup jauh antar-sampel. Bisa disebabkan gerakan cepat, kamera bergerak, atau kesalahan deteksi.'});
    if(rotation>.55) signals.push({time:b.time,type:'Perubahan orientasi tubuh',detail:'Arah garis bahu-pinggul berubah cukup besar. Periksa cuplikan asli untuk memahami konteksnya.'});
  }
  const filtered=[];
  for(const signal of signals){
    const prev=filtered[filtered.length-1];
    if(prev && prev.type===signal.type && signal.time-prev.time<.8) prev.end=signal.time;
    else filtered.push({...signal,end:signal.time});
  }
  const target=document.querySelector('#signalList');
  target.innerHTML=filtered.length?filtered.map((x,i)=>'<div class="signal-row"><b>'+x.type+'</b><span>'+x.time.toFixed(2)+' detik'+(x.end>x.time?' – '+x.end.toFixed(2)+' detik':'')+'</span><p>'+x.detail+'</p><button class="btn signal-add" data-index="'+i+'">Jadikan penanda kejadian</button></div>').join(''):'<p class="report-empty">Tidak ada perubahan pose besar yang terdeteksi dengan aturan ini. Ini tidak berarti tidak ada kejadian.</p>';
  target.querySelectorAll('.signal-add').forEach(button=>button.addEventListener('click',()=>{
    const x=filtered[Number(button.dataset.index)];
    eventMarkers.push({time:Number(x.time.toFixed(2)),type:x.type,note:'Sinyal otomatis: '+x.detail+' Harus diverifikasi oleh peninjau.'});
    eventMarkers.sort((a,b)=>a.time-b.time);renderMarkers();renderUnifiedTimeline();document.querySelector('#markerList').scrollIntoView({behavior:'smooth',block:'nearest'});
  }));
  return filtered;
}
function renderReport() {
  if(!samples.length) return;
  const labels=samples.map(s=>s.activity);
  const counts={};
  labels.forEach(label=>counts[label]=(counts[label]||0)+1);
  const dominant=Object.entries(counts).sort((a,b)=>b[1]-a[1])[0];
  const groups=[];
  samples.forEach((sample,index)=>{
    const prev=groups[groups.length-1];
    if(prev && prev.label===sample.activity) prev.end=sample.time;
    else groups.push({label:sample.activity,start:sample.time,end:sample.time});
  });
  const seconds=(dominant[1]*.2).toFixed(1);
  const elbow=average('left_elbow'), knee=average('left_knee');
  const bodySeen=samples.length;
  const ageContext=document.querySelector('#ageContext').value;
  const duration=video.duration;
  const summaryText=dominant[0]==='Bergerak / kemungkinan berjalan'
    ? 'Subjek menunjukkan perpindahan posisi tubuh atau kaki selama rekaman. Pola ini dapat mengindikasikan gerakan berjalan, tetapi perlu ditinjau pada video.'
    : dominant[0]==='Menjangkau / tangan terangkat'
    ? 'Subjek beberapa kali mengangkat atau menjulurkan tangan. Pose saja belum dapat memastikan apakah subjek sedang mengambil atau menyentuh suatu benda.'
    : dominant[0]==='Posisi duduk / jongkok'
    ? 'Subjek cukup sering berada pada posisi tubuh yang menekuk. Sistem belum dapat membedakan duduk dan jongkok secara pasti dari sudut kamera tunggal.'
    : 'Subjek paling sering berada pada posisi relatif stabil. Gerakan kecil atau aktivitas tangan masih mungkin terjadi.';
  document.querySelector('#reportContent').innerHTML=
    '<div class="report-conclusion"><span>Aktivitas yang paling sering terdeteksi</span><h3>'+dominant[0]+'</h3><p>'+summaryText+'</p></div>'+
    '<div class="report-stats"><div><small>Kelompok usia (input)</small><b>'+ageContext+'</b></div><div><small>Kondisi cahaya</small><b>'+lightingInfo.label+'</b></div><div><small>Durasi video</small><b>'+fmt(duration)+'</b></div><div><small>Pose terdeteksi</small><b>'+bodySeen+' frame sampel</b></div><div><small>Durasi label utama</small><b>± '+seconds+' detik</b></div><div><small>Sudut rata-rata kiri</small><b>Siku '+elbow+' · Lutut '+knee+'</b></div></div>'+
    '<h3 class="report-subtitle">Urutan aktivitas</h3><div class="report-sequence">'+groups.map((g,i)=>'<div class="report-event"><b>'+String(i+1).padStart(2,'0')+'. '+g.label+'</b><span>'+g.start.toFixed(1)+'–'+(g.end+.2).toFixed(1)+' detik</span></div>').join('')+'</div>'+
    '<div class="report-caution"><b>Batasan hasil</b><p>Ini adalah perkiraan berbasis pola landmark tubuh, bukan pemahaman penuh atas adegan. Sistem belum mengidentifikasi objek atau membuktikan interaksi seperti menggenggam, mengambil, membuka, atau meletakkan benda. Tinjau kembali video sebelum mengambil kesimpulan.</p></div>';
  document.querySelector('#reportDownload').disabled=false;
  document.querySelector('#reportDownload').onclick=()=>{
    const lines=['LAPORAN AI MOTION ANALYZER','Kelompok usia (input pengguna): '+document.querySelector('#ageContext').value,'Kondisi cahaya: '+lightingInfo.label,'Durasi video: '+fmt(duration),'Sampel pose terdeteksi: '+bodySeen,'Aktivitas dominan: '+dominant[0],summaryText,'','URUTAN AKTIVITAS',...groups.map((g,i)=>(i+1)+'. '+g.label+' ('+g.start.toFixed(1)+'–'+(g.end+.2).toFixed(1)+' detik)'),'','BATASAN: Perkiraan berbasis pose; bukan bukti interaksi objek.'];
    const blob=new Blob([lines.join('\n')],{type:'text/plain;charset=utf-8'});
    const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='laporan-ai-motion-analyzer.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  };
}
function renderActivityTimeline() {
  if(!samples.length) return;
  const labels=classifyActivities();
  samples.forEach((sample,index)=>sample.activity=labels[index]);
  const groups=[];
  labels.forEach((label,index)=>{
    const previous=groups[groups.length-1];
    if(previous && previous.label===label) previous.end=samples[index].time;
    else groups.push({label,start:samples[index].time,end:samples[index].time});
  });
  const summary=[...new Set(labels)].map(label => {
    const count=labels.filter(x=>x===label).length;
    return {label,seconds:(count*.2).toFixed(1)};
  });
  document.querySelector('#activitySummary').innerHTML=summary.map(x=>'<div class="activity-chip"><b>'+x.label+'</b><span>± '+x.seconds+' detik</span></div>').join('');
  document.querySelector('#activityTimeline').innerHTML=groups.map(g=>'<div class="timeline-row"><b>'+g.label+'</b><span>'+g.start.toFixed(1)+'s – '+(g.end+.2).toFixed(1)+'s</span></div>').join('');
}
function renderUnifiedTimeline(){
  const events=[];
  const activityGroups=[];
  samples.forEach(sample=>{
    const prev=activityGroups[activityGroups.length-1];
    if(prev&&prev.label===sample.activity)prev.end=sample.time;
    else activityGroups.push({label:sample.activity,start:sample.time,end:sample.time});
  });
  activityGroups.forEach(x=>events.push({time:x.start,type:'Aktivitas tubuh',detail:x.label+' · sampai '+(x.end+.2).toFixed(1)+' dtk'}));
  objectObservations.forEach(obs=>events.push({time:obs.time,type:'Deteksi objek',detail:obs.items.map(x=>x.name+' ('+Math.round(x.score*100)+'%)').join(', ')}));
  proximityObservations.forEach(x=>events.push({time:x.start,type:'Kedekatan tangan–objek',detail:x.hand+' dekat '+x.object+' · '+x.start.toFixed(1)+'–'+x.end.toFixed(1)+' dtk'}));
  trackEvents.forEach(x=>events.push({time:x.time,type:'Lintasan objek',detail:'#'+x.trackId+' '+x.name+' · '+x.type}));
  document.querySelectorAll('#signalList .signal-row').forEach(row=>{
    const timeText=row.querySelector('span')?.textContent||'';
    const match=timeText.match(/([0-9]+(?:\\.[0-9]+)?)\\s*detik/);
    if(match)events.push({time:Number(match[1]),type:'Sinyal gerakan',detail:row.querySelector('b')?.textContent||'Perubahan pose'});
  });
  eventMarkers.forEach(x=>events.push({time:x.time,type:'Penanda pengamat',detail:x.type+(x.note?' · '+x.note:'')}));
  events.sort((a,b)=>a.time-b.time);
  const target=document.querySelector('#unifiedTimeline');
  target.replaceChildren();
  if(!events.length){const empty=document.createElement('p');empty.className='report-empty';empty.textContent='Belum ada peristiwa yang dapat digabungkan.';target.append(empty);return;}
  events.forEach((event,index)=>{
    const button=document.createElement('button');
    button.type='button';button.className='timeline-row timeline-jump';button.dataset.time=String(event.time);
    button.setAttribute('aria-label','Putar video pada '+fmt(event.time)+', '+event.type);
    const heading=document.createElement('b');heading.textContent=fmt(event.time)+' · '+event.type;
    const detail=document.createElement('span');detail.textContent=event.detail;
    button.append(heading,detail);target.append(button);
  });
  target.querySelectorAll('.timeline-jump').forEach(button=>button.addEventListener('click',async()=>{
    const time=Number(button.dataset.time);
    if(!Number.isFinite(time)||!video.src)return;
    selectedEventTime=time;document.querySelector('#replayEvent').disabled=false;document.querySelector('#exportEventClip').disabled=false;document.querySelector('#replayStatus').textContent='Kejadian terpilih pada '+fmt(time)+'. Siap diputar ulang.';
    try{
      video.pause();
      await seekTo(Math.min(Math.max(0,time),Math.max(0,video.duration-.05)));
      video.scrollIntoView({behavior:'smooth',block:'center'});
      button.classList.add('timeline-selected');
      target.querySelectorAll('.timeline-jump').forEach(other=>{if(other!==button)other.classList.remove('timeline-selected');});
    }catch(error){statusEl.textContent='Tidak dapat berpindah ke waktu tersebut: '+error.message;}
  }));
}

document.querySelector('#exportEventClip').addEventListener('click',async()=>{
  const exportButton=document.querySelector('#exportEventClip');
  const status=document.querySelector('#replayStatus');
  if(selectedEventTime===null||!video.src)return;
  const before=Number(document.querySelector('#replayBefore').value);
  const after=Number(document.querySelector('#replayAfter').value);
  if(!Number.isFinite(before)||!Number.isFinite(after)||before<0||after<1||before>60||after>60){
    status.textContent='Rentang sebelum harus 0–60 detik dan sesudah 1–60 detik.';return;
  }
  const start=Math.max(0,selectedEventTime-before);
  const end=Math.min(video.duration,selectedEventTime+after);
  if(end<=start){status.textContent='Rentang ekspor tidak valid.';return;}
  const capture=video.captureStream||video.mozCaptureStream;
  if(!capture||!window.MediaRecorder){
    status.textContent='Browser ini belum mendukung ekspor klip langsung. Gunakan Chrome Android versi terbaru atau browser desktop yang mendukung MediaRecorder.';
    return;
  }
  const mimeCandidates=['video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm'];
  const mimeType=mimeCandidates.find(type=>MediaRecorder.isTypeSupported(type));
  if(!mimeType){status.textContent='Format rekaman video tidak didukung browser ini.';return;}
  let stream=null,recorder=null,stopTimer=null;
  const chunks=[];
  exportButton.disabled=true;
  exportButton.textContent='Merekam klip…';
  try{
    video.pause();replayEndTime=null;
    await seekTo(start);
    stream=capture.call(video);
    if(!stream.getVideoTracks().length)throw new Error('Aliran video tidak tersedia.');
    recorder=new MediaRecorder(stream,{mimeType});
    recorder.ondataavailable=event=>{if(event.data&&event.data.size)chunks.push(event.data);};
    const finished=new Promise((resolve,reject)=>{
      recorder.onerror=event=>reject(event.error||new Error('Perekaman gagal.'));
      recorder.onstop=resolve;
    });
    recorder.start(250);
    await video.play();
    status.textContent='Merekam cuplikan '+fmt(start)+' sampai '+fmt(end)+'… jangan pindah halaman atau menutup video.';
    const stopAtEnd=()=>{
      if(video.currentTime>=end&&recorder&&recorder.state!=='inactive'){
        video.pause();
        recorder.stop();
      }
    };
    video.addEventListener('timeupdate',stopAtEnd);
    stopTimer=setTimeout(()=>{if(recorder&&recorder.state!=='inactive'){video.pause();recorder.stop();}},Math.max(1500,(end-start)*1000+5000));
    await finished;
    video.removeEventListener('timeupdate',stopAtEnd);
    clearTimeout(stopTimer);stopTimer=null;
    const blob=new Blob(chunks,{type:mimeType});
    if(!blob.size)throw new Error('File klip kosong. Coba ulangi ekspor.');
    const url=URL.createObjectURL(blob);
    const link=document.createElement('a');
    link.href=url;
    link.download='cuplikan-kejadian-'+start.toFixed(1).replace('.','_')+'-'+end.toFixed(1).replace('.','_')+'.webm';
    document.body.appendChild(link);link.click();link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),60000);
    status.textContent='Klip berhasil dibuat ('+(blob.size/1024/1024).toFixed(2)+' MB). Format WebM; kualitas dikodekan ulang oleh browser.';
  }catch(error){
    status.textContent='Ekspor klip gagal: '+error.message;
  }finally{
    if(stopTimer)clearTimeout(stopTimer);
    if(recorder&&recorder.state!=='inactive'){try{recorder.stop();}catch{}}
    if(stream)stream.getTracks().forEach(track=>track.stop());
    exportButton.disabled=selectedEventTime===null;
    exportButton.textContent='Ekspor klip video';
  }
});
document.querySelector('#replayEvent').addEventListener('click',async()=>{
  if(selectedEventTime===null||!video.src)return;
  const before=Number(document.querySelector('#replayBefore').value);
  const after=Number(document.querySelector('#replayAfter').value);
  const status=document.querySelector('#replayStatus');
  if(!Number.isFinite(before)||!Number.isFinite(after)||before<0||after<1||before>60||after>60){status.textContent='Rentang sebelum harus 0–60 detik dan sesudah 1–60 detik.';return;}
  const start=Math.max(0,selectedEventTime-before);
  const end=Math.min(video.duration,selectedEventTime+after);
  if(end<=start){status.textContent='Rentang pemutaran tidak valid.';return;}
  try{
    video.pause();replayEndTime=null;
    await seekTo(start);
    replayEndTime=end;
    status.textContent='Memutar '+fmt(start)+' sampai '+fmt(end)+'. Pemutaran berhenti otomatis setelah rentang selesai.';
    await video.play();
    video.scrollIntoView({behavior:'smooth',block:'center'});
  }catch(error){replayEndTime=null;status.textContent='Tidak dapat memulai pemutaran ulang: '+error.message;}
});
video.addEventListener('timeupdate',()=>{
  if(replayEndTime!==null&&video.currentTime>=replayEndTime){
    video.pause();video.currentTime=replayEndTime;replayEndTime=null;
    document.querySelector('#replayStatus').textContent='Pemutaran ulang selesai.';
  }
});
video.addEventListener('pause',()=>{
  if(replayEndTime!==null&&video.currentTime<replayEndTime-.1){
    replayEndTime=null;
    document.querySelector('#replayStatus').textContent='Pemutaran ulang dihentikan.';
  }
});
function seekTo(time) {
  if (Math.abs(video.currentTime-time)<0.025) return Promise.resolve();
  return new Promise((resolve,reject)=>{
    const timeout=setTimeout(()=>{video.removeEventListener('seeked',done);reject(new Error('Video terlalu lambat berpindah frame. Coba video yang lebih pendek.'));},5000);
    function done(){clearTimeout(timeout);resolve();}
    // Register before assigning currentTime so the seeked event cannot be missed.
    video.addEventListener('seeked',done,{once:true});
    video.currentTime=time;
  });
}


async function sha256(file) {
  if (!crypto?.subtle) return 'SHA-256 tidak didukung browser ini';
  const digest = await crypto.subtle.digest('SHA-256', await file.arrayBuffer());
  return [...new Uint8Array(digest)].map(x => x.toString(16).padStart(2,'0')).join('');
}
function renderMarkers() {
  const target=document.querySelector('#markerList');
  target.innerHTML=eventMarkers.length ? eventMarkers.map((m,i)=>'<div class="marker-row"><b>'+fmt(m.time)+' · '+m.type+'</b><span>'+(m.note||'Tanpa catatan')+'</span><button class="btn marker-shot" data-index="'+i+'">Simpan cuplikan</button></div>').join('') : '<p class="report-empty">Belum ada penanda kejadian.</p>';
  target.querySelectorAll('.marker-shot').forEach(button=>button.addEventListener('click',()=>{
    const marker=eventMarkers[Number(button.dataset.index)];
    const shot=document.createElement('canvas');shot.width=video.videoWidth;shot.height=video.videoHeight;
    shot.getContext('2d').drawImage(video,0,0);
    const a=document.createElement('a');a.href=shot.toDataURL('image/jpeg',.92);a.download='cuplikan-'+marker.time.toFixed(2)+'s.jpg';a.click();
  }));
}
async function captureComparisonFrame(time){
  await seekTo(time);
  const shot=document.createElement('canvas');
  shot.width=video.videoWidth;shot.height=video.videoHeight;
  shot.getContext('2d').drawImage(video,0,0,shot.width,shot.height);
  return shot.toDataURL('image/jpeg',.92);
}
document.querySelector('#compareFrames').addEventListener('click',async()=>{
  if(!video.src||!Number.isFinite(video.duration))return;
  const a=Number(document.querySelector('#compareTimeA').value);
  const b=Number(document.querySelector('#compareTimeB').value);
  const status=document.querySelector('#compareStatus');
  const result=document.querySelector('#compareResult');
  if(!Number.isFinite(a)||!Number.isFinite(b)||a<0||b<0||a>video.duration||b>video.duration){status.textContent='Masukkan waktu antara 0 dan '+video.duration.toFixed(1)+' detik.';return;}
  const previousTime=video.currentTime,wasPlaying=!video.paused;
  const button=document.querySelector('#compareFrames');button.disabled=true;
  status.textContent='Mengambil dua frame dari video asli…';
  try{
    video.pause();
    const frameA=await captureComparisonFrame(a);
    const frameB=await captureComparisonFrame(b);
    result.innerHTML='';
    [{label:'Cuplikan A',time:a,src:frameA},{label:'Cuplikan B',time:b,src:frameB}].forEach(frame=>{
      const card=document.createElement('div');card.className='compare-card';
      const title=document.createElement('b');title.textContent=frame.label+' · '+fmt(frame.time);
      const img=document.createElement('img');img.src=frame.src;img.alt=frame.label+' pada '+frame.time.toFixed(1)+' detik';
      const download=document.createElement('a');download.className='btn';download.href=frame.src;download.download='cuplikan-'+frame.time.toFixed(2)+'s.jpg';download.textContent='Unduh frame';
      card.append(title,img,download);result.append(card);
    });
    status.textContent='Perbandingan siap. Frame diambil dari video asli tanpa overlay analisis.';
  }catch(error){status.textContent='Gagal mengambil frame: '+error.message;}
  finally{
    try{await seekTo(Math.min(previousTime,Math.max(0,video.duration-.05)));if(wasPlaying)await video.play();}catch(e){console.warn('Tidak dapat memulihkan posisi pemutaran',e);}
    button.disabled=false;
  }
});
document.querySelector('#addMarker').addEventListener('click',()=>{
  if(!originalFile)return;
  eventMarkers.push({time:Number(video.currentTime.toFixed(2)),type:document.querySelector('#eventType').value,note:document.querySelector('#eventNote').value.trim()});
  eventMarkers.sort((a,b)=>a.time-b.time);document.querySelector('#eventNote').value='';renderMarkers();
});
document.querySelector('#exportEvidence').addEventListener('click',()=>{
  const payload={title:'AI Motion Analyzer - Catatan Peninjauan Video',createdAt:new Date().toISOString(),source:{fileName:originalFile?.name||null,mimeType:originalFile?.type||null,sizeBytes:originalFile?.size||null,durationSeconds:Number.isFinite(video.duration)?video.duration:null,sha256:originalHash},lighting:{classification:lightingInfo.label,meanLuminance:lightingInfo.mean,brightnessPercent:brightnessInput.value,contrastPercent:contrastInput.value,enhancementUsed:autoLightInput.checked},analysis:{poseSamples:samples.length,activityLabels:[...new Set(samples.map(x=>x.activity).filter(Boolean))],objectTracks,trackEvents,proximityObservations,reviewSignals:[...document.querySelectorAll('#signalList .signal-row')].map(x=>x.innerText),limitations:'Pose-based indicators are approximate observations, not proof of an event, identity, intent, cause, or responsibility.'},markers:eventMarkers};
  const url=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}));
  const a=document.createElement('a');a.href=url;a.download='catatan-peninjauan-video.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
});

document.querySelector('#file').addEventListener('change',async event=>{
  const file=event.target.files?.[0]; if(!file) return;
  objectObservations=[];objectTracks=[];trackEvents=[];proximityObservations=[];document.querySelector('#trackSummary').innerHTML='<p class="report-empty">Menunggu analisis video.</p>';document.querySelector('#objectSummary').innerHTML='<p class="report-empty">Menunggu analisis video.</p>';document.querySelector('#objectEvents').innerHTML='';
  originalFile=file; originalHash=null; eventMarkers=[]; selectedEventTime=null;replayEndTime=null;document.querySelector('#replayEvent').disabled=true;document.querySelector('#exportEventClip').disabled=true;document.querySelector('#replayStatus').textContent='Pilih kejadian pada garis waktu terlebih dahulu.';renderMarkers();
  document.querySelector('#evidenceFile').textContent=file.name;
  document.querySelector('#evidenceHash').textContent='Menghitung…';
  document.querySelector('#addMarker').disabled=false; document.querySelector('#exportEvidence').disabled=false;
  try { originalHash=await sha256(file); document.querySelector('#evidenceHash').textContent=originalHash; } catch(error) { document.querySelector('#evidenceHash').textContent='Tidak dapat dihitung'; }
  if(objectUrl) URL.revokeObjectURL(objectUrl);
  objectUrl=URL.createObjectURL(file);
  video.src=objectUrl; video.hidden=false; video.style.filter='none';
  document.querySelector('#placeholder').hidden=true;
  analyzeBtn.disabled=false; exportBtn.disabled=true; document.querySelector('#compareFrames').disabled=false; samples=[];
  ctx.clearRect(0,0,canvas.width,canvas.height);
  document.querySelector('#rows').innerHTML='<tr><td colspan="5">Video siap dianalisis.</td></tr>';
  document.querySelector('#frames').textContent='0';
  document.querySelector('#elbow').textContent='—';
  document.querySelector('#knee').textContent='—';
  document.querySelector('#compareTimeA').value='0';document.querySelector('#compareTimeB').value=String(Math.min(2,video.duration).toFixed(1));document.querySelector('#compareStatus').textContent='Video siap. Masukkan dua waktu untuk dibandingkan.';statusEl.textContent='Video siap. Tekan Analisis gerakan.';
});
video.addEventListener('loadedmetadata',()=>{ document.querySelector('#duration').textContent=fmt(video.duration); fitVideoFrame(); video.addEventListener('loadeddata',inspectLighting,{once:true}); });
brightnessInput.addEventListener('input',updateFilterLabels);
contrastInput.addEventListener('input',updateFilterLabels);
autoLightInput.addEventListener('change',updateFilterLabels);
window.addEventListener('resize',fitVideoFrame);

analyzeBtn.addEventListener('click',async()=>{
  if(busy || !video.src) return;
  busy=true; analyzeBtn.disabled=true; exportBtn.disabled=true; samples=[];
  try {
    const pose=await loadModel();
    let detector=null;try{const vision=await FilesetResolver.forVisionTasks('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm');detector=await loadObjectDetector(vision);}catch(objectError){console.warn('Object detector tidak tersedia',objectError);}
    objectObservations=[];objectTracks=[];trackEvents=[];proximityObservations=[];
    video.pause();
    await seekTo(0);
    const duration=video.duration, step=.20;
    let frameIndex=0, lastTimestamp=-1;
    for(let time=0;time<duration;time+=step) {
      await seekTo(time);
      const timestamp=Math.max(lastTimestamp+1,Math.round(time*1000));
      lastTimestamp=timestamp;
      const analysisFrame=drawAnalysisFrame();
      const result=pose.detectForVideo(analysisFrame,timestamp);
      let detectionsThisFrame=[];
      if(detector && frameIndex%2===0){try{const detected=detector.detectForVideo(analysisFrame,timestamp);detectionsThisFrame=detected.detections||[];const items=detectionsThisFrame.map(d=>({name:d.categories?.[0]?.categoryName||'objek',score:d.categories?.[0]?.score||0,boundingBox:d.boundingBox}));if(items.length){objectObservations.push({time:Number(time.toFixed(2)),items});updateObjectTracks(detectionsThisFrame,time,analysisFrame.width,analysisFrame.height);}}catch(e){console.warn('Frame object detection skipped',e);}}
      const lm=result.landmarks?.[0];
      if(lm&&detectionsThisFrame.length) measureHandObjectProximity(lm,detectionsThisFrame,time,analysisFrame.width,analysisFrame.height);
      if(lm) {
        draw(lm);
      }
      if(detectionsThisFrame.length) drawObjectBoxes(detectionsThisFrame);
      if(lm) {
        samples.push({time:Number(time.toFixed(2)),
          left_elbow:angle(lm[11],lm[13],lm[15]), right_elbow:angle(lm[12],lm[14],lm[16]),
          left_knee:angle(lm[23],lm[25],lm[27]), right_knee:angle(lm[24],lm[26],lm[28]), points:lm.map(p=>({x:p.x,y:p.y,visibility:p.visibility??1}))});
      }
      statusEl.textContent=`Menganalisis… ${Math.min(100,Math.round(time/duration*100))}% · ${samples.length} pose ditemukan`;
      if(frameIndex++ % 5 === 0) await new Promise(requestAnimationFrame);
    }
    document.querySelector('#frames').textContent=String(samples.length);
    renderActivityTimeline();
    renderObjectSummary();
    finalizeObjectTracks();
    renderTrackSummary();
    renderProximitySummary();
    detectReviewSignals();
    renderUnifiedTimeline();
    renderReport();
    document.querySelector('#elbow').textContent=average('left_elbow');
    document.querySelector('#knee').textContent=average('left_knee');
    document.querySelector('#rows').innerHTML=samples.slice(0,150).map(s=>'<tr><td>'+s.time.toFixed(2)+'</td><td>'+(s.left_elbow??'—')+'°</td><td>'+(s.right_elbow??'—')+'°</td><td>'+(s.left_knee??'—')+'°</td><td>'+(s.right_knee??'—')+'°</td></tr>').join('') || '<tr><td colspan="5">Pose tidak terdeteksi. Pastikan tubuh terlihat jelas dan tidak terpotong.</td></tr>';
    exportBtn.disabled=!samples.length;
    statusEl.textContent=samples.length ? `Selesai. ${samples.length} sampel pose berhasil dianalisis.` : 'Analisis selesai, tetapi pose tidak terdeteksi. Coba video dengan tubuh terlihat penuh dan pencahayaan baik.';
  } catch(error) {
    console.error(error);
    statusEl.textContent='Analisis gagal: '+(error?.message||'periksa koneksi internet atau coba video lain');
    document.querySelector('#modelState').textContent=landmarker?'Siap':'Gagal memuat';
  } finally {
    busy=false; analyzeBtn.disabled=false;
  }
});

exportBtn.addEventListener('click',()=>{
  const csv=['time,activity,left_elbow,right_elbow,left_knee,right_knee',...samples.map(s=>[s.time,JSON.stringify(s.activity??''),s.left_elbow??'',s.right_elbow??'',s.left_knee??'',s.right_knee??''].join(','))].join('\n');
  const url=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));
  const a=document.createElement('a'); a.href=url; a.download='motion-analysis.csv'; a.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
});
