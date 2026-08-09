# Hướng dẫn tích hợp mã nguồn Kotlin Android (Smart Classroom)

Dự án Android được tổ chức theo kiến trúc sạch (**Clean Architecture**), sử dụng các công nghệ hiện đại nhất của Google khuyên dùng cho lập trình Android di động:
1. **Jetpack Compose**: Khai báo và thiết kế giao diện UI mượt mà, đồng bộc trạng thái theo thời gian thực.
2. **Room Database**: Cơ sở dữ liệu SQLite cục bộ bền vững giúp lưu trữ Offline-First thông tin phòng học, đăng ký mượn phòng, và các lịch trình sự cố.
3. **Repository Pattern + Kotlin Flows**: Stream dữ liệu phản hồi cực nhanh từ SQLite lên giao diện UI.
4. **Jetpack ViewModel**: Quản lý State/Trạng thái của các màn hình, tránh mất mát dữ liệu khi xoay màn hình hoặc chuyển hướng.

---

## Cấu trúc thư mục mã nguồn được thiết kế (com/classroom/smart)
```
com.classroom.smart/
│
├── model/
│   └── Entities.kt             # Room Entities (Người dùng, Phòng học, Đăng ký mượn, Sự cố)
│
├── database/
│   ├── RoomDAO.kt              # Room Data Access Object (Định nghĩa SQL query đăng ký/tra cứu)
│   └── SmartClassroomDatabase.kt # Thiết lập Database Room & Cài đặt sẵn dữ liệu mẫu tự động nạp
│
├── viewmodel/
│   └── ClassroomViewModel.kt   # Quản lý StateFlow, thực hiện đăng ký và đồng bộ SQLite.
│
└── ui/
    └── DashboardScreen.kt      # Giao diện Trang chủ (được thiết kế bằng Jetpack Compose)
```

---

## Thiết kế cơ sở dữ liệu phù hợp (SQLite Schema)

### 1. Bảng `rooms` (Quản lý thông tin và trạng thái phòng học)
- `id` (TEXT, Primary Key): ID định danh phòng học.
- `code` (TEXT): Số hiệu phòng (Ví dụ: `A1-301`, `B2-204`).
- `building` (TEXT): Tên tòa nhà (Ví dụ: `Tòa A`, `Tòa B`).
- `floor` (INTEGER): Tầng lầu.
- `capacity` (INTEGER): Sức chứa tối đa của phòng.
- `status` (TEXT): Trạng thái hiện tại (`Trống`, `Đang sử dụng`, `Bảo trì`).
- `amenities` (TEXT): Danh sách trang thiết bị cách nhau bằng dấu phẩy (Ví dụ: `Máy chiếu, Wi-Fi 6, Smart TV`).
- `expectedCompletion` (TEXT, Optional): Thời gian dự kiến bảo trì xong.

### 2. Bảng `bookings` (Quản lý các lượt mượn phòng)
- `id` (INTEGER, Primary Key, Auto-Increment): ID đăng ký mượn.
- `roomCode` (TEXT): Phòng học đã mượn.
- `date` (TEXT): Ngày sử dụng (Định dạng `YYYY-MM-DD`).
- `timeSlot` (TEXT): Khung giờ tiết học (Ví dụ: `Tiết 1 - Tiết 3`).
- `startTime` (TEXT): Giờ bắt đầu (`07:30`).
- `endTime` (TEXT): Giờ kết thúc (`10:00`).
- `purpose` (TEXT): Mục đích mượn (Ví dụ: `Học nhóm môn Hệ quản trị CSDL`).
- `studentName` (TEXT): Tên người đăng ký mượn.
- `studentId` (TEXT): MSSV người mượn.
- `headcount` (INTEGER): Số người thực tế tham gia.

### 3. Bảng `issues` (Quản lý các báo cáo sự cố thiết bị)
- `id` (INTEGER, Primary Key, Auto-Increment): ID báo cáo sự cố.
- `building` (TEXT): Tòa nhà xảy ra sự cố.
- `roomCode` (TEXT): Phòng học có thiết bị hỏng.
- `type` (TEXT): Loại thiết bị lỗi (`Máy điều hòa`, `Máy chiếu`...).
- `priority` (TEXT): Mức độ ưu tiên (`Thấp`, `Trung bình`, `Cao`).
- `description` (TEXT): Mô tả chi tiết tình trạng hỏng hóc.
- `timestamp` (INTEGER): Thời điểm gửi báo cáo.

---

## Cách import vào Android Studio của bạn:
1. Tạo một project Android mới sử dụng mẫu **Empty Activity (Jetpack Compose)**.
2. Sao chép các file thư mục từ repo này vào đường dẫn gói của bạn: `app/src/main/java/com/classroom/smart/`.
3. Trong file `build.gradle.kts` (Module :app), thêm các thư viện Room hỗ trợ:
   ```kotlin
   dependencies {
       val roomVersion = "2.6.1"
       implementation("androidx.room:room-runtime:$roomVersion")
       implementation("androidx.room:room-ktx:$roomVersion")
       kapt("androidx.room:room-compiler:$roomVersion") // hoặc dùng KSP
   }
   ```
4. Chạy ứng dụng thiết bị Android! Dữ liệu mẫu kiểm thử đã được nạp tự động vào SQLite thông qua lớp `DatabaseCallback` trong `SmartClassroomDatabase.kt`.
