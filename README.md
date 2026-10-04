# WishPlan 🎯 (แอปพลิเคชันวางแผนการเงินเพื่อเป้าหมายในฝัน)

**WishPlan** เป็นแอปพลิเคชันสำหรับช่วยผู้ใช้วางแผนการเงินเพื่อซื้อสิ่งของที่ต้องการ โดยผู้ใช้สามารถเพิ่มรายการสิ่งของที่อยากได้ กำหนดราคา เป้าหมาย และติดตามความคืบหน้าการออมเงินได้อย่างเป็นระบบ พร้อมทั้งระบบคำนวณอัตโนมัติและ **Smart AI Financial Advisor** ช่วยวิเคราะห์โอกาสในการประหยัดเงิน

---

## ✨ ฟีเจอร์เด่นตาม Requirement Brief

### 1. Authentication System
* 🔐 เข้าสู่ระบบด้วย Email / Password และระบบ Register
* ⚡ **Quick Demo Login** เข้าใช้งานได้ทันทีในคลิกเดียว
* 🌐 จำลอง Social Login (Google, Apple, Facebook)
* 🛡️ ระบบ Remember Me และ Logout

### 2. User Profile & Settings
* 👤 แก้ไขข้อมูลส่วนตัว ชื่อ, อีเมล, รายได้ประจำเดือน
* 🎯 ตั้งค่าเป้าหมายการออมรายเดือน (Monthly Savings Target)
* 💱 เลือกระบบสกุลเงิน: THB (฿), USD ($), EUR (€), JPY (¥), GBP (£)
* 🌓 โหมดหน้าจอ Dark Mode / Light Mode
* 🇹🇭 Multi-language: สลับภาษา ไทย (TH) และ อังกฤษ (EN)
* 💾 Data Backup & Restore: ส่งออก/นำเข้าข้อมูล JSON และ Reset Demo Data

### 3. Wishlist Management (รายการสิ่งของที่อยากได้)
* ➕ เพิ่ม, แก้ไข, ลบเป้าหมาย พร้อมเลือกหมวดหมู่ (Electronics, Vehicle, Fashion, Travel, Home ฯลฯ)
* 🖼️ เลือกรูปภาพจาก Preset Image Library, ใส่ URL หรืออัปโหลดไฟล์รูปภาพจากเครื่อง
* 🏷️ กำหนดระดับความสำคัญ (High, Medium, Low) พร้อมแถบสีเด่นชัด
* 💰 กำหนดราคาเป้าหมาย และเงินเริ่มต้น
* 🔍 ค้นหาและกรองรายการตามสถานะ (ทั้งหมด, กำลังออม, สำเร็จแล้ว)

### 4. Goal Tracking & Financial Calculation (การคำนวณอัตโนมัติ)
* 📊 แสดง Progress Bar และ % ความสำเร็จแบบเรียลไทม์
* 🔥 คำนวณ **เงินที่ต้องออมต่อวัน (Required Daily Savings)**
* 📅 คำนวณ **เงินที่ต้องออมต่อเดือน (Required Monthly Savings)**
* ⏳ คำนวณ **จำนวนวันที่เหลือ (Days Remaining)**
* 🎯 คำนวณ **วันที่คาดว่าจะซื้อได้ (Estimated Completion Date)**
* 🥳 มีเอฟเฟกต์ **Confetti Celebration** เมื่องานสำเร็จครบ 100%!

### 5. Financial Tracking & Budgeting System (ระบบติดตามการเงินและงบประมาณ)
* 💵 บันทึก รายรับ (+), รายจ่าย (-), และ เงินออม (💰)
* 🎯 เชื่อมโยงเงินออมเข้ากับรายการ Wishlist โดยตรง
* 📈 แสดงยอดเงินคงเหลือ (Current Balance)
* 🏷️ จัดหมวดหมู่ค่าใช้จ่าย: Food, Shopping, Travel, Entertainment, Bills, Salary, Investment ฯลฯ
* 🔎 ค้นหาและกรองประวัติธุรกรรมตามประเภทและหมวดหมู่
* 🎯 **Category Budgeting & Limit Alerts**: ตั้งงบประมาณรายหมวดหมู่ (เช่น อาหาร, ช้อปปิ้ง, บันเทิง) พร้อมหลอดสีแจ้งเตือนเมื่อใช้ใกล้เต็ม (80%+) หรือทะลุงบ (100%+)
* 🧹 **Sweep Surplus to Wishlist**: กวาดเงินส่วนที่ประหยัดได้จากงบประมาณคงเหลือ โอนเข้าเป้าหมาย Wishlist ได้ในคลิกเดียว
* 🔄 **Recurring Expenses & Subscription Tracker**: จัดการบิลและค่าสมาชิกรายเดือน (Netflix, Spotify, เน็ตบ้าน, ฟิตเนส) พร้อมตัวนับถอยหลังวันตัดรอบบิล และปุ่ม "บันทึกจ่ายแล้ว"
* ⚡ **Smart Deposit Split**: กระจายเงินก้อนเข้าทุกเป้าหมายที่อยากได้พร้อมกันอย่างชาญฉลาด (ตาม Priority สัดส่วน 50/30/20, ตามความเร่งด่วน หรือหารเท่ากัน) พร้อมแสดงตัวอย่างแบบ Real-time และ Confetti เมื่องานสำเร็จ!

### 6. Dashboard (แดชบอร์ดสรุปภาพรวม)
* 💳 บัตรสรุป ยอดคงเหลือ, รายรับเดือนนี้, รายจ่ายเดือนนี้, เงินออมรวม
* 🚀 แสดง **เป้าหมายที่ใกล้สำเร็จ (Goals Near Completion)**
* 📊 กราฟแท่งเปรียบเทียบกระแสเงินสด (Cash Flow Overview) 3 เดือนย้อนหลัง
* 🍩 กราฟวงแหวน Donut Chart แสดงสัดส่วนรายจ่ายตามหมวดหมู่ (Expense Breakdown)
* ⚡ Quick Actions: บันทึกรายการด่วน

### 7. Smart AI Recommendation (ระบบ AI ผู้ช่วยการเงิน)
* 💡 AI วิเคราะห์พฤติกรรมและให้คำแนะนำเจาะจง เช่น:
  > *"หากลดค่าอาหารและเครื่องดื่มลงวันละ ฿50 คุณจะสามารถซื้อ iPhone 18 Pro ได้เร็วขึ้นกว่าเดิมถึง 22 วัน!"*
* 🎛️ **"What-If" Spending Cut Simulator**: ปรับลดค่าใช้จ่ายประจำวัน (เช่น ค่ากาแฟ/ชานม) เพื่อคำนวณจำนวนวันที่ลดลงและวันที่ซื้อได้ใหม่แบบ Interactive Real-time
* 💬 **AI Financial Coach Chatbot**: ปรึกษาแนวทางการออมเงิน, สัดส่วน 50/30/20, เคล็ดลับลดค่าอาหาร และวิธี Snowball Savings

### 8. Statistics & Reports (สถิติและการส่งออกรายงาน)
* 📈 กราฟเส้นแนวโน้มการเติบโตของเงินออม (Savings Growth Trajectory)
* 🏆 ทำเนียบเป้าหมายที่สำเร็จแล้ว (Completed Goals Hall of Fame)
* 📄 **ส่งออกรายงานเป็น PDF (Export to PDF)** พร้อมตารางสรุป
* 📊 **ส่งออกรายงานเป็น Excel (Export to Excel .xlsx)**

### 9. Responsive & Mobile App Frame Switcher
* 📱 สามารถกดสลับระหว่าง **Mobile Phone Mockup Frame** (ขนาดหน้าจอมือถือพร้อม Dynamic Island) และ **Responsive Web Dashboard** ได้อย่างอิสระ

---

## 🚀 วิธีการรันโปรเจกต์ (Getting Started)

1. เข้าสู่โฟลเดอร์โปรเจกต์:
```bash
cd D:\idealSpent
```

2. รันโหมด Development:
```bash
npm run dev
```
(เปิดเบราว์เซอร์ที่ลิงก์ URL เช่น `http://localhost:5173`)

3. Build สำหรับ Production:
```bash
npm run build
```

---

## 📱 วิธีการรันบนมือถือด้วย Expo Go

แอปพลิเคชันรองรับการรันเป็น Native Mobile App เต็มรูปแบบผ่าน **Expo Go** บน iOS และ Android:

### ขั้นตอนที่ 1: รัน Web Server บนคอมพิวเตอร์
เปิดเทอร์มินัลแรก แล้วสั่งรัน Vite Dev Server:
```bash
npm run dev
```

### ขั้นตอนที่ 2: รัน Expo Mobile App
เปิดเทอร์มินัลที่สอง หรือดับเบิลคลิกไฟล์ `start-mobile.bat`:
```bash
npm run mobile
# หรือ cd mobile && npx expo start
```

### ขั้นตอนที่ 3: สแกนเพื่อเปิดบนมือถือ
1. ดาวน์โหลดแอป **Expo Go** จาก App Store (iOS) หรือ Google Play Store (Android)
2. **Android:** เปิดแอป Expo Go แล้วเลือก **Scan QR Code** สแกน QR Code จากหน้าจอคอมพิวเตอร์
3. **iOS:** เปิดแอป **Camera** ของเครื่อง iPhone สแกน QR Code แล้วกดเปิดใน Expo Go

> 💡 **กรณีมือถือต่อ 4G/5G หรือคนละ Wi-Fi กับคอม:**  
> สามารถใช้โหมด Tunnel โดยดับเบิลคลิก `start-mobile-tunnel.bat` หรือรัน:
> ```bash
> npm run mobile:tunnel
> ```
