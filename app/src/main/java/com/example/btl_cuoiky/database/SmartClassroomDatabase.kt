package com.example.btl_cuoiky.database

import android.content.Context
import androidx.room.Database
import androidx.room.Room
import androidx.room.RoomDatabase
import androidx.sqlite.db.SupportSQLiteDatabase
import com.example.btl_cuoiky.model.UserEntity
import com.example.btl_cuoiky.model.RoomEntity
import com.example.btl_cuoiky.model.BookingEntity
import com.example.btl_cuoiky.model.IssueReportEntity
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch

/**
 * Lớp cơ sở dữ liệu chính của ứng dụng Smart Classroom sử dụng Jetpack Room
 * Đảm bảo các thuộc tính duy nhất, thread-safe bằng mẫu thiết kế Singleton.
 */
@Database(
    entities = [
        UserEntity::class, 
        RoomEntity::class, 
        BookingEntity::class, 
        IssueReportEntity::class
    ],
    version = 1,
    exportSchema = false
)
abstract class SmartClassroomDatabase : RoomDatabase() {

    // Phương thức trừu tượng trả về đối tượng truy xuất dữ liệu (DAO)
    abstract fun roomDao(): RoomDao

    companion object {
        @Volatile
        private var INSTANCE: SmartClassroomDatabase? = null

        /**
         * Lấy thực thể Database duy nhất. Sử dụng synchronized để tránh tranh chấp luồng.
         */
        fun getDatabase(context: Context, scope: CoroutineScope): SmartClassroomDatabase {
            return INSTANCE ?: synchronized(this) {
                val instance = Room.databaseBuilder(
                    context.applicationContext,
                    SmartClassroomDatabase::class.java,
                    "smart_classroom_database"
                )
                // Nạp sẵn dữ liệu mẫu mặc định khi Database được tạo mới lần đầu (onCreate)
                .addCallback(DatabaseCallback(scope))
                .build()
                INSTANCE = instance
                instance
            }
        }
    }

    /**
     * Callback hỗ trợ việc tiền xử lý và nạp dữ liệu mẫu khởi đầu vào SQLite
     */
    private class DatabaseCallback(
        private val scope: CoroutineScope
    ) : RoomDatabase.Callback() {
        override fun onCreate(db: SupportSQLiteDatabase) {
            super.onCreate(db)
            INSTANCE?.let { database ->
                scope.launch(Dispatchers.IO) {
                    populateDatabase(database.roomDao())
                }
            }
        }

        suspend fun populateDatabase(dao: RoomDao) {
            // Nạp dữ liệu phòng học mẫu phong phú từ các Tòa nhà A, B, C, D
            val sampleRooms = listOf(
                RoomEntity("1", "A1-301", "Tòa A", 3, 40, "Trống", "Microphone, Máy chiếu, Wi-Fi 6"),
                RoomEntity("2", "A1-302", "Tòa A", 3, 50, "Đang sử dụng", "Smart TV, Wi-Fi 6, Loa giảng đường"),
                RoomEntity("3", "A1-303", "Tòa A", 3, 60, "Bảo trì", "Bảng tương tác, Wi-Fi 6", "18:00"),
                RoomEntity("4", "B2-204", "Tòa B", 2, 120, "Đang sử dụng", "Projector, Audio System, Wi-Fi 6"),
                RoomEntity("5", "C3-301", "Tòa C", 3, 30, "Bảo trì", "Bảng thông minh, Điều hòa", "Ngày mai"),
                RoomEntity("6", "A4-402", "Tòa A", 4, 60, "Trống", "Smart TV, Wi-Fi 6"),
                RoomEntity("7", "B2-101", "Tòa B", 1, 80, "Trống", "Bảng viết linh hoạt, Hệ thống loa, Wi-Fi 6"),
                RoomEntity("8", "C1-102", "Tòa C", 1, 45, "Đang sử dụng", "Smart TV, Điều hòa trung tâm, Wi-Fi 6"),
                RoomEntity("9", "D1-201", "Tòa D", 2, 150, "Trống", "Hội trường lớn rộng rãi, 2 Máy chiếu chất lượng cao, Hệ thống micro"),
                RoomEntity("10", "D1-202", "Tòa D", 2, 40, "Bảo trì", "Cáp HDMI lỏng lẻo, Máy chiếu nhòe màu sắc", "2 ngày nữa"),
                RoomEntity("11", "A2-201", "Tòa A", 2, 45, "Đang sử dụng", "Smart TV cực nét, Wi-Fi 6 tốc độ cao, Mic cầm tay không dây"),
                RoomEntity("12", "B1-305", "Tòa B", 3, 65, "Trống", "Máy chiếu nét, Bảng thông minh, Điều hòa hai chiều")
            )
            dao.insertRooms(sampleRooms)

            // Nạp dữ liệu người dùng mẫu mặc định để đăng nhập tự động
            val sampleUser = UserEntity(
                studentId = "SV2024001",
                fullName = "Nguyễn Văn A",
                email = "nguyenvana@university.edu.vn",
                avatarUrl = null
            )
            dao.insertUser(sampleUser)

            // Nạp lịch đặt lịch mượn phòng học mẫu đa dạng các Ca sáng, chiều, tối
            val sampleBookings = listOf(
                BookingEntity(
                    roomCode = "A1-301",
                    date = "2026-06-14",
                    timeSlot = "Tiết 1 - Tiết 3 (07:30 - 10:00)",
                    startTime = "07:30",
                    endTime = "10:00",
                    purpose = "Học nhóm tự quản nghiên cứu môn Hệ quản trị CSDL",
                    studentName = "Nguyễn Văn A",
                    studentId = "SV2024001",
                    headcount = 35
                ),
                BookingEntity(
                    roomCode = "A1-302",
                    date = "2026-06-14",
                    timeSlot = "Tiết 1 - Tiết 3 (07:30 - 10:00)",
                    startTime = "07:30",
                    endTime = "10:00",
                    purpose = "Họp đại hội Câu lạc bộ Trí tuệ Nhân tạo trẻ",
                    studentName = "Phạm Minh Hoàng",
                    studentId = "SV2024055",
                    headcount = 48
                ),
                BookingEntity(
                    roomCode = "B2-204",
                    date = "2026-06-14",
                    timeSlot = "Tiết 7 - Tiết 9 (12:30 - 15:00)",
                    startTime = "12:30",
                    endTime = "15:00",
                    purpose = "Học bù thực hành môn Lập trình di động Kotlin",
                    studentName = "Trần Thị Lan",
                    studentId = "SV2024012",
                    headcount = 110
                ),
                BookingEntity(
                    roomCode = "C1-102",
                    date = "2026-06-14",
                    timeSlot = "Tiết 13 - Tiết 15 (18:00 - 20:30)",
                    startTime = "18:00",
                    endTime = "20:30",
                    purpose = "Trao đổi kỹ năng nói Hội sinh viên English Speaker",
                    studentName = "Lê Hồng Sơn",
                    studentId = "SV2024098",
                    headcount = 30
                ),
                BookingEntity(
                    roomCode = "A2-201",
                    date = "2026-06-13",
                    timeSlot = "Tiết 4 - Tiết 6 (10:15 - 12:45)",
                    startTime = "10:15",
                    endTime = "12:45",
                    purpose = "Nghiên cứu đồ án chuyên ngành Công nghệ thông tin",
                    studentName = "Nguyễn Văn A",
                    studentId = "SV2024001",
                    headcount = 15
                ),
                BookingEntity(
                    roomCode = "B2-204",
                    date = "2026-06-13",
                    timeSlot = "Tiết 10 - Tiết 12 (15:15 - 17:45)",
                    startTime = "15:15",
                    endTime = "17:45",
                    purpose = "Sinh hoạt chi đoàn ngoại khóa định kỳ tháng 6",
                    studentName = "Trần Thị Lan",
                    studentId = "SV2024012",
                    headcount = 95
                )
            )
            for (booking in sampleBookings) {
                dao.insertBooking(booking)
            }

            // Nạp lịch sử báo cáo sự cố cơ sở vật chất mẫu
            val sampleIssues = listOf(
                IssueReportEntity(
                    building = "Tòa A",
                    roomCode = "A1-303",
                    type = "Mạng Wi-Fi",
                    priority = "Trung bình",
                    description = "Mạng Wi-Fi bị đứt kết nối liên tục làm ảnh hưởng đến trình chiếu bài học trực tuyến của giảng viên"
                ),
                IssueReportEntity(
                    building = "Tòa C",
                    roomCode = "C3-301",
                    type = "Điều hòa",
                    priority = "Cao",
                    description = "Điều hòa bị rò rỉ nước từ dàn lạnh, kêu to và không tỏa hơi mát cho không gian sinh viên học tập"
                ),
                IssueReportEntity(
                    building = "Tòa D",
                    roomCode = "D1-202",
                    type = "Máy chiếu",
                    priority = "Cao",
                    description = "Bóng hình máy chiếu bị nhòe sọc đỏ hồng, ảnh hưởng nghiêm trọng tới khả năng đọc tài liệu học tập"
                )
            )
            for (issue in sampleIssues) {
                dao.insertIssue(issue)
            }
        }
    }
}
