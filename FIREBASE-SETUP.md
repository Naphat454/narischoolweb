# คู่มือเชื่อมต่อ Firebase (แก้ข้อมูลผ่านหน้าเว็บได้ทันที ไม่ต้องเปิด VS Code)

โค้ดเว็บไซต์ถูกเชื่อมต่อกับ **Firebase Firestore + Firebase Auth** เรียบร้อยแล้ว
เหลือเพียงขั้นตอนตั้งค่า Firebase Console **1 ครั้ง** ดังนี้ครับ (ใช้เวลาประมาณ 5 นาที ฟรีในโควตาเริ่มต้น):

---

## ขั้นที่ 1: สร้างโปรเจกต์ Firebase
1. เข้าไปที่ [https://console.firebase.google.com/](https://console.firebase.google.com/) และล็อกอินด้วยบัญชี Google
2. กด **Create a project** (หรือ **Add project**)
3. ตั้งชื่อโปรเจกต์ เช่น `narinukun-web` แล้วกด **Continue** → ปิด Google Analytics ได้ (เพื่อความง่าย) → กด **Create project**

---

## ขั้นที่ 2: คัดลอกค่า `firebaseConfig` มาใส่ในไฟล์ `firebase-config.js`
1. ในหน้าโปรเจกต์ กดไอคอนเว็บ **`</>`** (Add app → Web)
2. ตั้งชื่อแอป เช่น `school-web` แล้วกด **Register app**
3. คัดลอกค่าใน `firebaseConfig` มาวางแทนที่ค่า `"YOUR_..."` ในไฟล์ **`C:\web\firebase-config.js`**:
   ```js
   window.FIREBASE_CONFIG = {
     apiKey: "...",
     authDomain: "...",
     projectId: "...",
     storageBucket: "...",
     messagingSenderId: "...",
     appId: "...",
   };
   ```
   *(ใส่ `window.FIREBASE_ADMIN_EMAIL = "อีเมลผู้ดูแลของคุณ";` เพื่อเติมอีเมลให้อัตโนมัติตอนล็อกอินได้)*

---

## ขั้นที่ 3: เปิดระบบล็อกอิน (Authentication)
1. เมนูซ้ายเลือก **Build → Authentication** → กด **Get started**
2. เลือกแท็บ **Sign-in method** → กด **Email/Password** → เปิด **Enable** → กด **Save**
3. ไปที่แท็บ **Users** → กด **Add user**
4. กรอกอีเมลและรหัสผ่านของผู้ดูแล (อย่างน้อย 6 ตัวอักษร) เช่น `admin@narinukun.ac.th` → กด **Add user**

---

## ขั้นที่ 4: เปิดฐานข้อมูล (Cloud Firestore) และตั้งค่าสิทธิ์
1. เมนูซ้ายเลือก **Build → Firestore Database** → กด **Create database**
2. เลือกตำแหน่งที่ตั้งใกล้ไทย เช่น `asia-southeast1 (Singapore)` → กด **Next** → เลือก **Start in production mode** → กด **Create**
3. ไปที่แท็บ **Rules** แล้ววางกฎนี้แทนที่ของเดิม → กด **Publish**:
   ```
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /site/data {
         // ทุกคนเปิดดูหน้าเว็บได้
         allow read: if true;
         // แนะนำให้ระบุอีเมลผู้ดูแลโดยตรง เพื่อความปลอดภัยสูงสุด
         allow write: if request.auth != null
           && request.auth.token.email == "admin@narinukun.ac.th";
       }
     }
   }
   ```
   *(เปลี่ยน `"admin@narinukun.ac.th"` เป็นอีเมลจริงที่คุณสร้างใน Authentication → Users หากมีผู้ดูแลหลายคนใช้ `request.auth.token.email in ["email1@...", "email2@..."]`)*

---

## ขั้นที่ 5: อัปโหลดไฟล์ขึ้น GitHub
อัปโหลด 3 ไฟล์นี้ขึ้น GitHub Repository ของคุณ (วางทับไฟล์เดิม):
1. `index.html`
2. `script.js`
3. `firebase-config.js` *(ไฟล์ใหม่ที่มีค่าจริงจากขั้นที่ 2)*

---

## วิธีใช้งานหลังจากตั้งค่าเสร็จ
1. เปิดหน้าเว็บของคุณ (GitHub Pages)
2. กด **ระบบบริการ → เข้าสู่ระบบ** (หรือเลื่อนไปกล่อง **สำหรับผู้ดูแลระบบ**)
3. ล็อกอินด้วย **อีเมลและรหัสผ่าน** ที่สร้างไว้ในขั้นที่ 3
4. กดแก้ไขข้อมูลทั่วไป, ป้ายประชาสัมพันธ์, ข่าว, ผู้บริหาร, หรือปฏิทินวิชาการ แล้วกดบันทึก
5. **ทุกคนที่เปิดหน้าเว็บจะเห็นข้อมูลอัปเดตทันที** โดยไม่ต้องแก้โค้ดใน VS Code หรืออัปโหลดไฟล์ขึ้น GitHub อีก!

> **เคล็ดลับเรื่องรูปภาพ:** สำหรับป้ายประชาสัมพันธ์ หากอัปโหลดรูปจำนวนมากอาจทำให้ข้อมูลในเอกสารเดียวเกินลิมิต 1MB ของ Firestore แนะนำให้ใช้การใส่ **ลิงก์รูปภาพ (URL หรือ `images/...`)** หรืออัปโหลดรูปเท่าที่จำเป็นครับ
