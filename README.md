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

### 5. Financial Tracking System (ระบบติดตามการเงิน)
* 💵 บันทึก รายรับ (+), รายจ่าย (-), และ เงินออม (💰)
* 🎯 เชื่อมโยงเงินออมเข้ากับรายการ Wishlist โดยตรง
* 📈 แสดงยอดเงินคงเหลือ (Current Balance)
* 🏷️ จัดหมวดหมู่ค่าใช้จ่าย: Food, Shopping, Travel, Entertainment, Bills, Salary, Investment ฯลฯ
* 🔎 ค้นหาและกรองประวัติธุรกรรมตามประเภทและหมวดหมู่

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
