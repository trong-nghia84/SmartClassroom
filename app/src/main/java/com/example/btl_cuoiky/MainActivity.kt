package com.example.btl_cuoiky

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

/**
 * MainActivity (Frontend Connection) - Điểm nhập xuất phát của ứng dụng mượn phòng học thông minh.
 * Thiết lập hệ thống Container UI Layout, Scaffold, Jetpack Compose Bottom Bar Navigation để chuyển tab mượt mà.
 */
class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        
        // Khởi tạo Database SQLite bằng Room (Backend cục bộ Android)
        val databaseScope = CoroutineScope(SupervisorJob())
        val database = SmartClassroomDatabase.getDatabase(this, databaseScope)
        val roomDao = database.roomDao()

        // Khởi tạo ViewModel trung gian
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
    
    // Lưu phòng học được bấm chọn nhanh từ màn hình Tra cứu để đi thẳng vào Đặt phòng
    var preSelectedRoomToBook by remember { mutableStateOf<RoomEntity?>(null) }

    // Các nhãn và Icon liên quan của Bottom Bar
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
                NavigationBar(
                    containerColor = Color.White
                ) {
                    tabs.forEachIndexed { index, label ->
                        NavigationBarItem(
                            selected = selectedTab == index,
                            onClick = { 
                                selectedTab = index
                                if (index != 2) {
                                    // Reset phòng mượn khi đi ra khỏi tab Đặt phòng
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
                                Text(
                                    text = label,
                                    fontSize = 9.sp, // slightly smaller layout to prevent clipping on small screens
                                    color = if (selectedTab == index) Color(0xFF005BBF) else Color.Gray
                                )
                            },
                            colors = NavigationBarItemDefaults.colors(
                                indicatorColor = Color(0xFFE2F1FF)
                            )
                        )
                    }
                }
            },
            content = { innerPadding ->
                Surface(
                    modifier = Modifier
                        .fillMaxSize()
                        .padding(innerPadding)
                ) {
                    // Điều hướng rẻ nhánh giữa các View màn hình tùy theo trạng thái tab được chọn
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
                                selectedTab = 2 // chuyển tiếp thẳng sang màn hình đăng ký phòng tự chọn
                            }
                        )
                        2 -> BookingScreen(
                            viewModel = viewModel,
                            preSelectedRoom = preSelectedRoomToBook,
                            onBookingSuccess = {
                                selectedTab = 3 // Chuyển sang lịch sử mượn phòng học để kiểm tra
                                preSelectedRoomToBook = null
                            }
                        )
                        3 -> ReportsScreen(
                            viewModel = viewModel
                        )
                        4 -> RoomManagementScreen(
                            viewModel = viewModel
                        )
                        5 -> IssueReportScreen(
                            viewModel = viewModel,
                            onReportSuccess = {
                                selectedTab = 0 // Trở lại màn hình chính quản trị phòng học
                            }
                        )
                    }
                }
            }
        )
    }
}
