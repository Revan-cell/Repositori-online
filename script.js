const users = [
  { username: 'Nugraha Aditya Pratama', password: '1234', role: 'murid', name: 'Nugraha Aditya Pratama' },
  { username: 'Rayhaanun fahd hilmi', password: 'resinkk303', role: 'murid', name: 'Rayhaanun fahd hilmi' },
  { username: 'Tri Indah Oktaviani', password: 'cybermedia', role: 'guru', name: 'Bu Indah' },
  { username: 'Admin', password: '1234', role: 'admin', name: 'Admin' }
];

let presensiData = JSON.parse(localStorage.getItem('presensiData')) || [];
let currentUser = null;

function showPage(id) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById(id).classList.add('active');
}

function login() {
  const u = document.getElementById('username').value.trim();
  const p = document.getElementById('password').value;
  const r = document.getElementById('role').value;
  const user = users.find(x => x.username.toLowerCase() === u.toLowerCase() && x.password === p && x.role === r);

  if (user) {
    currentUser = user;
    document.getElementById('loginError').innerText = '';
    if (user.role === 'murid') {
      document.getElementById('namaMurid').innerText = user.name;
      showPage('presensiPage');
    } else {
      loadLaporan();
      showPage('laporanPage');
    }
  } else {
    document.getElementById('loginError').innerText = 'Username atau password salah!';
  }
}

function toggleUpload() {
  const status = document.getElementById('statusPresensi').value;
  document.getElementById('uploadFoto').style.display = (status === 'Hadir' || status === 'Tidak Hadir' || status === 'Izin')? 'block' : 'none';
  document.getElementById('uploadSurat').style.display = (status === 'Sakit')? 'block' : 'none';
  document.getElementById('fotoSelfie').value = '';
  document.getElementById('suratDokter').value = '';
}

function toBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result);
    reader.onerror = error => reject(error);
  });
}

async function absen() {
  const nama = currentUser.name;
  const kelas = document.getElementById('kelas').value.trim();
  const status = document.getElementById('statusPresensi').value;
  const tanggal = new Date().toLocaleDateString('id-ID');
  const jam = new Date().toLocaleTimeString('id-ID');

  if(!kelas) return alert('Kelas wajib diisi!');

  const sudahAbsen = presensiData.find(d => d.nama === nama && d.tanggal === tanggal);
  if(sudahAbsen) return alert('Kamu sudah presensi hari ini!');

  let bukti = '-';
  if(status === 'Hadir' || status === 'Tidak Hadir' || status === 'Izin') {
    const file = document.getElementById('fotoSelfie').files[0];
    if(!file) return alert('Upload foto selfie wajib!');
    bukti = await toBase64(file);
  }
  if(status === 'Sakit') {
    const file = document.getElementById('suratDokter').files[0];
    if(!file) return alert('Upload surat dokter wajib!');
    bukti = await toBase64(file);
  }

  presensiData.push({ nama, kelas, status, tanggal, jam, bukti });
  localStorage.setItem('presensiData', JSON.stringify(presensiData));
  alert('Presensi berhasil dikirim!');
  logout();
}

function loadLaporan() {
  const tbody = document.querySelector('#tabelLaporan tbody');
  tbody.innerHTML = '';
  presensiData.forEach((d, i) => {
    let buktiHTML = d.bukti!== '-'? `<img src="${d.bukti}" class="bukti" onclick="window.open(this.src)">` : '-';
    tbody.innerHTML += `<tr>
      <td>${i+1}</td><td>${d.nama}</td><td>${d.kelas}</td>
      <td>${d.status}</td><td>${d.tanggal}</td><td>${d.jam}</td><td>${buktiHTML}</td>
    </tr>`;
  });
}

function logout() {
  currentUser = null;
  document.getElementById('username').value = '';
  document.getElementById('password').value = '';
  document.getElementById('kelas').value = '';
  document.getElementById('fotoSelfie').value = '';
  document.getElementById('suratDokter').value = '';
  document.getElementById('statusPresensi').value = 'Hadir';
  toggleUpload();
  showPage('loginPage');
}