# PrepVault PK — Production-Ready Piracy-Protected Academic SaaS

PrepVault PK is a high-contrast academic exam preparation portal engineered specifically for **BS Nursing (BSN)** and **BS Computer Science (BS CS)** students in Pakistan. Aligned with official curriculums and question banks from **UHS Lahore, Dow DUHS Karachi, KMU Peshawar, Pakistan Nursing Council (PNC), FAST-NUCES, NUST, and Punjab University**.

---

## 🚀 Quick Start Guide

### 1. Run the FastAPI Backend (Port 8000)
```powershell
cd d:\Exam_helper\backend
python -m uvicorn app.main:app --reload --port 8000
```
- Interactive API Documentation: [http://localhost:8000/docs](http://localhost:8000/docs)
- Health Check: [http://localhost:8000/api/health](http://localhost:8000/api/health)

### 2. Run the React + Vite Frontend (Port 5173)
```powershell
cd d:\Exam_helper\frontend
npm run dev
```
- Web Application: [http://localhost:5173](http://localhost:5173)

---

## 🔑 Pre-Seeded Demo Accounts

| Role | Name | Phone Number (Login ID) | Password | Access Status |
| :--- | :--- | :--- | :--- | :--- |
| **Admin** | Prof. Dr. Tariq Mahmood (Academic Director) | `03000000000` | `admin123` | Full Admin Command Center |
| **Student (BSN)** | Ayesha Fatima (UHS BSN) | `03011112233` | `student123` | Active 180-Day Pass |
| **Student (BS CS)** | Hamza Ali Khan (FAST-NUCES CS) | `03022223344` | `student123` | Active 180-Day Pass |
| **Student (Unpaid)** | Zainab Bibi (Dow DUHS Nursing) | `03033334455` | `student123` | Free Preview Mode (Payment Pending) |

---

## 🛡️ Anti-Piracy Architecture & Single-Device Guard

1. **Active Single-Device JWT Enforcement**:
   - Each login generates a unique UUID `active_session_token` saved on the `User` row and embedded in the JWT payload.
   - The FastAPI dependency `get_current_student` verifies that the token's session matches the database row.
   - If an account is opened on a second phone/browser or shared with friends, the existing device's subsequent request is terminated with `HTTP 401: SESSION_REPLACED`.
   - The frontend Axios interceptor intercepts `SESSION_REPLACED`, clears credentials, and displays an emergency security notice alerting the student of simultaneous access.

2. **Dynamic AntiCopyGuard (`AntiCopyGuard.jsx`)**:
   - **Tiled Watermark Overlay**: Seamless diagonal background grid displaying the student's legal full name, phone number, and student ID (`PV-ID`) preventing unauthorized screen recording or photo distribution.
   - **MutationObserver Tamper Shield**: Monitors the DOM. If anyone removes, hides, or changes opacity on the watermark element via DevTools, the observer locks the viewport in a blurred tamper shield.
   - **Window Inactive Shield**: Obscures content when the browser window loses focus (`window.onblur`) to defeat external screen-snip / screenshot utilities.
   - **Event Prevention**: Disables text selection (`select-none`), right-click context menu, clipboard copying/cutting, and keyboard shortcuts (`Ctrl+C`, `Ctrl+P`, `Ctrl+S`, `Ctrl+U`, `PrintScreen`, `F12`).
   - **Print Blanking**: CSS `@media print { html, body { display: none !important; } }`.

---

## 📚 Academic 3-Tab Study Reader

Every chapter is divided into three distraction-free study tabs:
1. **Tab 1: High-Yield Notes**: Markdown-formatted core concepts, clinical/computational pearls, and high-frequency examination alerts.
2. **Tab 2: Solved 5-Year Past Papers**: Past questions from UHS, Dow, KMU, FAST-NUCES, and NUST with model marking schemes.
3. **Tab 3: Viva & Rapid Revision**: Rapid-fire examiner questions, oral exam traps, and clinical/laboratory OSPE station guides.

### Controls Bar
- **Repeated Exam Questions Only**: One-click filter toggling high-frequency exam questions (e.g. *Repeated 6x in UHS & Dow*).
- **Font-Size Scaler**: Dynamic sizing (`A-`, `A`, `A+`) tailored for long reading sessions.

---

## ⚡ Interactive MCQ Simulator

- **Tutor Mode**: Instant answer check (green for correct, red for incorrect), right answer reveal, and detailed pedagogical rationale.
- **Timed Exam Mode**:
  - Live countdown clock ($1\text{ min/question}$).
  - Question Palette Drawer with visual status pills (Answered, Flagged for Review, Unanswered).
  - Score card report ($%$, correct, incorrect, skipped) and question-by-question review.

---

## 💳 Pakistani Wallet Checkout Flow

- **Pricing**: Launch offer of **Rs. 799** (crossed out from Rs. 1,999) for BSN & BS CS 1st Semester Passes.
- **Direct Merchant Support**:
  - **JazzCash**: Account `0301-8765432` (PrepVault Pakistan)
  - **Easypaisa**: Account `0345-9876543` (PrepVault Pakistan)
  - **SBP Raast**: Raast ID `03018765432` / IBAN `PK72EPAY00000003018765432`
- One-tap copy buttons with visual copied confirmation.
- 11/12-digit Transaction ID (`TID`) submission form with optional receipt screenshot URL.
- **Fast-Track WhatsApp Verification**: Post-submission `wa.me` button pre-populated with TID, student name, and mobile number.

---

## 🛠️ Admin Command Center

- **1-Click Payment Approval**: Table of pending student payments with 1-click **Approve** (automatically provisions a 180-day access enrollment) or **Reject**.
- **Hardware Lock Management**: View student accounts and device switch counts, with a 1-click **Reset Device Lock** button.
- **Curriculum Publisher**: Markdown editor to author and publish new chapters and MCQs directly into the portal.

---

## 🧪 Automated End-to-End Verification

Run the integration test suite:
```powershell
cd d:\Exam_helper\backend
python test_e2e.py
```
Outputs 100% verified results for Single-Device replacement, 180-day enrollment access, MCQ grading, and payment approval.

