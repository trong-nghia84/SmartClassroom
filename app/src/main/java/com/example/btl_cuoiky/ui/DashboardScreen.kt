package com.example.btl_cuoiky.ui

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

/**
 * Giao diện màn hình chính - Dashboard (Frontend)
 * Tổng hợp thông tin cơ bản về sinh viên, phòng học rảnh rỗi và bảng thông báo điện tử.
 */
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

    // Đếm các trạng thái phòng học thời gian thực
    val totalRooms = roomsState.size
    val availableRooms = roomsState.count { it.status == "Trống" }
    val occupiedRooms = roomsState.count { it.status == "Đang sử dụng" }
    val maintenanceRooms = roomsState.count { it.status == "Bảo trì" }

    // Dữ liệu thông báo giả lập trong trường học thiết thực
    val notifications = listOf(
        NotificationData("1", "Xác nhận mượn phòng thành công!", "Phòng A1-301 của bạn đã được duyệt từ 07:30 - 10:00 hôm nay.", "10 phút trước", false),
        NotificationData("2", "Lịch bảo trì đột xuất khu C3", "Tòa C thực hiện kiểm tra định kỳ điều hòa khu C3-301, tạm ngưng mượn.", "2 giờ trước", true),
        NotificationData("3", "Nâng cấp dải Wi-Fi tốc độ cao Wi-Fi 6", "Nâng cấp hạ tầng mạng không dây toàn bộ tòa B hoàn tất.", "1 ngày trước", false)
    )

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFFF7F9FF))
    ) {
        // --- 1. HEADER CHÀO MỪNG NGƯỜI DÙNG ---
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .background(Color(0xFF005BBF))
                .padding(horizontal = 20.dp, vertical = 24.dp)
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column {
                    Text(
                        text = "Xin chào, ${userState?.fullName ?: "Nguyễn Văn A"}",
                        fontSize = 18.sp,
                        fontWeight = FontWeight.Black,
                        color = Color.White
                    )
                    Spacer(modifier = Modifier.height(2.dp))
                    Text(
                        text = "MSV: ${userState?.studentId ?: "2023605485"} • Trường CNTT & TT",
                        fontSize = 11.sp,
                        color = Color(0xFFC0E5FF),
                        fontWeight = FontWeight.Medium
                    )
                }

                // Bell icon
                Surface(
                    shape = CircleShape,
                    color = Color(0x33FFFFFF),
                    modifier = Modifier.size(36.dp)
                ) {
                    Box(contentAlignment = Alignment.Center) {
                        Icon(
                            imageVector = Icons.Default.Notifications,
                            contentDescription = "Thông báo",
                            tint = Color.White,
                            modifier = Modifier.size(18.dp)
                        )
                    }
                }
            }
        }

        Column(modifier = Modifier.padding(16.dp)) {
            // --- 2. THỐNG KÊ NHANH CÁC PHÒNG HỌC ---
            Text(
                text = "TRẠNG THÁI HIỂN THỊ PHÒNG HỌC HIỆN TẠI",
                fontSize = 11.sp,
                fontWeight = FontWeight.Bold,
                color = Color(0xFF414754)
            )

            Spacer(modifier = Modifier.height(8.dp))

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                BoxStateCount(title = "Phòng Trống", count = availableRooms, color = Color(0xFF006E2C), BgColor = Color(0xFFE8F5E9), modifier = Modifier.weight(1f))
                BoxStateCount(title = "Đang mượn", count = occupiedRooms, color = Color(0xFFC77C02), BgColor = Color(0xFFFFF8E1), modifier = Modifier.weight(1f))
                BoxStateCount(title = "Đang bảo trì", count = maintenanceRooms, color = Color(0xFFBA1A1A), BgColor = Color(0xFFFFEBEE), modifier = Modifier.weight(1f))
            }

            Spacer(modifier = Modifier.height(20.dp))

            // --- 3. LỐI TẮT CHỨC NĂNG NHANH ---
            Text(
                text = "PHÍM TẮT CHỨC NĂNG TIỆN ÍCH",
                fontSize = 11.sp,
                fontWeight = FontWeight.Bold,
                color = Color(0xFF414754)
            )

            Spacer(modifier = Modifier.height(8.dp))

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                ShortcutButton(
                    title = "Đăng ký mượn",
                    subTitle = "Mượn giảng đường",
                    icon = Icons.Default.Add,
                    color = Color(0xFF005BBF),
                    onClick = onNavigateToBooking,
                    modifier = Modifier.weight(1f)
                )

                ShortcutButton(
                    title = "Lịch học cá nhân",
                    subTitle = "Xem thời khóa biểu",
                    icon = Icons.Default.DateRange,
                    color = Color(0xFF006E2C),
                    onClick = onNavigateToSchedule,
                    modifier = Modifier.weight(1f)
                )

                ShortcutButton(
                    title = "Báo cáo lỗi",
                    subTitle = "Báo hỏng thiết bị",
                    icon = Icons.Default.Warning,
                    color = Color(0xFFBA1A1A),
                    onClick = onNavigateToIssueReport,
                    modifier = Modifier.weight(1f)
                )
            }

            Spacer(modifier = Modifier.height(20.dp))

            // --- 4. BẢNG THÔNG BÁO HOẠT ĐỘNG TRƯỜNG HỌC ---
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = "BẢNG THÔNG BÁO QUAN TRỌNG",
                    fontSize = 11.sp,
                    fontWeight = FontWeight.Bold,
                    color = Color(0xFF414754)
                )
                Text(
                    text = "Xem tất cả",
                    fontSize = 11.sp,
                    fontWeight = FontWeight.Bold,
                    color = Color(0xFF005BBF),
                    modifier = Modifier.clickable { onNavigateToSearch() }
                )
            }

            Spacer(modifier = Modifier.height(8.dp))

            LazyColumn(
                verticalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                items(notifications) { notif ->
                    NotificationListItem(notif = notif)
                }
            }
        }
    }
}

@Composable
fun BoxStateCount(
    title: String,
    count: Int,
    color: Color,
    BgColor: Color,
    modifier: Modifier = Modifier
) {
    Surface(
        shape = RoundedCornerShape(12.dp),
        color = BgColor,
        modifier = modifier.border(1.dp, color.copy(alpha = 0.15f), RoundedCornerShape(12.dp))
    ) {
        Column(
            modifier = Modifier.padding(12.dp),
            horizontalAlignment = Alignment.Start
        ) {
            Text(
                text = "$count",
                fontSize = 22.sp,
                fontWeight = FontWeight.Black,
                color = color
            )
            Spacer(modifier = Modifier.height(2.dp))
            Text(
                text = title,
                fontSize = 11.sp,
                fontWeight = FontWeight.Bold,
                color = color.copy(alpha = 0.8f)
            )
        }
    }
}

@Composable
fun ShortcutButton(
    title: String,
    subTitle: String,
    icon: androidx.compose.ui.graphics.vector.ImageVector,
    color: Color,
    onClick: () -> Unit,
    modifier: Modifier = Modifier
) {
    Card(
        shape = RoundedCornerShape(14.dp),
        colors = CardDefaults.cardColors(containerColor = Color.White),
        modifier = modifier
            .clickable { onClick() }
            .border(1.dp, Color(0xFFEBEEF4), RoundedCornerShape(14.dp))
    ) {
        Column(modifier = Modifier.padding(14.dp)) {
            Surface(
                shape = RoundedCornerShape(8.dp),
                color = color.copy(alpha = 0.12f),
                modifier = Modifier.size(32.dp)
            ) {
                Box(contentAlignment = Alignment.Center) {
                    Icon(imageVector = icon, contentDescription = title, tint = color, modifier = Modifier.size(16.dp))
                }
            }

            Spacer(modifier = Modifier.height(12.dp))
            Text(text = title, fontSize = 13.sp, fontWeight = FontWeight.Bold, color = Color(0xFF181C20))
            Spacer(modifier = Modifier.height(2.dp))
            Text(text = subTitle, fontSize = 10.sp, color = Color.Gray)
        }
    }
}

@Composable
fun NotificationListItem(notif: NotificationData) {
    val highlightColor = if (notif.isWarning) Color(0xFFBA1A1A) else Color(0xFF005BBF)

    Card(
        shape = RoundedCornerShape(12.dp),
        colors = CardDefaults.cardColors(containerColor = Color.White),
        modifier = Modifier
            .fillMaxWidth()
            .border(1.dp, Color(0xFFEBEEF4), RoundedCornerShape(12.dp))
    ) {
        Row(
            modifier = Modifier.padding(12.dp),
            verticalAlignment = Alignment.Top
        ) {
            Surface(
                shape = CircleShape,
                color = highlightColor.copy(alpha = 0.12f),
                modifier = Modifier.size(30.dp)
            ) {
                Box(contentAlignment = Alignment.Center) {
                    Icon(
                        imageVector = if (notif.isWarning) Icons.Default.Warning else Icons.Default.Info,
                        contentDescription = "Alert",
                        tint = highlightColor,
                        modifier = Modifier.size(14.dp)
                    )
                }
            }

            Spacer(modifier = Modifier.width(12.dp))

            Column(modifier = Modifier.weight(1f)) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        text = notif.title,
                        fontSize = 12.sp,
                        fontWeight = FontWeight.Bold,
                        color = Color(0xFF181C20)
                    )
                    Text(
                        text = notif.time,
                        fontSize = 9.sp,
                        color = Color.Gray
                    )
                }
                Spacer(modifier = Modifier.height(4.dp))
                Text(
                    text = notif.desc,
                    fontSize = 11.sp,
                    color = Color(0xFF6C757D)
                )
            }
        }
    }
}

data class NotificationData(
    val id: String,
    val title: String,
    val desc: String,
    val time: String,
    val isWarning: Boolean
)
