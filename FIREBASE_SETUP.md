# Firebase Setup Guide

## 1. Setup Firebase Project

1. Buka https://console.firebase.google.com
2. Buat project baru atau gunakan yang sudah ada
3. Catat API Key dan konfigurasi (sudah ada di `src/firebase/firebase.js`)

## 2. Enable Authentication (Email/Password)

1. Di Firebase Console, buka **Authentication** → **Sign-in method**
2. Enable **Email/Password** provider
3. Pastikan "Email/Password" dan "Email link (passwordless sign-in)" aktif

## 3. Setup Firestore Database

1. Buka **Firestore Database**
2. Klik **Create Database** 
3. Pilih mode **Production** (bukan Test mode)
4. Pilih lokasi terdekat (misal: asia-southeast1)
5. Setelah database dibuat, buka **Rules** dan ganti dengan:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Allow read/write untuk authenticated users
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    match /games/{document=**} {
      allow read, write: if request.auth != null;
    }
    match /scores/{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

6. Klik **Publish**

## 4. Test Aplikasi

Buka aplikasi dan coba:

### Cara Daftar:
1. Klik tombol **Daftar di sini** 
2. Masukkan nama, email, password (min 6 karakter)
3. Klik **Daftar**

### Cara Login:
1. Masukkan email dan password yang sudah didaftar
2. Klik **Masuk**

### Untuk Testing (Tanpa Firebase):
1. Klik **Isi Demo Email** untuk pre-fill demo data
2. Lalu klik **Masuk** untuk test (akan gagal jika Firebase belum setup)

## 5. Troubleshooting

### Error: "Email sudah terdaftar"
- Email sudah terdaftar di Firebase. Gunakan email lain.

### Error: "Email atau password salah"
- Email tidak terdaftar atau password salah
- Coba daftar akun baru dulu

### Error: "Koneksi ke Firebase gagal"
- Cek internet connection
- Cek konfigurasi Firebase di `src/firebase/firebase.js`
- Pastikan Authentication sudah di-enable

### Error di Console Browser
- Buka DevTools (F12)
- Cek tab Console untuk error messages
- Screenshot error dan coba lagi

## 6. Seeding Data (Optional)

Untuk membuat data contoh:

```bash
npm run seed:firebase
```

Pastikan sudah punya `serviceAccountKey.json` di project root

## Info Penting

- **API Key** di kode sudah aman (public API key, bukan secret)
- **Firestore Rules** melindungi data user
- Setiap user hanya bisa akses data mereka sendiri
- Password disimpan aman di Firebase Authentication
