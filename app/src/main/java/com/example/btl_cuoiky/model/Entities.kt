package com.example.btl_cuoiky.model

import androidx.room.Entity
import androidx.room.PrimaryKey

/**
 * Lớp đại diện cho thực thể Người Dùng (Sinh viên hoặc Giảng viên)
 */
@Entity(tableName = "users")
data class UserEntity(
    @PrimaryKey val studentId: String, // Mã sinh viên (VD: SV2024001)
    val fullName: String,               // Họ và tên
    val email: String,                 // Địa chỉ email trường học
    val avatarUrl: String? = null      // Đường dẫn ảnh đại diện
)

/**
 * Lớp đại diện cho cơ sở vật chất - Phòng Học
 */
@Entity(tableName = "rooms")
data class RoomEntity(
    @PrimaryKey val id: String,         // ID phòng học (Khóa chính)
    val code: String,                   // Mã phòng hiển thị (VD: A1-301)
    val building: String,               // Tên tòa nhà (VD: Tòa A)
    val floor: Int,                     // Tầng lầu (VD: tầng 3)
    val capacity: Int,                  // Sức chứa tối đa của phòng học (VD: 60 người)
    val status: String,                 // Trạng thái: "Trống" (Available), "Đang sử dụng" (Occupied), "Bảo trì" (Maintenance)
    val amenities: String,              // Các thiết bị cách nhau bởi dấu phẩy (VD: "Smart TV, Wi-Fi 6, Máy chiếu")
    val expectedCompletion: String? = null // Thời gian dự kiến hoàn thành bảo trì (nếu có, VD: "18:00")
)

/**
 * Lớp lưu trữ các thông tin lịch đặt phòng / mượn phòng của sinh viên
 */
@Entity(tableName = "bookings")
data class BookingEntity(
    @PrimaryKey(autoGenerate = true) val id: Long = 0, // ID tự động tăng
    val roomCode: String,               // Mã phòng mượn (VD: A1-301)
    val date: String,                   // Ngày mượn định dạng YYYY-MM-DD
    val timeSlot: String,               // Tiết mượn (VD: "Tiết 1 - Tiết 3")
    val startTime: String,             // Giờ bắt đầu (VD: "07:30")
    val endTime: String,               // Giờ kết thúc (VD: "10:00")
    val purpose: String,                // Mục đích mượn phòng (VD: "Học nhóm môn CSDL")
    val studentName: String,            // Tên sinh viên thực hiện mượn
    val studentId: String,              // Mã số sinh viên của người mượn phòng
    val headcount: Int                  // Số người tham gia thực tế
)

/**
 * Lớp lưu trữ báo cáo sự cố hư hại máy móc trang thiết bị
 */
@Entity(tableName = "issues")
data class IssueReportEntity(
    @PrimaryKey(autoGenerate = true) val id: Long = 0,
    val building: String,               // Tên tòa nhà gặp sự cố
    val roomCode: String,               // Phòng học xảy ra lỗi thiết bị
    val type: String,                   // Loại thiết bị hỏng (VD: "Máy chiếu", "Điều hòa")
    val priority: String,               // Mức độ gấp: "Thấp", "Trung bình", "Cao"
    val description: String,            // Mô tả chi tiết lỗi hỏng hóc
    val timestamp: Long = System.currentTimeMillis() // Thời gian gửi báo cáo sự cố (Millisecond)
)
