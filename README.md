# Personal Schedule Management Application

Ứng dụng quản lý lịch cá nhân toàn diện với chức năng tạo, sửa, xóa và tìm kiếm các sự kiện nhắc nhở.

## 🎯 Giới Thiệu

**Personal Schedule Management Application** là một ứng dụng web hiện đại giúp bạn quản lý lịch trình và các sự kiện nhắc nhở một cách hiệu quả. Ứng dụng cung cấp giao diện người dùng thân thiện, tìm kiếm nhanh chóng, và hệ thống thông báo chuyên nghiệp.

### Tính Năng Chính:

- ✅ Tạo, sửa, xóa sự kiện
- ✅ Tìm kiếm sự kiện theo tên, ngày
- ✅ Lọc sự kiện theo khoảng thời gian (hôm nay, tuần này, tháng này)
- ✅ Nhắc nhở sự kiện trước N phút
- ✅ Hiển thị trạng thái thông báo (Đã thông báo / Chưa thông báo)
- ✅ Validation frontend toàn diện
- ✅ Giao diện đẹp với animations

---

## 🛠️ Công Nghệ Sử Dụng

### Frontend

| Công Nghệ            | Phiên Bản | Mục Đích                     |
| -------------------- | --------- | ---------------------------- |
| **React**            | 18+       | Thư viện UI, component-based |
| **TypeScript**       | 5+        | Type-safe JavaScript         |
| **Vite**             | 5+        | Build tool nhanh             |
| **Tailwind CSS**     | 3+        | Styling CSS utility          |
| **Shadcn UI**        | Latest    | Component library            |
| **Zustand**          | Latest    | State management             |
| **Sonner**           | Latest    | Toast notifications          |
| **Lucide React**     | Latest    | Icon library                 |
| **Socket.io Client** | Latest    | Real-time communication      |

### Backend

| Công Nghệ      | Phiên Bản | Mục Đích                |
| -------------- | --------- | ----------------------- |
| **Node.js**    | 18+       | Runtime JavaScript      |
| **Express.js** | 4+        | Web framework           |
| **TypeScript** | 5+        | Type-safe JavaScript    |
| **TypeORM**    | 0.3+      | ORM database            |
| **SQLite**     | Latest    | Database                |
| **Socket.io**  | Latest    | Real-time communication |
| **LangChain**  | Latest    | AI/LLM integration      |
| **LangGraph**  | Latest    | Workflow automation     |

### Công Cụ Khác

- **LangChain**: Framework AI để xây dựng ứng dụng với LLM
- **LangGraph**: Agentic workflow orchestration
- **Sonner**: Notification system

---

## 📁 Cấu Trúc Dự Án

```
personal-schedule-management-application/
├── frontend/                          # Ứng dụng React
│   ├── src/
│   │   ├── components/               # React components
│   │   │   ├── EditReminderDialog.tsx       # Dialog sửa sự kiện
│   │   │   ├── ReminderForm.tsx             # Form tạo sự kiện
│   │   │   ├── ReminderTable.tsx            # Bảng hiển thị sự kiện
│   │   │   ├── ReminderNotification.tsx     # Thông báo sự kiện
│   │   │   ├── ViewReminderDialog.tsx       # Dialog xem sự kiện
│   │   │   ├── SearchBar.tsx                # Thanh tìm kiếm
│   │   │   └── ui/                   # Shadcn UI components
│   │   ├── hooks/
│   │   │   ├── useReminders.ts       # Hook fetch reminders
│   │   │   └── useReminderActions.ts # Hook CRUD actions
│   │   ├── services/
│   │   │   └── api.ts               # API client
│   │   ├── store/
│   │   │   └── reminderStore.ts     # Zustand store
│   │   ├── types/
│   │   │   └── reminder.ts          # TypeScript types
│   │   ├── socket/
│   │   │   └── socket.ts            # Socket.io config
│   │   ├── App.tsx                  # Main component
│   │   └── main.tsx                 # Entry point
│   ├── package.json
│   ├── tsconfig.json
│   └── vite.config.ts
│
├── backend/                           # Node.js + Express server
│   ├── src/
│   │   ├── controllers/
│   │   │   └── reminder.controller.ts    # Request handlers
│   │   ├── services/
│   │   │   └── reminder.service.ts      # Business logic
│   │   ├── routes/
│   │   │   └── reminder.route.ts        # Route definitions
│   │   ├── entities/
│   │   │   └── reminder.entity.ts       # Database model
│   │   ├── dto/
│   │   │   └── reminder.dto.ts          # Data transfer objects
│   │   ├── mapper/
│   │   │   └── reminder.mapper.ts       # Entity to DTO mapper
│   │   ├── database/
│   │   │   └── data-source.ts           # Database connection
│   │   ├── middlewares/
│   │   │   ├── errorHandler.middleware.ts
│   │   │   └── validate.middleware.ts
│   │   ├── tools/
│   │   │   ├── EventReminderExtractionTool.ts
│   │   │   ├── PreprocessingTool.ts
│   │   │   └── TimeLocationExtractionTool.ts
│   │   ├── langgraph/
│   │   │   └── workflow.ts          # LangGraph workflows
│   │   ├── socket/
│   │   │   └── socket.ts            # Socket.io handlers
│   │   ├── shared/
│   │   │   └── types.ts             # Shared types
│   │   ├── utils/
│   │   │   ├── constants.ts
│   │   │   └── utils.ts
│   │   ├── configs/
│   │   └── index.ts                 # Server entry point
│   ├── package.json
│   ├── tsconfig.json
│   └── reminder.db                  # SQLite database (generated)
│
└── README.md                         # Documentation
```

---

## 💻 Cài Đặt

### Yêu Cầu Hệ Thống

- **Node.js**: v18 hoặc cao hơn
- **npm**: v9 hoặc cao hơn
- **Git**: để clone repository

### Bước 1: Clone Repository

```bash
git clone <repository-url>
cd personal-schedule-management-application
```

### Bước 2: Cài Đặt Backend

```bash
cd backend
npm install
```

### Bước 3: Cài Đặt Frontend

```bash
cd ../frontend
npm install
```

---

## 🚀 Chạy Ứng Dụng

### Chạy Backend (Development)

```bash
cd backend
npm run dev
```

- Server sẽ chạy tại: `http://localhost:3000`
- Port Socket.io: `3000`

### Chạy Frontend (Development)

```bash
cd frontend
npm run dev
```

- Frontend sẽ chạy tại: `http://localhost:5173`

## ✨ Các Tính Năng

### 1. Tạo Sự Kiện (Create)

- Nhập tên sự kiện (5-500 ký tự)
- Chọn thời gian bắt đầu
- Chọn thời gian kết thúc (tùy chọn)
- Nhập địa điểm
- Đặt thời gian nhắc nhở (> 0 phút)
- Validation frontend kiểm tra tất cả các trường

### 2. Sửa Sự Kiện (Update)

- Chỉnh sửa bất kỳ trường nào
- Validation:
  - Event: 5-500 ký tự
  - Location: bắt buộc
  - Start_time: không được là quá khứ
  - End_time: phải sau start_time (nếu có)
  - Reminder_minutes: phải > 0
- Chỉ gửi những trường bị thay đổi (dirty values)
- Toast success/error notifications

### 3. Xóa Sự Kiện (Delete)

- Xóa sự kiện trực tiếp từ bảng
- Xác nhận trước khi xóa

### 4. Xem Sự Kiện (View)

- Xem chi tiết sự kiện trong dialog
- Hiển thị tất cả thông tin

### 5. Tìm Kiếm & Lọc

- **Tìm kiếm**: Theo tên sự kiện hoặc địa điểm
- **Lọc theo thời gian**:
  - Hôm nay
  - Tuần này
  - Tháng này
- Pagination: 10 items mỗi trang

### 6. Trạng Thái Thông Báo

- Badge hiển thị: "✓ Đã thông báo" (xanh) hoặc "⏱️ Chưa thông báo" (vàng)
- Cập nhật real-time via Socket.io

### 7. Notifications

- Toast thông báo success/error khi CRUD
- Notification modal khi sự kiện nhắc nhở

### 8. AI-Powered Features (LangChain + LangGraph)

- **Event Reminder Extraction**: Trích xuất thông tin sự kiện và thời gian nhắc trước từ văn bản tự nhiên
- **Time & Location Recognition**: Nhận diện thời gian và địa điểm tự động
- **Preprocessing**: Xử lý và chuẩn hóa dữ liệu đầu vào
- **Workflow Automation**: Quy trình tự động hóa bằng LangGraph
- **Natural Language Processing**: Hiểu ý định người dùng
