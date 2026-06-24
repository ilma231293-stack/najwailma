# Login Troubleshooting Guide

## ✅ Checklist Sebelum Jalankan

1. **Firebase Authentication sudah di-enable?**
   - [ ] Buka https://console.firebase.google.com
   - [ ] Pilih project "login-game-bd031"
   - [ ] Buka **Authentication** → **Sign-in method**
   - [ ] Pastikan "Email/Password" berstatus ✅ ENABLED

2. **Firestore Database sudah dibuat?**
   - [ ] Di Firebase Console, buka **Firestore Database**
   - [ ] Pastikan database sudah ada (bukan Test Mode)
   - [ ] Collection `users` harus bisa dibuat otomatis saat registrasi

3. **Firestore Rules sudah di-update?**
   - [ ] Buka **Firestore Database** → **Rules**
   - [ ] Paste rules dari FIREBASE_SETUP.md
   - [ ] Klik **Publish**

## 🔍 Cara Debug

### Step 1: Buka Browser DevTools
- Tekan **F12** atau **Ctrl+Shift+I** (Windows/Linux)
- Klik tab **Console**

### Step 2: Jalankan Aplikasi & Coba Login

```
npm start
```

Buka http://localhost:3000 di browser

### Step 3: Coba Registrasi Baru

1. Klik **"Daftar di sini"**
2. Isi:
   - Nama: `Test User`
   - Email: `test123@example.com`
   - Password: `password123`
   - Konfirmasi: `password123`
3. Klik **Daftar**

### Step 4: Lihat Console Output

Catat output yang muncul di Console:

#### ✅ Jika Berhasil:
```
Registering user: test123@example.com Test User
Registration success
Setting user: Test User
```

#### ❌ Jika Error:
```
Registration failed: [ERROR_MESSAGE]
```

Catat error message-nya!

## 🐛 Common Errors & Solutions

### Error 1: "auth/invalid-api-key" atau "Firebase is not initialized"

**Penyebab:** Firebase configuration tidak benar

**Solusi:**
1. Cek file `src/firebase/firebase.js`
2. Pastikan config sudah benar:
   ```javascript
   const firebaseConfig = {
     apiKey: "AIzaSyBUJAS5wZd9uUS9IQsqLsZOhf0F5iM3TFE",
     authDomain: "login-game-bd031.firebaseapp.com",
     projectId: "login-game-bd031",
     storageBucket: "login-game-bd031.firebasestorage.app",
     messagingSenderId: "212731477046",
     appId: "1:212731477046:web:0866de5f7be9d5d87e6c97",
   };
   ```
3. Jika berbeda, update dengan config dari Firebase Console

### Error 2: "Permission denied" saat registrasi/login

**Penyebab:** Firestore Rules belum di-update

**Solusi:**
1. Buka Firebase Console → Firestore Database → Rules
2. Ganti dengan rules dari FIREBASE_SETUP.md
3. Klik **Publish**
4. Tunggu ~30 detik sampai rules aktif

### Error 3: "Email sudah terdaftar" tapi baru pertama kali

**Penyebab:** Email sudah ada di Firebase dari percobaan sebelumnya

**Solusi:**
1. Gunakan email berbeda (misal: `test456@example.com`)
2. Atau hapus user di Firebase Console:
   - Buka **Authentication** → **Users**
   - Cari email yang ingin dihapus
   - Klik icon 3 titik → **Delete user**

### Error 4: Stuck di loading / "Memproses..." tidak selesai

**Penyebab:** Timeout atau internet connection problem

**Solusi:**
1. Cek internet connection
2. Buka DevTools Console, cek error messages
3. Coba reload browser (F5)
4. Coba gunakan email & password berbeda

### Error 5: Login berhasil tapi page tetap di login screen

**Penyebab:** State tidak update dengan benar

**Solusi:**
1. Buka DevTools Console
2. Cari log message yang muncul:
   ```
   Auth state changed: [email]
   Setting user: [name]
   ```
3. Jika tidak muncul, ada problem dengan Firebase auth listener
4. Coba refresh page (F5)

## 📊 Step-by-Step Testing

### Test 1: Registrasi (Baru)
```
1. Klik "Daftar di sini"
2. Isi: nama=test, email=test@email.com, pass=123456
3. Klik "Daftar"
4. Console harus show: "Registration success"
5. Page harus masuk ke dashboard
```

### Test 2: Login (Existing User)
```
1. Logout atau refresh page
2. Isi: email=test@email.com, password=123456
3. Klik "Masuk"
4. Console harus show: "Login success"
5. Page harus masuk ke dashboard
```

### Test 3: Invalid Password
```
1. Isi: email=test@email.com, password=salah
2. Klik "Masuk"
3. Error harus show: "Email atau password salah."
```

### Test 4: Invalid Email
```
1. Isi: email=invalid@, password=123456
2. Klik "Masuk"
3. Error harus show: "Format email tidak valid."
```

## 🆘 Masih Gagal? 

Cek ini:

1. **Screenshot Console error** (F12 → Console tab)
2. **Screenshot Firebase Authentication page**
   - Masuk ke https://console.firebase.google.com
   - Buka Authentication → Users
   - Screenshot list users
3. **Cek Firestore Rules** di Firebase Console
4. Share screenshot & error message untuk bantuan lebih lanjut

## 📝 Log Message Reference

Berikut log message yang seharusnya muncul:

### Saat Registrasi Sukses:
```
Registering user: email@example.com Nama User
User registered successfully: email@example.com
Registration success
Auth state changed: email@example.com
Setting user: Nama User
```

### Saat Login Sukses:
```
Logging in user: email@example.com
User logged in successfully: email@example.com
Login success, user object: {uid: ..., email: ...}
Handle login called with user: email@example.com
Setting username to: Nama User
Auth state changed: email@example.com
```

### Saat Error:
```
Register error: auth/email-already-in-use
Registration failed: The email address is already in use
```

## 🚀 Jika Semua Sudah Benar

Selamat! Login system sudah berfungsi. Sekarang Anda bisa:

- ✅ Registrasi user baru dengan email & password
- ✅ Login dengan email & password
- ✅ Logout
- ✅ Data user tersimpan di Firebase
- ✅ User bisa akses dashboard setelah login

Happy gaming! 🎮
