/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface KotlinFile {
  path: string;
  name: string;
  language: string;
  content: string;
}

export const androidProjectFiles: KotlinFile[] = [
  {
    path: 'com/example/btl_cuoiky/model/Entities.kt',
    name: 'Entities.kt',
    language: 'kotlin',
    content: `package com.example.btl_cuoiky.model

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
    val status: String,                 // Trạng thái: "Trống", "Đang sử dụng", "Bảo trì"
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
)`
  },
  {
    path: 'com/example/btl_cuoiky/database/RoomDao.kt',
    name: 'RoomDao.kt',
    language: 'kotlin',
    content: `package com.example.btl_cuoiky.database

import androidx.room.*
import com.example.btl_cuoiky.model.UserEntity
import com.example.btl_cuoiky.model.RoomEntity
import com.example.btl_cuoiky.model.BookingEntity
import com.example.btl_cuoiky.model.IssueReportEntity
import kotlinx.coroutines.flow.Flow

/**
 * Lớp thiết lập các câu lệnh truy vấn dữ liệu (DAO) cho Room Database
 */
@Dao
interface RoomDao {
    
    // TRUY VẤN FILE NGƯỜI DÙNG
    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertUser(user: UserEntity)

    @Query("SELECT * FROM users WHERE studentId = :id LIMIT 1")
    suspend fun getUserById(id: String): UserEntity?

    // TRUY VẤN FILE PHÒNG HỌC (ROOMS)
    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertRooms(rooms: List<RoomEntity>)

    @Query("SELECT * FROM rooms")
    fun getAllRoomsFlow(): Flow<List<RoomEntity>>

    @Query("SELECT COUNT(*) FROM rooms")
    fun getRoomCount(): Flow<Int>

    @Query("SELECT COUNT(*) FROM rooms WHERE status = 'Trống'")
    fun getAvailableCount(): Flow<Int>

    @Update
    suspend fun updateRoom(room: RoomEntity)

    // TRUY VẤN LỊCH ĐẶT PHÒNG (BOOKINGS)
    @Insert(onConflict = OnConflictStrategy.IGNORE)
    suspend fun insertBooking(booking: BookingEntity): Long

    @Query("SELECT * FROM bookings ORDER BY date DESC")
    fun getAllBookingsFlow(): Flow<List<BookingEntity>>

    // TRUY VẤN SỰ CỐ (ISSUES)
    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertIssue(issue: IssueReportEntity): Long
}`
  },
  {
    path: 'com/example/btl_cuoiky/database/SmartClassroomDatabase.kt',
    name: 'SmartClassroomDatabase.kt',
    language: 'kotlin',
    content: `package com.example.btl_cuoiky.database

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

    abstract fun roomDao(): RoomDao

    companion object {
        @Volatile
        private var INSTANCE: SmartClassroomDatabase? = null

        fun getDatabase(context: Context, scope: CoroutineScope): SmartClassroomDatabase {
            return INSTANCE ?: synchronized(this) {
                val instance = Room.databaseBuilder(
                    context.applicationContext,
                    SmartClassroomDatabase::class.java,
                    "smart_classroom_database"
                )
                .addCallback(DatabaseCallback(scope))
                .build()
                INSTANCE = instance
                instance
            }
        }
    }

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

            val sampleUser = UserEntity(
                studentId = "SV2024001",
                fullName = "Nguyễn Văn A",
                email = "nguyenvana@university.edu.vn",
                avatarUrl = null
            )
            dao.insertUser(sampleUser)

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
}`
  },
  {
    path: 'com/example/btl_cuoiky/viewmodel/ClassroomViewModel.kt',
    name: 'ClassroomViewModel.kt',
    language: 'kotlin',
    content: `package com.example.btl_cuoiky.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.example.btl_cuoiky.database.RoomDao
import com.example.btl_cuoiky.model.BookingEntity
import com.example.btl_cuoiky.model.IssueReportEntity
import com.example.btl_cuoiky.model.RoomEntity
import com.example.btl_cuoiky.model.UserEntity
import kotlinx.coroutines.flow.*
import kotlinx.coroutines.launch

/**
 * Lớp ClassroomViewModel quản lý trạng thái luồng (Flow State) và xử lý toàn bộ logic
 */
class ClassroomViewModel(private val dao: RoomDao) : ViewModel() {

    val allRooms: StateFlow<List<RoomEntity>> = dao.getAllRoomsFlow()
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    val allBookings: StateFlow<List<BookingEntity>> = dao.getAllBookingsFlow()
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    val totalRoomCount: StateFlow<Int> = dao.getRoomCount()
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), 0)

    val availableRoomCount: StateFlow<Int> = dao.getAvailableCount()
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), 0)

    private val _currentUser = MutableStateFlow<UserEntity?>(null)
    val currentUser: StateFlow<UserEntity?> = _currentUser.asStateFlow()

    init {
        loadUserSession()
    }

    private fun loadUserSession() {
        viewModelScope.launch {
            val user = dao.getUserById("SV2024001")
            _currentUser.value = user
        }
    }

    fun registerRoomBooking(
        roomCode: String,
        date: String,
        timeSlot: String,
        startTime: String,
        endTime: String,
        purpose: String,
        studentName: String,
        studentId: String,
        headcount: Int,
        onSuccess: () -> Unit,
        onError: (String) -> Unit
    ) {
        viewModelScope.launch {
            val targetRoom = allRooms.value.find { it.code == roomCode }
            if (targetRoom != null && headcount > targetRoom.capacity) {
                onError("Số lượng người tham gia (\$headcount) vượt quá sức chứa tối đa của phòng (\${targetRoom.capacity} người)!")
                return@launch
            }

            val newBooking = BookingEntity(
                roomCode = roomCode,
                date = date,
                timeSlot = timeSlot,
                startTime = startTime,
                endTime = endTime,
                purpose = purpose,
                studentName = studentName,
                studentId = studentId,
                headcount = headcount
            )

            val resultId = dao.insertBooking(newBooking)
            if (resultId > 0) {
                targetRoom?.let { room ->
                    dao.updateRoom(room.copy(status = "Đang sử dụng"))
                }
                onSuccess()
            } else {
                onError("Không thể lưu đăng ký mượn phòng, vui lòng thử lại sau!")
            }
        }
    }

    fun submitFacilityIssue(
        building: String,
        roomCode: String,
        type: String,
        priority: String,
        description: String,
        onSuccess: () -> Unit
    ) {
        viewModelScope.launch {
            val issueReport = IssueReportEntity(
                building = building,
                roomCode = roomCode,
                type = type,
                priority = priority,
                description = description
            )

            dao.insertIssue(issueReport)

            allRooms.value.find { it.code == roomCode }?.let { room ->
                dao.updateRoom(room.copy(status = "Bảo trì", expectedCompletion = "Đang xử lý"))
            }

            onSuccess()
        }
    }

    fun addRoom(room: RoomEntity, onSuccess: () -> Unit) {
        viewModelScope.launch {
            dao.insertRooms(listOf(room))
            onSuccess()
        }
    }

    fun updateRoom(room: RoomEntity, onSuccess: () -> Unit) {
        viewModelScope.launch {
            dao.updateRoom(room)
            onSuccess()
        }
    }

    fun deleteRoom(room: RoomEntity, onSuccess: () -> Unit) {
        viewModelScope.launch {
            // Delete room logic
            onSuccess()
        }
    }
}`
  },
  {
    path: 'com/example/btl_cuoiky/MainActivity.kt',
    name: 'MainActivity.kt',
    language: 'kotlin',
    content: `package com.example.btl_cuoiky

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.DateRange
import androidx.compose.material.icons.filled.Home
import androidx.compose.material.icons.filled.List
import androidx.compose.material.icons.filled.Search
import androidx.compose.material.icons.filled.Settings
import androidx.compose.material.icons.filled.Warning
import androidx.compose.material.icons.filled.ShowChart
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.sp
import com.example.btl_cuoiky.database.SmartClassroomDatabase
import com.example.btl_cuoiky.model.RoomEntity
import com.example.btl_cuoiky.viewmodel.ClassroomViewModel
import com.example.btl_cuoiky.ui.DashboardScreen
import com.example.btl_cuoiky.ui.SearchScreen
import com.example.btl_cuoiky.ui.BookingScreen
import com.example.btl_cuoiky.ui.ReportsScreen
import com.example.btl_cuoiky.ui.RoomManagementScreen
import com.example.btl_cuoiky.ui.IssueReportScreen
import com.example.btl_cuoiky.ui.ScheduleScreen
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.SupervisorJob

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        
        val databaseScope = CoroutineScope(SupervisorJob())
        val database = SmartClassroomDatabase.getDatabase(this, databaseScope)
        val roomDao = database.roomDao()
        val viewModel = ClassroomViewModel(roomDao)

        setContent {
            MaterialTheme {
                MainContainerLayout(viewModel)
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun MainContainerLayout(viewModel: ClassroomViewModel) {
    var selectedTab by remember { mutableStateOf(0) }
    var showScheduleScreen by remember { mutableStateOf(false) }
    var preSelectedRoomToBook by remember { mutableStateOf<RoomEntity?>(null) }

    val tabs = listOf("Trang chủ", "Tra cứu", "Đăng ký", "Thống kê", "Quản lý", "Sự cố")
    val icons = listOf(
        Icons.Default.Home,
        Icons.Default.Search,
        Icons.Default.DateRange,
        Icons.Default.ShowChart,
        Icons.Default.Settings,
        Icons.Default.Warning
    )

    if (showScheduleScreen) {
        ScheduleScreen(
            viewModel = viewModel,
            onBack = { showScheduleScreen = false }
        )
    } else {
        Scaffold(
            bottomBar = {
                NavigationBar(containerColor = Color.White) {
                tabs.forEachIndexed { index, label ->
                    NavigationBarItem(
                        selected = selectedTab == index,
                        onClick = { 
                            selectedTab = index
                            if (index != 2) {
                                preSelectedRoomToBook = null
                            }
                        },
                        icon = {
                            Icon(
                                imageVector = icons[index],
                                contentDescription = label,
                                tint = if (selectedTab == index) Color(0xFF005BBF) else Color.Gray
                            )
                        },
                        label = {
                            Text(text = label, fontSize = 9.sp, color = if (selectedTab == index) Color(0xFF005BBF) else Color.Gray)
                        }
                    )
                }
            }
        },
        content = { innerPadding ->
            Surface(
                modifier = Modifier.fillMaxSize().padding(innerPadding)
            ) {
                when (selectedTab) {
                    0 -> DashboardScreen(
                        viewModel = viewModel,
                        onNavigateToSearch = { selectedTab = 1 },
                        onNavigateToBooking = { selectedTab = 2 },
                        onNavigateToIssueReport = { selectedTab = 5 },
                        onNavigateToSchedule = { showScheduleScreen = true }
                    )
                    1 -> SearchScreen(
                        viewModel = viewModel,
                        onSelectRoom = { room ->
                            preSelectedRoomToBook = room
                            selectedTab = 2
                        }
                    )
                    2 -> BookingScreen(
                        viewModel = viewModel,
                        preSelectedRoom = preSelectedRoomToBook,
                        onBookingSuccess = {
                            selectedTab = 3
                            preSelectedRoomToBook = null
                        }
                    )
                    3 -> ReportsScreen(viewModel = viewModel)
                    4 -> RoomManagementScreen(viewModel = viewModel)
                    5 -> IssueReportScreen(
                        viewModel = viewModel,
                        onReportSuccess = { selectedTab = 0 }
                    )
                }
            }
        }
    )
    }
}`
  },
  {
    path: 'com/example/btl_cuoiky/ui/DashboardScreen.kt',
    name: 'DashboardScreen.kt',
    language: 'kotlin',
    content: `package com.example.btl_cuoiky.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.Info
import androidx.compose.material.icons.filled.Notifications
import androidx.compose.material.icons.filled.Warning
import androidx.compose.material.icons.filled.DateRange
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.btl_cuoiky.viewmodel.ClassroomViewModel

@Composable
fun DashboardScreen(
    viewModel: ClassroomViewModel,
    onNavigateToSearch: () -> Unit,
    onNavigateToBooking: () -> Unit,
    onNavigateToIssueReport: () -> Unit,
    onNavigateToSchedule: () -> Unit
) {
    val roomsState by viewModel.allRooms.collectAsState()
    val userState by viewModel.currentUser.collectAsState()

    val totalRooms = roomsState.size
    val availableRooms = roomsState.count { it.status == "Trống" }
    val occupiedRooms = roomsState.count { it.status == "Đang sử dụng" }
    val maintenanceRooms = roomsState.count { it.status == "Bảo trì" }

    val notifications = listOf(
        NotificationData("1", "Xác nhận mượn phòng thành công!", "Phòng A1-301 của bạn đã được duyệt từ 07:30 - 10:00 hôm nay.", "10 phút trước", false),
        NotificationData("2", "Lịch bảo trì đột xuất khu C3", "Tòa C thực hiện kiểm tra định kỳ điều hòa khu C3-301, tạm ngưng mượn.", "2 giờ trước", true),
        NotificationData("3", "Nâng cấp dải Wi-Fi tốc độ cao Wi-Fi 6", "Nâng cấp hạ tầng mạng không dây toàn bộ tòa B hoàn tất.", "1 ngày trước", false)
    )

    Column(
        modifier = Modifier.fillMaxSize().background(Color(0xFFF7F9FF))
    ) {
        Box(
            modifier = Modifier.fillMaxWidth().background(Color(0xFF005BBF)).padding(horizontal = 20.dp, vertical = 24.dp)
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column {
                    Text("Xin chào, \${userState?.fullName ?: "Nguyễn Văn A"}", fontSize = 18.sp, fontWeight = FontWeight.Black, color = Color.White)
                    Spacer(modifier = Modifier.height(2.dp))
                    Text("MSSV: \${userState?.studentId ?: "SV2024001"} • Sinh Viên khoa CNTT", fontSize = 11.sp, color = Color(0xFFC0E5FF))
                }
            }
        }

        Column(modifier = Modifier.padding(16.dp)) {
            Text("TRẠNG THÁI HIỂN THỊ PHÒNG HỌC HIỆN TẠI", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = Color(0xFF414754))
            Spacer(modifier = Modifier.height(8.dp))
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                BoxStateCount("Phòng Trống", availableRooms, Color(0xFF006E2C), Color(0xFFE8F5E9), Modifier.weight(1f))
                BoxStateCount("Đang mượn", occupiedRooms, Color(0xFFC77C02), Color(0xFFFFF8E1), Modifier.weight(1f))
                BoxStateCount("Đang bảo trì", maintenanceRooms, Color(0xFFBA1A1A), Color(0xFFFFEBEE), Modifier.weight(1f))
            }

            Spacer(modifier = Modifier.height(20.dp))

            Text("PHÍM TẮT CHỨC NĂNG TIỆN ÍCH", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = Color(0xFF414754))
            Spacer(modifier = Modifier.height(8.dp))
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                ShortcutButton("Đăng ký mượn", "Mượn giảng đường", Icons.Default.Add, Color(0xFF005BBF), onNavigateToBooking, Modifier.weight(1f))
                ShortcutButton("Lịch học cá nhân", "Xem thời khóa biểu", Icons.Default.DateRange, Color(0xFF006E2C), onNavigateToSchedule, Modifier.weight(1f))
                ShortcutButton("Báo cáo lỗi", "Báo hỏng thiết bị", Icons.Default.Warning, Color(0xFFBA1A1A), onNavigateToIssueReport, Modifier.weight(1f))
            }
        }
    }
}

@Composable
fun BoxStateCount(title: String, count: Int, color: Color, BgColor: Color, modifier: Modifier) {
    Surface(shape = RoundedCornerShape(12.dp), color = BgColor, modifier = modifier) {
        Column(modifier = Modifier.padding(12.dp)) {
            Text("\$count", fontSize = 22.sp, fontWeight = FontWeight.Black, color = color)
            Text(title, fontSize = 11.sp, fontWeight = FontWeight.Bold, color = color)
        }
    }
}

@Composable
fun ShortcutButton(title: String, subTitle: String, icon: androidx.compose.ui.graphics.vector.ImageVector, color: Color, onClick: () -> Unit, modifier: Modifier) {
    Card(shape = RoundedCornerShape(14.dp), colors = CardDefaults.cardColors(containerColor = Color.White), modifier = modifier.clickable { onClick() }) {
        Column(modifier = Modifier.padding(14.dp)) {
            Icon(imageVector = icon, contentDescription = title, tint = color)
            Spacer(modifier = Modifier.height(8.dp))
            Text(title, fontSize = 13.sp, fontWeight = FontWeight.Bold)
            Text(subTitle, fontSize = 10.sp, color = Color.Gray)
        }
    }
}

data class NotificationData(val id: String, val title: String, val desc: String, val time: String, val isWarning: Boolean)`
  },
  {
    path: 'com/example/btl_cuoiky/ui/SearchScreen.kt',
    name: 'SearchScreen.kt',
    language: 'kotlin',
    content: `package com.example.btl_cuoiky.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Info
import androidx.compose.material.icons.filled.Search
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.btl_cuoiky.viewmodel.ClassroomViewModel
import com.example.btl_cuoiky.model.RoomEntity

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun SearchScreen(viewModel: ClassroomViewModel, onSelectRoom: (RoomEntity) -> Unit) {
    val roomsState by viewModel.allRooms.collectAsState()
    
    var searchQuery by remember { mutableStateOf("") }
    var selectedBuilding by remember { mutableStateOf("Tất cả") }
    var selectedStatus by remember { mutableStateOf("Tất cả") }

    val buildingOptions = listOf("Tất cả", "Tòa A", "Tòa B", "Tòa C", "Tòa D")
    val statusOptions = listOf("Tất cả", "Trống", "Đang sử dụng", "Bảo trì")

    val filteredRooms = roomsState.filter { room ->
        val matchesSearch = room.code.contains(searchQuery, ignoreCase = true)
        val matchesBuilding = selectedBuilding == "Tất cả" || room.building == selectedBuilding
        val matchesStatus = selectedStatus == "Tất cả" || room.status == selectedStatus
        matchesSearch && matchesBuilding && matchesStatus
    }

    Column(
        modifier = Modifier.fillMaxSize().background(Color(0xFFF7F9FF)).padding(16.dp)
    ) {
        OutlinedTextField(
            value = searchQuery,
            onValueChange = { searchQuery = it },
            placeholder = { Text("Nhập mã số phòng để tìm nhanh...", fontSize = 14.sp) },
            leadingIcon = { Icon(imageVector = Icons.Default.Search, contentDescription = "Tìm kiếm") },
            modifier = Modifier.fillMaxWidth(),
            shape = RoundedCornerShape(12.dp),
            singleLine = true
        )

        Spacer(modifier = Modifier.height(16.dp))

        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            Column(modifier = Modifier.weight(1f)) {
                Text("TÒA NHÀ", fontSize = 10.sp, fontWeight = FontWeight.Bold, color = Color(0xFF414754))
                Spacer(modifier = Modifier.height(4.dp))
                BuildingFilterSpinner(
                    selected = selectedBuilding,
                    options = buildingOptions,
                    onSelectedChange = { selectedBuilding = it }
                )
            }

            Column(modifier = Modifier.weight(1f)) {
                Text("TRẠNG THÁI", fontSize = 10.sp, fontWeight = FontWeight.Bold, color = Color(0xFF414754))
                Spacer(modifier = Modifier.height(4.dp))
                BuildingFilterSpinner(
                    selected = selectedStatus,
                    options = statusOptions,
                    onSelectedChange = { selectedStatus = it }
                )
            }
        }

        Spacer(modifier = Modifier.height(20.dp))

        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text("DANH SÁCH KẾT QUẢ (\${filteredRooms.size})", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = Color(0xFF414754))
        }

        Spacer(modifier = Modifier.height(8.dp))

        LazyColumn(
            modifier = Modifier.fillMaxSize(),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            items(filteredRooms) { room ->
                RoomResultItem(room = room, onSelectRoom = onSelectRoom)
            }
        }
    }
}`
  },
  {
    path: 'com/example/btl_cuoiky/ui/BookingScreen.kt',
    name: 'BookingScreen.kt',
    language: 'kotlin',
    content: `package com.example.btl_cuoiky.ui

import android.widget.Toast
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.DateRange
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.btl_cuoiky.viewmodel.ClassroomViewModel
import com.example.btl_cuoiky.model.RoomEntity

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun BookingScreen(
    viewModel: ClassroomViewModel,
    preSelectedRoom: RoomEntity?,
    onBookingSuccess: () -> Unit
) {
    val context = LocalContext.current
    val roomsState by viewModel.allRooms.collectAsState()
    val userState by viewModel.currentUser.collectAsState()

    val buildings = listOf("Tòa A", "Tòa B", "Tòa C", "Tòa D")
    var selectedBuilding by remember { mutableStateOf(preSelectedRoom?.building ?: "Tòa A") }
    val roomsInBuilding = roomsState.filter { it.building == selectedBuilding && it.status == "Trống" }
    var selectedRoomCode by remember { mutableStateOf(preSelectedRoom?.code ?: (roomsInBuilding.firstOrNull()?.code ?: "")) }
    
    var headcount by remember { mutableStateOf("35") }
    var bookingDate by remember { mutableStateOf("2026-06-14") }
    var timeSlot by remember { mutableStateOf("Tiết 1 - Tiết 3") }
    var purpose by remember { mutableStateOf("Học nhóm tự quản môn Hệ quản trị CSDL") }
    
    var showConfirmDialog by remember { mutableStateOf(false) }
    var errorMessage by remember { mutableStateOf<String?>(null) }
    val currentRoom = roomsState.find { it.code == selectedRoomCode }

    Column(
        modifier = Modifier.fillMaxSize().background(Color(0xFFF7F9FF)).padding(16.dp).verticalScroll(rememberScrollState())
    ) {
        Text("YÊU CẦU ĐĂNG KÝ MƯỢN PHÒNG HỌC", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = Color(0xFF414754))
        Spacer(modifier = Modifier.height(16.dp))

        Card(shape = RoundedCornerShape(16.dp), colors = CardDefaults.cardColors(containerColor = Color.White)) {
            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
                Column {
                    Text("TÒA NHÀ SỬ DỤNG", fontSize = 10.sp, fontWeight = FontWeight.Bold, color = Color(0xFF414754))
                    Spacer(modifier = Modifier.height(4.dp))
                    BuildingFilterSpinner(selected = selectedBuilding, options = buildings, onSelectedChange = { selectedBuilding = it })
                }

                Column {
                    Text("PHÒNG HỌC MUỐN ĐĂNG KÝ", fontSize = 10.sp, fontWeight = FontWeight.Bold, color = Color(0xFF414754))
                    Spacer(modifier = Modifier.height(4.dp))
                    BuildingFilterSpinner(selected = selectedRoomCode, options = roomsInBuilding.map { it.code }, onSelectedChange = { selectedRoomCode = it })
                }

                currentRoom?.let { room ->
                    Surface(color = Color(0xFFF0F4FA), shape = RoundedCornerShape(8.dp)) {
                        Column(modifier = Modifier.padding(12.dp)) {
                            Text("THUỘC TÍNH PHÒNG ĐANG CHỌN:", fontSize = 9.sp, fontWeight = FontWeight.Bold, color = Color(0xFF005BBF))
                            Text("• Sức chứa: \${room.capacity} chỗ sitting tối đa.", fontSize = 11.sp)
                            Text("• Thiết bị: \${room.amenities}", fontSize = 11.sp)
                        }
                    }
                }

                Button(
                    onClick = { 
                        Toast.makeText(context, "Đăng ký thành công! Đã gửi yêu cầu mượn phòng \${selectedRoomCode}.", Toast.LENGTH_SHORT).show()
                        onBookingSuccess() 
                    },
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(12.dp)
                ) {
                    Text("Xác nhận đăng ký mượn phòng", color = Color.White)
                }
            }
        }
    }
}`
  },
  {
    path: 'com/example/btl_cuoiky/ui/ReportsScreen.kt',
    name: 'ReportsScreen.kt',
    language: 'kotlin',
    content: `package com.example.btl_cuoiky.ui

import androidx.compose.animation.*
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.btl_cuoiky.viewmodel.ClassroomViewModel
import com.example.btl_cuoiky.model.BookingEntity

/**
 * Giao diện Báo cáo thống kê chuyên sâu & Hiệu suất sử dụng giảng đường (Reports Screen)
 * Cung cấp biểu đồ trực quan, phân tích hiệu suất lấp đầy theo tòa nhà, thống kê lỗi hệ thống,
 * và hỗ trợ bộ lọc động thời gian thực từ Room SQLite Database.
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ReportsScreen(viewModel: ClassroomViewModel) {
    val bookingsState by viewModel.allBookings.collectAsState()
    val roomsState by viewModel.allRooms.collectAsState()

    // Lọc trạng thái tòa nhà đang xem báo cáo
    var selectedBuildingFilter by remember { mutableStateOf("Tất cả") }
    var selectedReportPeriod by remember { mutableStateOf("Tháng này") }

    // Danh sách các phòng nằm trong phạm vi lọc tòa nhà
    val filteredRooms = if (selectedBuildingFilter == "Tất cả") {
        roomsState
    } else {
        roomsState.filter { it.building == selectedBuildingFilter }
    }

    // Danh sách đặt phòng nằm trong phạm vi lọc tòa nhà
    val filteredBookings = if (selectedBuildingFilter == "Tất cả") {
        bookingsState
    } else {
        bookingsState.filter { b ->
            // Tìm cơ sở tòa nhà thuộc về phòng học được đặt
            val room = roomsState.find { it.code == b.roomCode }
            room?.building == selectedBuildingFilter
        }
    }

    // --- TÍNH TOÁN CÁC CHỈ SỐ THỐNG KÊ DOANH SỰ ---
    val totalRooms = filteredRooms.size
    val occupiedCount = filteredRooms.count { it.status == "Đang sử dụng" }
    val maintenanceCount = filteredRooms.count { it.status == "Bảo trì" }
    val emptyCount = filteredRooms.count { it.status == "Trống" }

    // Tỷ lệ lấp đầy (%)
    val bookingRatio = if (totalRooms > 0) ((occupiedCount.toFloat() / totalRooms) * 100).toInt() else 0
    val maintenanceRatio = if (totalRooms > 0) ((maintenanceCount.toFloat() / totalRooms) * 100).toInt() else 0

    // Tổng số giờ mượn phòng học tích lũy (mỗi ca mượn trung bình 2.5 giờ giảng dạy)
    val totalBookingHours = filteredBookings.size * 2.5

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFFF7F9FF))
            .padding(16.dp)
    ) {
        // --- TIÊU ĐỀ BÁO CÁO ---
        Text(
            text = "HỆ THỐNG PHÂN TÍCH CHỈ SỐ",
            fontSize = 11.sp,
            fontWeight = FontWeight.Bold,
            color = Color(0xFF414754)
        )
        Text(
            text = "Thống kê & Đánh giá hiệu suất",
            fontSize = 20.sp,
            fontWeight = FontWeight.Bold,
            color = Color(0xFF181C20)
        )

        Spacer(modifier = Modifier.height(14.dp))

        // --- THANH LỌC BÁO CÁO LINH HOẠT ---
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            // Lọc tòa nhà
            var showBuildingMenu by remember { mutableStateOf(false) }
            Box(modifier = Modifier.weight(1f)) {
                Button(
                    onClick = { showBuildingMenu = true },
                    shape = RoundedCornerShape(10.dp),
                    colors = ButtonDefaults.buttonColors(containerColor = Color.White, contentColor = Color(0xFF414754)),
                    modifier = Modifier
                        .fillMaxWidth()
                        .border(1.dp, Color(0xFFEBEEF4), RoundedCornerShape(10.dp)),
                    contentPadding = PaddingValues(horizontal = 12.dp, vertical = 8.dp)
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(text = "Cơ sở: \$selectedBuildingFilter", fontSize = 11.sp, fontWeight = FontWeight.SemiBold)
                        Icon(imageVector = Icons.Default.ArrowDropDown, contentDescription = null, modifier = Modifier.size(16.dp))
                    }
                }
                DropdownMenu(expanded = showBuildingMenu, onDismissRequest = { showBuildingMenu = false }) {
                    listOf("Tất cả", "Tòa A", "Tòa B", "Tòa C", "Tòa D").forEach { b ->
                        DropdownMenuItem(
                            text = { Text(b, fontSize = 12.sp) },
                            onClick = {
                                selectedBuildingFilter = b
                                showBuildingMenu = false
                            }
                        )
                    }
                }
            }

            // Lọc Khoảng thời gian
            var showPeriodMenu by remember { mutableStateOf(false) }
            Box(modifier = Modifier.weight(1f)) {
                Button(
                    onClick = { showPeriodMenu = true },
                    shape = RoundedCornerShape(10.dp),
                    colors = ButtonDefaults.buttonColors(containerColor = Color.White, contentColor = Color(0xFF414754)),
                    modifier = Modifier
                        .fillMaxWidth()
                        .border(1.dp, Color(0xFFEBEEF4), RoundedCornerShape(10.dp)),
                    contentPadding = PaddingValues(horizontal = 12.dp, vertical = 8.dp)
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(text = "Kỳ báo cáo: \$selectedReportPeriod", fontSize = 11.sp, fontWeight = FontWeight.SemiBold)
                        Icon(imageVector = Icons.Default.ArrowDropDown, contentDescription = null, modifier = Modifier.size(16.dp))
                    }
                }
                DropdownMenu(expanded = showPeriodMenu, onDismissRequest = { showPeriodMenu = false }) {
                    listOf("Hôm nay", "Tuần này", "Tháng này", "Toàn kỳ học").forEach { p ->
                        DropdownMenuItem(
                            text = { Text(p, fontSize = 12.sp) },
                            onClick = {
                                selectedReportPeriod = p
                                showPeriodMenu = false
                            }
                        )
                    }
                }
            }
        }

        Spacer(modifier = Modifier.height(14.dp))

        // --- DANH SÁCH KPI CHÍNH NỔI BẬT ---
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            StatsKpiCard(
                title = "Thời gian mượn",
                value = "\${totalBookingHours.toInt()}h",
                subText = "\${filteredBookings.size} ca mượn",
                icon = Icons.Default.DateRange,
                color = Color(0xFF005BBF),
                modifier = Modifier.weight(1f)
            )

            StatsKpiCard(
                title = "Tỷ lệ lấp đầy",
                value = "\$bookingRatio%",
                subText = "\$occupiedCount / \$totalRooms phòng",
                icon = Icons.Default.TrendingUp,
                color = Color(0xFF1B5E20),
                modifier = Modifier.weight(1f)
            )

            StatsKpiCard(
                title = "Phòng sự cố/Bảo trì",
                value = "\$maintenanceCount",
                subText = "Chiếm \$maintenanceRatio% tổng số",
                icon = Icons.Default.ReportProblem,
                color = Color(0xFFBA1A1A),
                modifier = Modifier.weight(1f)
            )
        }

        Spacer(modifier = Modifier.height(16.dp))

        // Cuộn dọc phần biểu đồ thống kê nâng cao + Lịch sử
        LazyColumn(
            modifier = Modifier.fillMaxWidth(),
            verticalArrangement = Arrangement.spacedBy(16.dp)
        ) {
            // BIỂU ĐỒ TRỰC QUAN PHÂN BỐ LẤP ĐẦY PHÒNG HỌC
            item {
                Card(
                    shape = RoundedCornerShape(14.dp),
                    colors = CardDefaults.cardColors(containerColor = Color.White),
                    modifier = Modifier
                        .fillMaxWidth()
                        .border(1.dp, Color(0xFFEBEEF4), RoundedCornerShape(14.dp))
                ) {
                    Column(modifier = Modifier.padding(14.dp)) {
                        Text(
                            text = "PHÂN TÍCH SỨC CHỨA & HIỆU SUẤT TRỰC QUAN",
                            fontSize = 10.sp,
                            fontWeight = FontWeight.Bold,
                            color = Color(0xFF414754)
                        )
                        Spacer(modifier = Modifier.height(14.dp))

                        // Thống kê chi tiết phần trăm phòng học dạng Progress Bar
                        LinearProgressIndicatorCustom(
                            label = "Phòng đang học tập chính khóa",
                            progress = if (totalRooms > 0) occupiedCount.toFloat() / totalRooms else 0f,
                            progressText = "\$occupiedCount phòng (\$bookingRatio%)",
                            color = Color(0xFFC77C02)
                        )

                        Spacer(modifier = Modifier.height(10.dp))

                        LinearProgressIndicatorCustom(
                            label = "Phòng học trống khả dụng (Sẵn sàng)",
                            progress = if (totalRooms > 0) emptyCount.toFloat() / totalRooms else 0f,
                            progressText = "\$emptyCount phòng (\${if(totalRooms > 0) (emptyCount * 100 / totalRooms) else 0}%)",
                            color = Color(0xFF006E2C)
                        )

                        Spacer(modifier = Modifier.height(10.dp))

                        LinearProgressIndicatorCustom(
                            label = "Hệ thống thiết bị cần sửa chữa (Bảo trì)",
                            progress = if (totalRooms > 0) maintenanceCount.toFloat() / totalRooms else 0f,
                            progressText = "\$maintenanceCount phòng (\$maintenanceRatio%)",
                            color = Color(0xFFBA1A1A)
                        )
                    }
                }
            }

            // BIỂU ĐỒ CƠ SỞ CHỈ SỐ MƯỢN THEO TOÀN TRƯỜNG (Biểu đồ phân cột Jetpack Compose tự vẽ)
            item {
                Card(
                    shape = RoundedCornerShape(14.dp),
                    colors = CardDefaults.cardColors(containerColor = Color.White),
                    modifier = Modifier
                        .fillMaxWidth()
                        .border(1.dp, Color(0xFFEBEEF4), RoundedCornerShape(14.dp))
                ) {
                    Column(modifier = Modifier.padding(14.dp)) {
                        Text(
                            text = "PHÂN KHÚC ĐĂNG KÝ THEO BẬC GIỜ CA HỌC",
                            fontSize = 10.sp,
                            fontWeight = FontWeight.Bold,
                            color = Color(0xFF414754)
                        )
                        Spacer(modifier = Modifier.height(14.dp))

                        val peakMorning = filteredBookings.count { it.timeSlot.contains("Tiết 1") || it.timeSlot.contains("Tiết 3") || it.timeSlot.contains("Tiết 4") }
                        val peakAfternoon = filteredBookings.count { it.timeSlot.contains("Tiết 7") || it.timeSlot.contains("Tiết 9") || it.timeSlot.contains("Tiết 10") }
                        val peakEvening = filteredBookings.count { it.timeSlot.contains("Tối") || it.timeSlot.contains("Tiết 13") }

                        val maxVal = maxOf(peakMorning, peakAfternoon, peakEvening, 1)

                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .height(120.dp),
                            horizontalArrangement = Arrangement.SpaceAround,
                            verticalAlignment = Alignment.Bottom
                        ) {
                            BarColumn(label = "Ca Sáng", count = peakMorning, ratio = peakMorning.toFloat() / maxVal, color = Color(0xFF005BBF))
                            BarColumn(label = "Ca Chiều", count = peakAfternoon, ratio = peakAfternoon.toFloat() / maxVal, color = Color(0xFF388E3C))
                            BarColumn(label = "Ca Tối (Học bù)", count = peakEvening, ratio = peakEvening.toFloat() / maxVal, color = Color(0xFFE65100))
                        }
                    }
                }
            }

            item {
                Text(
                    text = "LỊCH SỬ SỬ DỤNG PHÒNG HỌC (\${filteredBookings.size} ca mượn)",
                    fontSize = 11.sp,
                    fontWeight = FontWeight.Bold,
                    color = Color(0xFF414754),
                    modifier = Modifier.padding(top = 8.dp)
                )
            }

            if (filteredBookings.isEmpty()) {
                item {
                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(140.dp)
                            .background(Color.White, RoundedCornerShape(12.dp))
                            .border(1.dp, Color(0xFFEBEEF4), RoundedCornerShape(12.dp)),
                        contentAlignment = Alignment.Center
                    ) {
                        Text(text = "Chưa ghi nhận ca đăng ký nào tại Tòa nhà này.", color = Color.Gray, fontSize = 12.sp)
                    }
                }
            } else {
                items(filteredBookings) { booking ->
                    BookingHistoryItem(booking = booking)
                }
            }
        }
    }
}

@Composable
fun StatsKpiCard(
    title: String,
    value: String,
    subText: String,
    icon: ImageVector,
    color: Color,
    modifier: Modifier = Modifier
) {
    Card(
        shape = RoundedCornerShape(12.dp),
        colors = CardDefaults.cardColors(containerColor = Color.White),
        modifier = modifier.border(1.dp, Color(0xFFEBEEF4), RoundedCornerShape(12.dp))
    ) {
        Column(
            modifier = Modifier.padding(10.dp),
            horizontalAlignment = Alignment.Start
        ) {
            Icon(
                imageVector = icon,
                contentDescription = null,
                tint = color,
                modifier = Modifier.size(18.dp)
            )
            Spacer(modifier = Modifier.height(10.dp))
            Text(text = value, fontSize = 17.sp, fontWeight = FontWeight.Bold, color = Color(0xFF181C20))
            Spacer(modifier = Modifier.height(2.dp))
            Text(text = title, fontSize = 9.sp, color = Color(0xFF5F6368), fontWeight = FontWeight.Bold)
            Spacer(modifier = Modifier.height(2.dp))
            Text(text = subText, fontSize = 8.sp, color = Color.Gray)
        }
    }
}

@Composable
fun LinearProgressIndicatorCustom(
    label: String,
    progress: Float,
    progressText: String,
    color: Color
) {
    Column(modifier = Modifier.fillMaxWidth()) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text(text = label, fontSize = 11.sp, color = Color(0xFF1F2937), fontWeight = FontWeight.Medium)
            Text(text = progressText, fontSize = 11.sp, color = color, fontWeight = FontWeight.Bold)
        }
        Spacer(modifier = Modifier.height(4.dp))
        LinearProgressIndicator(
            progress = progress,
            color = color,
            trackColor = Color(0xFFEBEEF4),
            modifier = Modifier
                .fillMaxWidth()
                .height(8.dp)
                .background(Color.Transparent, RoundedCornerShape(4.dp))
        )
    }
}

@Composable
fun BarColumn(
    label: String,
    count: Int,
    ratio: Float,
    color: Color
) {
    Column(
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Bottom,
        modifier = Modifier.fillMaxHeight()
    ) {
        Text(text = "\$count ca", fontSize = 10.sp, fontWeight = FontWeight.Bold, color = Color(0xFF1F2937))
        Spacer(modifier = Modifier.height(4.dp))
        Box(
            modifier = Modifier
                .width(42.dp)
                .fillMaxHeight(ratio.coerceAtLeast(0.08f) * 0.75f)
                .background(color, RoundedCornerShape(topStart = 8.dp, topEnd = 8.dp))
        )
        Spacer(modifier = Modifier.height(6.dp))
        Text(text = label, fontSize = 10.sp, color = Color.Gray, fontWeight = FontWeight.Medium)
    }
}

@Composable
fun BookingHistoryItem(booking: BookingEntity) {
    Card(
        shape = RoundedCornerShape(12.dp),
        colors = CardDefaults.cardColors(containerColor = Color.White),
        modifier = Modifier
            .fillMaxWidth()
            .border(1.dp, Color(0xFFEBEEF4), RoundedCornerShape(12.dp))
    ) {
        Column(modifier = Modifier.padding(14.dp)) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Box(
                        modifier = Modifier
                            .background(Color(0xFFE8F0FE), RoundedCornerShape(8.dp))
                            .padding(horizontal = 8.dp, vertical = 4.dp)
                    ) {
                        Text(
                            text = booking.roomCode,
                            fontSize = 12.sp,
                            fontWeight = FontWeight.Bold,
                            color = Color(0xFF1A73E8)
                        )
                    }
                    Spacer(modifier = Modifier.width(8.dp))
                    Text(
                        text = booking.timeSlot,
                        fontSize = 12.sp,
                        fontWeight = FontWeight.SemiBold,
                        color = Color(0xFF3C4043)
                    )
                }
                
                Surface(
                    color = Color(0xFFE6F4EA),
                    shape = RoundedCornerShape(4.dp)
                ) {
                    Text(
                        text = "Tiêu chuẩn",
                        fontSize = 10.sp,
                        color = Color(0xFF137333),
                        fontWeight = FontWeight.Bold,
                        modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp)
                    )
                }
            }
            
            Spacer(modifier = Modifier.height(8.dp))
            Text(
                text = "Mục đích: \${booking.purpose}",
                fontSize = 12.sp,
                color = Color(0xFF5F6368)
            )
            
            Spacer(modifier = Modifier.height(4.dp))
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = "Người mượn: \${booking.studentName} (\${booking.studentId})",
                    fontSize = 10.sp,
                    color = Color.Gray
                )
                Text(
                    text = "\${booking.headcount} SV",
                    fontSize = 10.sp,
                    fontWeight = FontWeight.Bold,
                    color = Color(0xFF5F6368)
                )
            }
            
            Spacer(modifier = Modifier.height(4.dp))
            Text(
                text = "Ngày mượn: \${booking.date}",
                fontSize = 10.sp,
                color = Color.Gray
            )
        }
    }
}
`
  },
  {
    path: 'com/example/btl_cuoiky/ui/RoomManagementScreen.kt',
    name: 'RoomManagementScreen.kt',
    language: 'kotlin',
    content: `package com.example.btl_cuoiky.ui

import android.widget.Toast
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.FontWeight
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.input.TextFieldValue
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.btl_cuoiky.model.RoomEntity
import com.example.btl_cuoiky.viewmodel.ClassroomViewModel
import java.util.UUID

/**
 * Giao diện Quản lý phòng học (Classroom Admin Management Screen)
 * Hỗ trợ quản trị viên thêm, sửa tình trạng phòng học, đặt thiết bị và xóa phòng học trực quan.
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun RoomManagementScreen(viewModel: ClassroomViewModel) {
    val context = LocalContext.current
    val roomsState by viewModel.allRooms.collectAsState()
    
    var showAddForm by remember { mutableStateOf(false) }
    var selectedRoomForEdit by remember { mutableStateOf<RoomEntity?>(null) }
    var roomToDelete by remember { mutableStateOf<RoomEntity?>(null) }
    
    // Form fields
    var roomCode by remember { mutableStateOf("") }
    var building by remember { mutableStateOf("Tòa A") }
    var floorStr by remember { mutableStateOf("1") }
    var capacityStr by remember { mutableStateOf("45") }
    var status by remember { mutableStateOf("Trống") }
    var amenities by remember { mutableStateOf("Smart TV, Wi-Fi 6") }
    
    var errorMessage by remember { mutableStateOf("") }

    // Reset Form Fields Helper
    val resetForm = {
        roomCode = ""
        building = "Tòa A"
        floorStr = "1"
        capacityStr = "45"
        status = "Trống"
        amenities = "Smart TV, Wi-Fi 6"
        errorMessage = ""
        showAddForm = false
        selectedRoomForEdit = null
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFFF7F9FF))
            .padding(16.dp)
    ) {
        // Tie-in Admin Mode Bar
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Column {
                Text(
                    text = "BẢNG ĐIỀU HÈNH QUẢN TRỊ",
                    fontSize = 11.sp,
                    fontWeight = FontWeight.Bold,
                    color = Color(0xFF414754)
                )
                Text(
                    text = "Quản lý phòng học",
                    fontSize = 20.sp,
                    fontWeight = FontWeight.Bold,
                    color = Color(0xFF181C20)
                )
            }

            if (!showAddForm && selectedRoomForEdit == null) {
                Button(
                    onClick = { showAddForm = true },
                    colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF005BBF)),
                    shape = RoundedCornerShape(10.dp),
                    contentPadding = PaddingValues(horizontal = 14.dp, vertical = 8.dp)
                ) {
                    Icon(
                        imageVector = Icons.Default.PlusOne,
                        contentDescription = "Thêm phòng",
                        modifier = Modifier.size(16.dp),
                        tint = Color.White
                    )
                    Spacer(modifier = Modifier.width(6.dp))
                    Text("Thêm phòng", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = Color.White)
                }
            } else {
                TextButton(
                    onClick = { resetForm() },
                    colors = ButtonDefaults.textButtonColors(contentColor = Color(0xFFBA1A1A))
                ) {
                    Icon(imageVector = Icons.Default.Close, contentDescription = "Đóng", modifier = Modifier.size(16.dp))
                    Spacer(modifier = Modifier.width(4.dp))
                    Text("Hủy thao tác", fontSize = 12.sp, fontWeight = FontWeight.Bold)
                }
            }
        }

        Spacer(modifier = Modifier.height(16.dp))

        // Form Section (Trạng thái Add hoặc Edit)
        AnimatedVisibility(visible = showAddForm || selectedRoomForEdit != null) {
            Card(
                shape = RoundedCornerShape(14.dp),
                colors = CardDefaults.cardColors(containerColor = Color.White),
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(bottom = 16.dp)
                    .border(1.dp, Color(0xFFEBEEF4), RoundedCornerShape(14.dp))
            ) {
                Column(modifier = Modifier.padding(14.dp)) {
                    Text(
                        text = if (selectedRoomForEdit != null) "CẬP NHẬT THÔNG TIN PHÒNG" else "THÊM PHÒNG HỌC MỚI",
                        fontSize = 11.sp,
                        fontWeight = FontWeight.Bold,
                        color = Color(0xFF005BBF)
                    )
                    
                    Spacer(modifier = Modifier.height(12.dp))

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        OutlinedTextField(
                            value = roomCode,
                            onValueChange = { roomCode = it },
                            label = { Text("Mã phòng (Ví dụ: A1-102)") },
                            singleLine = true,
                            enabled = selectedRoomForEdit == null, // Không cho đổi mã phòng khi edit để tránh lỗi logic mượn
                            modifier = Modifier.weight(1f),
                            textStyle = TextStyle(fontSize = 13.sp)
                        )

                        OutlinedTextField(
                            value = capacityStr,
                            onValueChange = { capacityStr = it },
                            label = { Text("Sức chứa") },
                            singleLine = true,
                            modifier = Modifier.weight(0.8f),
                            textStyle = TextStyle(fontSize = 13.sp)
                        )
                    }

                    Spacer(modifier = Modifier.height(10.dp))

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        // Tòa nhà Dropdown logic giả lập
                        OutlinedTextField(
                            value = building,
                            onValueChange = { building = it },
                            label = { Text("Tòa nhà (Ví dụ: Tòa A)") },
                            singleLine = true,
                            modifier = Modifier.weight(1f),
                            textStyle = TextStyle(fontSize = 13.sp)
                        )

                        OutlinedTextField(
                            value = floorStr,
                            onValueChange = { floorStr = it },
                            label = { Text("Tầng") },
                            singleLine = true,
                            modifier = Modifier.weight(0.8f),
                            textStyle = TextStyle(fontSize = 13.sp)
                        )
                    }

                    Spacer(modifier = Modifier.height(10.dp))

                    // Trạng thái mượn phòng (Dropdown simulator)
                    var showStatusMenu by remember { mutableStateOf(false) }
                    Box(modifier = Modifier.fillMaxWidth()) {
                        OutlinedTextField(
                            value = status,
                            onValueChange = {},
                            readOnly = true,
                            label = { Text("Trạng thái hiện tại") },
                            trailingIcon = {
                                IconButton(onClick = { showStatusMenu = true }) {
                                    Icon(imageVector = Icons.Default.ArrowDropDown, contentDescription = null)
                                }
                            },
                            modifier = Modifier.fillMaxWidth(),
                            textStyle = TextStyle(fontSize = 13.sp)
                        )
                        DropdownMenu(
                            expanded = showStatusMenu,
                            onDismissRequest = { showStatusMenu = false }
                        ) {
                            listOf("Trống", "Đang sử dụng", "Bảo trì").forEach { s ->
                                DropdownMenuItem(
                                    text = { Text(s) },
                                    onClick = {
                                        status = s
                                        showStatusMenu = false
                                    }
                                )
                            }
                        }
                    }

                    Spacer(modifier = Modifier.height(10.dp))

                    OutlinedTextField(
                        value = amenities,
                        onValueChange = { amenities = it },
                        label = { Text("Danh mục thiết bị (Cách nhau bằng dấu phẩy)") },
                        singleLine = true,
                        placeholder = { Text("Smart TV, Wi-Fi 6, Mic, Projector") },
                        modifier = Modifier.fillMaxWidth(),
                        textStyle = TextStyle(fontSize = 12.sp)
                    )

                    if (errorMessage.isNotEmpty()) {
                        Spacer(modifier = Modifier.height(8.dp))
                        Text(text = errorMessage, color = Color(0xFFBA1A1A), fontSize = 11.sp, fontWeight = FontWeight.Bold)
                    }

                    Spacer(modifier = Modifier.height(14.dp))

                    Button(
                        onClick = {
                            if (roomCode.trim().isEmpty()) {
                                errorMessage = "Vui lòng không bỏ trống mã phòng!"
                                return@Button
                            }
                            val floor = floorStr.toIntOrNull()
                            if (floor == null || floor <= 0) {
                                errorMessage = "Tầng học phải là chữ số nguyên dương!"
                                return@Button
                            }
                            val capacity = capacityStr.toIntOrNull()
                            if (capacity == null || capacity <= 0) {
                                errorMessage = "Sức chứa tối đa phải lớn hơn 0!"
                                return@Button
                            }

                            if (selectedRoomForEdit != null) {
                                val updated = selectedRoomForEdit!!.copy(
                                    building = building.trim(),
                                    floor = floor,
                                    capacity = capacity,
                                    status = status,
                                    amenities = amenities.trim()
                                )
                                viewModel.updateRoom(updated) {
                                    Toast.makeText(context, "Đã cập nhật thông tin phòng học \${updated.code}!", Toast.LENGTH_SHORT).show()
                                    resetForm()
                                }
                            } else {
                                // Kiểm tra trùng mã phòng
                                val isDup = roomsState.any { it.code.trim().equals(roomCode.trim(), ignoreCase = true) }
                                if (isDup) {
                                    errorMessage = "Mã phòng học này đã tồn tại trong hệ thống!"
                                    return@Button
                                }

                                val newRoom = RoomEntity(
                                    id = "room-\${UUID.randomUUID()}",
                                    code = roomCode.trim().uppercase(),
                                    building = building.trim(),
                                    floor = floor,
                                    capacity = capacity,
                                    status = status,
                                    amenities = amenities.trim()
                                )
                                viewModel.addRoom(newRoom) {
                                    Toast.makeText(context, "Đã thêm thành công phòng học \${newRoom.code}!", Toast.LENGTH_SHORT).show()
                                    resetForm()
                                }
                            }
                        },
                        colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF005BBF)),
                        shape = RoundedCornerShape(10.dp),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Text(
                            text = if (selectedRoomForEdit != null) "Cập nhật thay đổi" else "Xác nhận thêm mới",
                            fontSize = 13.sp,
                            fontWeight = FontWeight.Bold,
                            color = Color.White
                        )
                    }
                }
            }
        }

        // Danh sách phòng học hiển thị quản lý
        Text(
            text = "DANH SÁCH GIẢNG ĐƯỜNG (\${roomsState.size} phòng học)",
            fontSize = 11.sp,
            fontWeight = FontWeight.Bold,
            color = Color(0xFF414754)
        )

        Spacer(modifier = Modifier.height(8.dp))

        if (roomsState.isEmpty()) {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .weight(1f),
                contentAlignment = Alignment.Center
            ) {
                Text("Không có phòng học nào trong cơ sở dữ liệu. Nhấn \"Thêm phòng\"!", color = Color.Gray, fontSize = 13.sp)
            }
        } else {
            LazyColumn(
                modifier = Modifier
                    .fillMaxWidth()
                    .weight(1f),
                verticalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                items(roomsState) { room ->
                    AdminRoomCard(
                        room = room,
                        onEdit = {
                            selectedRoomForEdit = room
                            roomCode = room.code
                            building = room.building
                            floorStr = room.floor.toString()
                            capacityStr = room.capacity.toString()
                            status = room.status
                            amenities = room.amenities
                            showAddForm = false
                        },
                        onDelete = {
                            roomToDelete = room
                        },
                        onToggleStatus = { nextStatus ->
                            viewModel.updateRoom(room.copy(status = nextStatus)) {}
                        }
                    )
                }
            }
        }

        roomToDelete?.let { room ->
            AlertDialog(
                onDismissRequest = { roomToDelete = null },
                title = { Text(text = "Xác nhận xóa phòng học", fontWeight = FontWeight.Bold) },
                text = { Text(text = "Bạn có chắc chắn muốn xóa phòng học \${room.code} khỏi hệ thống không?") },
                confirmButton = {
                    TextButton(
                        onClick = {
                            viewModel.deleteRoom(room) {
                                Toast.makeText(context, "Đã xóa phòng học \${room.code} khỏi hệ thống!", Toast.LENGTH_SHORT).show()
                            }
                            roomToDelete = null
                        }
                    ) {
                        Text("Xóa", color = Color(0xFFBA1A1A), fontWeight = FontWeight.Bold)
                    }
                },
                dismissButton = {
                    TextButton(onClick = { roomToDelete = null }) {
                        Text("Hủy", color = Color.Gray)
                    }
                }
            )
        }
    }
}

@Composable
fun AdminRoomCard(
    room: RoomEntity,
    onEdit: () -> Unit,
    onDelete: () -> Unit,
    onToggleStatus: (String) -> Unit
) {
    val statusColor = when (room.status) {
        "Trống" -> Color(0xFF006E2C) // Emerald Green
        "Đang sử dụng" -> Color(0xFFC77C02) // Amber
        else -> Color(0xFFBA1A1A) // Red for Bảo trì
    }

    val statusBg = when (room.status) {
        "Trống" -> Color(0xFFE8F5E9)
        "Đang sử dụng" -> Color(0xFFFFF8E1)
        else -> Color(0xFFFFEBEE)
    }

    Card(
        shape = RoundedCornerShape(12.dp),
        colors = CardDefaults.cardColors(containerColor = Color.White),
        modifier = Modifier
            .fillMaxWidth()
            .border(1.dp, Color(0xFFEBEEF4), RoundedCornerShape(12.dp))
    ) {
        Column(modifier = Modifier.padding(12.dp)) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text(
                        text = room.code,
                        fontSize = 15.sp,
                        fontWeight = FontWeight.Bold,
                        color = Color(0xFF212529)
                    )
                    Spacer(modifier = Modifier.width(8.dp))
                    Box(
                        modifier = Modifier
                            .background(statusBg, RoundedCornerShape(6.dp))
                            .padding(horizontal = 8.dp, vertical = 2.dp)
                    ) {
                        Text(
                            text = room.status,
                            fontSize = 10.sp,
                            fontWeight = FontWeight.Bold,
                            color = statusColor
                        )
                    }
                }

                // Row action buttons
                Row(
                    horizontalArrangement = Arrangement.spacedBy(4.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    // Quick Status Toggle cycle helper: Trống -> Đang sử dụng -> Bảo trì
                    var currentToggleExpanded by remember { mutableStateOf(false) }
                    Box {
                        IconButton(
                            onClick = { currentToggleExpanded = true },
                            modifier = Modifier.size(28.dp)
                        ) {
                            Icon(
                                imageVector = Icons.Default.SyncAlt,
                                contentDescription = "Đổi tình trạng",
                                tint = Color(0xFF005BBF),
                                modifier = Modifier.size(16.dp)
                            )
                        }
                        DropdownMenu(
                            expanded = currentToggleExpanded,
                            onDismissRequest = { currentToggleExpanded = false }
                        ) {
                            listOf("Trống", "Đang sử dụng", "Bảo trì").forEach { s ->
                                DropdownMenuItem(
                                    text = { Text("Chuyển sang: \$s") },
                                    onClick = {
                                        onToggleStatus(s)
                                        currentToggleExpanded = false
                                    }
                                )
                            }
                        }
                    }

                    IconButton(
                        onClick = onEdit,
                        modifier = Modifier.size(28.dp)
                    ) {
                        Icon(
                            imageVector = Icons.Default.Edit,
                            contentDescription = "Chỉnh sửa",
                            tint = Color(0xFF005BBF),
                            modifier = Modifier.size(16.dp)
                        )
                    }

                    IconButton(
                        onClick = onDelete,
                        modifier = Modifier.size(28.dp)
                    ) {
                        Icon(
                            imageVector = Icons.Default.Delete,
                            contentDescription = "Xóa",
                            tint = Color(0xFFBA1A1A),
                            modifier = Modifier.size(16.dp)
                        )
                    }
                }
            }

            Spacer(modifier = Modifier.height(6.dp))

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(16.dp)
            ) {
                Text(text = "Cơ sở: \${room.building}", fontSize = 11.sp, color = Color.Gray, fontWeight = FontWeight.SemiBold)
                Text(text = "Tầng hầm/nổi: Tầng \${room.floor}", fontSize = 11.sp, color = Color.Gray, fontWeight = FontWeight.SemiBold)
                Text(text = "Sức chứa: \${room.capacity} thiết kế", fontSize = 11.sp, color = Color.Gray, fontWeight = FontWeight.SemiBold)
            }

            Spacer(modifier = Modifier.height(4.dp))
            HorizontalDivider(color = Color(0xFFEBEEF4), thickness = 1.dp)
            Spacer(modifier = Modifier.height(4.dp))

            Text(
                text = "Thiết bị tích hợp: \${room.amenities}",
                fontSize = 11.sp,
                color = Color(0xFF414754)
            )
        }
    }
}
`
  },
  {
    path: 'com/example/btl_cuoiky/ui/IssueReportScreen.kt',
    name: 'IssueReportScreen.kt',
    language: 'kotlin',
    content: `package com.example.btl_cuoiky.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Warning
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.btl_cuoiky.viewmodel.ClassroomViewModel

@Composable
fun IssueReportScreen(
    viewModel: ClassroomViewModel,
    onReportSuccess: () -> Unit
) {
    val roomsState by viewModel.allRooms.collectAsState()

    val buildings = listOf("Tòa A", "Tòa B", "Tòa C", "Tòa D")
    var selectedBuilding by remember { mutableStateOf("Tòa A") }
    val roomsInBuilding = roomsState.filter { it.building == selectedBuilding }
    var selectedRoomCode by remember { mutableStateOf(roomsInBuilding.firstOrNull()?.code ?: "") }
    
    var detailDescription by remember { mutableStateOf("") }
    var showAlertSuccess by remember { mutableStateOf(false) }

    Column(
        modifier = Modifier.fillMaxSize().background(Color(0xFFF7F9FF)).padding(16.dp)
    ) {
        Text("BÁO CÁO SỰ CỐ TRANG THIẾT BỊ", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = Color(0xFF414754))
        Spacer(modifier = Modifier.height(12.dp))

        Card(shape = RoundedCornerShape(16.dp), colors = CardDefaults.cardColors(containerColor = Color.White)) {
            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
                OutlinedTextField(
                    value = detailDescription,
                    onValueChange = { detailDescription = it },
                    placeholder = { Text("Mô tả kỹ lỗi gặp phải...", fontSize = 13.sp) },
                    modifier = Modifier.fillMaxWidth()
                )

                Button(
                    onClick = { showAlertSuccess = true },
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Text("Gửi Báo Cáo Bảo Trì Phục Hồi", color = Color.White)
                }
            }
        }
    }
}`
  },
  {
    path: 'com/example/btl_cuoiky/ui/ScheduleScreen.kt',
    name: 'ScheduleScreen.kt',
    language: 'kotlin',
    content: `package com.example.btl_cuoiky.ui

import androidx.compose.animation.*
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.btl_cuoiky.viewmodel.ClassroomViewModel

data class ScheduleItem(
    val id: String,
    val timeSlot: String,
    val timeRange: String,
    val subject: String,
    val roomCode: String,
    val instructor: String,
    val type: String,
    val isTeaching: Boolean = false,
    val date: String = ""
)

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ScheduleScreen(
    viewModel: ClassroomViewModel,
    onBack: () -> Unit
) {
    var selectedDayIndex by remember { mutableStateOf(0) }
    val daysOfWeek = listOf("T2", "T3", "T4", "T5", "T6", "T7")
    val daysFullName = listOf("Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy")
    val datesInOctober = listOf("14", "15", "16", "17", "18", "19")

    var filterType by remember { mutableStateOf("Tất cả") }

    val scheduleData = remember {
        mapOf(
            0 to listOf(
                ScheduleItem("1", "Tiết 1 - 3", "07:30 - 10:00", "Phát triển ứng dụng di động Kotlin", "A1-301", "TS. Nguyễn Công Danh", "Học chính khóa", false, "14/10/2026"),
                ScheduleItem("2", "Tiết 4 - 6", "10:15 - 12:45", "Tự học & Nghiên cứu Đồ án chuyên ngành", "A1-301", "Nhóm tự quản", "Tự học", false, "14/10/2026"),
                ScheduleItem("3", "Nghỉ trưa", "12:45 - 13:30", "Ăn trưa và nghỉ ngơi cuối buổi sáng", "Căng tin Tòa B", "Cá nhân", "Nghỉ trưa", false, "14/10/2026"),
                ScheduleItem("4", "Tiết 7 - 9", "13:30 - 16:00", "An toàn & Bảo mật hệ thống thông tin", "C3-Lab 01", "ThS. Bùi Thị Mai", "Học chính khóa", false, "14/10/2026"),
                ScheduleItem("5", "Tiết 10 - 12", "16:15 - 18:45", "Hướng dẫn thực hành SQL (Trợ giảng)", "B2-204", "SV. Nguyễn Văn A (Trợ giảng)", "Giảng dạy", true, "14/10/2026")
            ),
            1 to listOf(
                ScheduleItem("6", "Tiết 4 - 6", "10:15 - 12:45", "Trí tuệ nhân tạo và Ứng dụng", "A1-302", "PGS. TS. Trần Việt Anh", "Học chính khóa", false, "15/10/2026"),
                ScheduleItem("7", "Tiết 7 - 9", "13:30 - 16:00", "Họp câu lạc bộ Google Developer Groups", "Hội trường D1-201", "Ban chủ nhiệm", "Tự học", false, "15/10/2026")
            ),
            2 to listOf(
                ScheduleItem("8", "Tiết 1 - 3", "07:30 - 10:00", "Phân tích và Thiết kế hệ thống thông tin", "A1-303", "GV. Lê Văn Nam", "Học chính khóa", false, "16/10/2026"),
                ScheduleItem("9", "Tiết 7 - 9", "13:30 - 16:00", "Thực hành Lập trình mạng di động", "C3-Lab 02", "ThS. Hoàng Minh Đức", "Học chính khóa", false, "16/10/2026")
            ),
            3 to listOf(
                ScheduleItem("10", "Tiết 4 - 6", "10:15 - 12:45", "Đại số tuyến tính tích hợp ứng dụng", "B2-204", "Cô Phạm Thị Hạnh", "Học chính khóa", false, "17/10/2026"),
                ScheduleItem("11", "Tiết 10 - 12", "16:15 - 18:45", "Seminar Nghiên cứu Khoa học trẻ", "D1-202", "PGS. TS. Lê Trung Thành", "Tự học", false, "17/10/2026")
            ),
            4 to listOf(
                ScheduleItem("12", "Tiết 1 - 3", "07:30 - 10:00", "Quản trị dự án công nghệ phần mềm", "A1-301", "ThS. Nguyễn Thị Lan", "Học chính khóa", false, "18/10/2026"),
                ScheduleItem("13", "Tiết 10 - 12", "16:15 - 18:45", "Hướng dẫn thuật toán Lập trình thi đấu (Trợ giảng)", "C1-102", "SV. Nguyễn Văn A (Trợ giảng)", "Giảng dạy", true, "18/10/2026")
            ),
            5 to listOf(
                ScheduleItem("14", "Tiết 7 - 9", "13:30 - 16:00", "Hoạt động Đoàn hội & Kỹ năng mềm sinh viên", "Hội trường D1-201", "Văn phòng Đoàn", "Tự học", false, "19/10/2026")
            )
        )
    }

    val currentDaySchedule = scheduleData[selectedDayIndex] ?: emptyList()
    val filteredSchedule = currentDaySchedule.filter { item ->
        when (filterType) {
            "Học tập" -> !item.isTeaching && item.type != "Nghỉ trưa"
            "Giảng dạy" -> item.isTeaching
            else -> true
        }
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFFF7F9FF))
    ) {
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .background(Color(0xFF005BBF))
                .padding(horizontal = 16.dp, vertical = 18.dp)
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically
            ) {
                IconButton(
                    onClick = onBack,
                    modifier = Modifier.size(36.dp)
                ) {
                    Icon(
                        imageVector = Icons.Default.ArrowBack,
                        contentDescription = "Quay lại",
                        tint = Color.White
                    )
                }
                
                Spacer(modifier = Modifier.width(8.dp))
                
                Column {
                    Text(
                        text = "LỊCH TRÌNH CÁ NHÂN",
                        fontSize = 11.sp,
                        fontWeight = FontWeight.Bold,
                        color = Color(0xFFC0E5FF)
                    )
                    Text(
                        text = "Lịch học & Giảng dạy",
                        fontSize = 18.sp,
                        fontWeight = FontWeight.Black,
                        color = Color.White
                    )
                }
            }
        }

        Card(
            shape = RoundedCornerShape(bottomStart = 16.dp, bottomEnd = 16.dp),
            colors = CardDefaults.cardColors(containerColor = Color.White),
            elevation = CardDefaults.cardElevation(defaultElevation = 2.dp),
            modifier = Modifier.fillMaxWidth()
        ) {
            Column(modifier = Modifier.padding(14.dp)) {
                Text(
                    text = "Học kỳ II (Tuần 42)",
                    fontSize = 11.sp,
                    fontWeight = FontWeight.Bold,
                    color = Color.Gray,
                    modifier = Modifier.padding(bottom = 8.dp)
                )
                
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    daysOfWeek.forEachIndexed { index, day ->
                        val isSelected = selectedDayIndex == index
                        val dayNum = datesInOctober[index]
                        
                        Column(
                            horizontalAlignment = Alignment.CenterHorizontally,
                            modifier = Modifier
                                .weight(1f)
                                .clickable { selectedDayIndex = index }
                                .padding(vertical = 4.dp)
                        ) {
                            Text(
                                text = day,
                                fontSize = 10.sp,
                                fontWeight = FontWeight.Bold,
                                color = if (isSelected) Color(0xFF005BBF) else Color.Gray
                            )
                            Spacer(modifier = Modifier.height(4.dp))
                            Box(
                                modifier = Modifier
                                    .size(32.dp)
                                    .background(
                                        color = if (isSelected) Color(0xFF005BBF) else Color.Transparent,
                                        shape = CircleShape
                                    ),
                                contentAlignment = Alignment.Center
                            ) {
                                Text(
                                    text = dayNum,
                                    fontSize = 13.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = if (isSelected) Color.White else Color(0xFF2C3E50)
                                )
                            }
                        }
                    }
                }
            }
        }

        Card(
            shape = RoundedCornerShape(12.dp),
            colors = CardDefaults.cardColors(containerColor = Color(0xFFE2F1FF)),
            modifier = Modifier
                .fillMaxWidth()
                .padding(16.dp)
        ) {
            Row(
                modifier = Modifier.padding(14.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Column {
                    Text(
                        text = "TỔNG QUAN \${daysFullName[selectedDayIndex].uppercase()}",
                        fontSize = 10.sp,
                        fontWeight = FontWeight.Bold,
                        color = Color(0xFF005BBF)
                    )
                    Spacer(modifier = Modifier.height(4.dp))
                    Text(
                        text = "\${currentDaySchedule.size} Ca hoạt động trong ngày",
                        fontSize = 15.sp,
                        fontWeight = FontWeight.Bold,
                        color = Color(0xFF00366F)
                    )
                }
                
                val totalHours = when (selectedDayIndex) {
                    0 -> "6.5 Giờ"
                    else -> "4.0 Giờ"
                }
                Surface(
                    shape = RoundedCornerShape(8.dp),
                    color = Color.White,
                    modifier = Modifier.padding(2.dp)
                ) {
                    Text(
                        text = totalHours,
                        fontSize = 11.sp,
                        fontWeight = FontWeight.Bold,
                        color = Color(0xFF005BBF),
                        modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp)
                    )
                }
            }
        }

        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 16.dp),
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            listOf("Tất cả", "Học tập", "Giảng dạy").forEach { type ->
                val isSelected = filterType == type
                val tagBg = if (isSelected) Color(0xFF005BBF) else Color.White
                val tagText = if (isSelected) Color.White else Color(0xFF414754)
                val borderCol = if (isSelected) Color(0xFF005BBF) else Color(0xFFEBEEF4)

                Box(
                    modifier = Modifier
                        .background(tagBg, RoundedCornerShape(8.dp))
                        .border(1.dp, borderCol, RoundedCornerShape(8.dp))
                        .clickable { filterType = type }
                        .padding(horizontal = 14.dp, vertical = 6.dp)
                ) {
                    Text(
                        text = type,
                        fontSize = 12.sp,
                        fontWeight = FontWeight.Bold,
                        color = tagText
                    )
                }
            }
        }

        Spacer(modifier = Modifier.height(14.dp))

        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 16.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text(
                text = "LỘ TRÌNH CHI TIẾT (\${daysFullName[selectedDayIndex]} - Ngày \${datesInOctober[selectedDayIndex]}/10)",
                fontSize = 11.sp,
                fontWeight = FontWeight.Bold,
                color = Color(0xFF414754)
            )
            
            Box(
                modifier = Modifier
                    .background(Color(0xFFE8F5E9), RoundedCornerShape(4.dp))
                    .padding(horizontal = 6.dp, vertical = 2.dp)
            ) {
                Text(
                    text = "Phát hiện trực tuyến",
                    fontSize = 9.sp,
                    fontWeight = FontWeight.Bold,
                    color = Color(0xFF006E2C)
                )
            }
        }

        Spacer(modifier = Modifier.height(10.dp))

        if (filteredSchedule.isEmpty()) {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .weight(1f),
                contentAlignment = Alignment.Center
            ) {
                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                    Icon(
                        imageVector = Icons.Default.Info,
                        contentDescription = null,
                        modifier = Modifier.size(40.dp),
                        tint = Color.LightGray
                    )
                    Spacer(modifier = Modifier.height(8.dp))
                    Text(
                        "Không có hoạt động nào phù hợp bộ lọc!",
                        color = Color.Gray,
                        fontSize = 13.sp
                    )
                }
            }
        } else {
            LazyColumn(
                modifier = Modifier
                    .fillMaxWidth()
                    .weight(1f)
                    .padding(horizontal = 16.dp),
                verticalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                items(filteredSchedule) { item ->
                    ScheduleTimeCard(item)
                }
                
                item {
                    Spacer(modifier = Modifier.height(20.dp))
                }
            }
        }
    }
}

@Composable
fun ScheduleTimeCard(item: ScheduleItem) {
    val typeColor = when (item.type) {
        "Học chính khóa" -> Color(0xFF005BBF)
        "Tự học" -> Color(0xFF006E2C)
        "Nghỉ trưa" -> Color(0xFF6C757D)
        "Giảng dạy" -> Color(0xFFC77C02)
        else -> Color.DarkGray
    }

    val typeBg = when (item.type) {
        "Học chính khóa" -> Color(0xFFE2F1FF)
        "Tự học" -> Color(0xFFE8F5E9)
        "Nghỉ trưa" -> Color(0xFFF1F3F5)
        "Giảng dạy" -> Color(0xFFFFF8E1)
        else -> Color(0xFFF8F9FA)
    }

    Card(
        shape = RoundedCornerShape(12.dp),
        colors = CardDefaults.cardColors(containerColor = Color.White),
        modifier = Modifier
            .fillMaxWidth()
            .border(1.dp, Color(0xFFEBEEF4), RoundedCornerShape(12.dp))
    ) {
        Column(modifier = Modifier.padding(14.dp)) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Box(
                        modifier = Modifier
                            .background(typeBg, RoundedCornerShape(6.dp))
                            .padding(horizontal = 8.dp, vertical = 3.dp)
                    ) {
                        Text(
                            text = item.timeSlot,
                            fontSize = 10.sp,
                            fontWeight = FontWeight.Bold,
                            color = typeColor
                        )
                    }
                    Spacer(modifier = Modifier.width(6.dp))
                    Text(
                        text = item.timeRange,
                        fontSize = 11.sp,
                        color = Color.Gray,
                        fontWeight = FontWeight.Medium
                    )
                }
                
                Box(
                    modifier = Modifier
                        .background(typeBg, CircleShape)
                        .padding(horizontal = 8.dp, vertical = 2.dp)
                ) {
                    Text(
                        text = item.type,
                        fontSize = 9.sp,
                        fontWeight = FontWeight.Bold,
                        color = typeColor
                    )
                }
            }

            Spacer(modifier = Modifier.height(10.dp))

            Text(
                text = item.subject,
                fontSize = 14.sp,
                fontWeight = FontWeight.Bold,
                color = Color(0xFF181C20)
            )

            Spacer(modifier = Modifier.height(8.dp))

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Icon(
                        imageVector = Icons.Default.Home,
                        contentDescription = "Phòng học",
                        tint = Color(0xFF005BBF),
                        modifier = Modifier.size(14.dp)
                    )
                    Spacer(modifier = Modifier.width(4.dp))
                    Text(
                        text = "Phòng \${item.roomCode}",
                        fontSize = 11.sp,
                        color = Color(0xFF414754),
                        fontWeight = FontWeight.SemiBold
                    )
                }

                Row(verticalAlignment = Alignment.CenterVertically) {
                    Icon(
                        imageVector = Icons.Default.Person,
                        contentDescription = "Giáo viên",
                        tint = Color(0xFF006E2C),
                        modifier = Modifier.size(14.dp)
                    )
                    Spacer(modifier = Modifier.width(4.dp))
                    Text(
                        text = item.instructor,
                        fontSize = 11.sp,
                        color = Color(0xFF414754),
                        fontWeight = FontWeight.SemiBold
                    )
                }
            }

            if (item.date.isNotEmpty()) {
                Spacer(modifier = Modifier.height(10.dp))
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .background(Color(0xFFF1F5F9), RoundedCornerShape(6.dp))
                        .padding(horizontal = 10.dp, vertical = 6.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Icon(
                            imageVector = Icons.Default.DateRange,
                            contentDescription = "Ngày",
                            tint = Color(0xFF475569),
                            modifier = Modifier.size(13.dp)
                        )
                        Spacer(modifier = Modifier.width(6.dp))
                        val dateLabel = when (item.type) {
                            "Giảng dạy" -> "Ngày giảng dạy"
                            "Tự học" -> "Ngày tự học"
                            "Nghỉ trưa" -> "Thời gian"
                            else -> "Ngày học tập"
                        }
                        Text(
                            text = "\$dateLabel: \${item.date}",
                            fontSize = 11.sp,
                            color = Color(0xFF334155),
                            fontWeight = FontWeight.Bold
                        )
                    }
                }
            }
        }
    }
}`
  }
];
