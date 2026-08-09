package com.example.btl_cuoiky.ui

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
                        Text(text = "Cơ sở: $selectedBuildingFilter", fontSize = 11.sp, fontWeight = FontWeight.SemiBold)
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
                        Text(text = "Kỳ báo cáo: $selectedReportPeriod", fontSize = 11.sp, fontWeight = FontWeight.SemiBold)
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
                value = "${totalBookingHours.toInt()}h",
                subText = "${filteredBookings.size} ca mượn",
                icon = Icons.Default.DateRange,
                color = Color(0xFF005BBF),
                modifier = Modifier.weight(1f)
            )

            StatsKpiCard(
                title = "Tỷ lệ lấp đầy",
                value = "$bookingRatio%",
                subText = "$occupiedCount / $totalRooms phòng",
                icon = Icons.Default.TrendingUp,
                color = Color(0xFF1B5E20),
                modifier = Modifier.weight(1f)
            )

            StatsKpiCard(
                title = "Phòng sự cố/Bảo trì",
                value = "$maintenanceCount",
                subText = "Chiếm $maintenanceRatio% tổng số",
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
                            progressText = "$occupiedCount phòng ($bookingRatio%)",
                            color = Color(0xFFC77C02)
                        )

                        Spacer(modifier = Modifier.height(10.dp))

                        LinearProgressIndicatorCustom(
                            label = "Phòng học trống khả dụng (Sẵn sàng)",
                            progress = if (totalRooms > 0) emptyCount.toFloat() / totalRooms else 0f,
                            progressText = "$emptyCount phòng (${if(totalRooms > 0) (emptyCount * 100 / totalRooms) else 0}%)",
                            color = Color(0xFF006E2C)
                        )

                        Spacer(modifier = Modifier.height(10.dp))

                        LinearProgressIndicatorCustom(
                            label = "Hệ thống thiết bị cần sửa chữa (Bảo trì)",
                            progress = if (totalRooms > 0) maintenanceCount.toFloat() / totalRooms else 0f,
                            progressText = "$maintenanceCount phòng ($maintenanceRatio%)",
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

                        // Vẽ cột biểu đồ tương thích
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

            // Lịch sử chi tiết mượn phòng được hiển thị dưới báo cáo
            item {
                Text(
                    text = "LỊCH SỬ SỬ DỤNG PHÒNG HỌC (${filteredBookings.size} ca mượn)",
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
        Text(text = "$count ca", fontSize = 10.sp, fontWeight = FontWeight.Bold, color = Color(0xFF1F2937))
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
                text = "Mục đích: ${booking.purpose}",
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
                    text = "Người mượn: ${booking.studentName} (${booking.studentId})",
                    fontSize = 10.sp,
                    color = Color.Gray
                )
                Text(
                    text = "${booking.headcount} SV",
                    fontSize = 10.sp,
                    fontWeight = FontWeight.Bold,
                    color = Color(0xFF5F6368)
                )
            }
            
            Spacer(modifier = Modifier.height(4.dp))
            Text(
                text = "Ngày mượn: ${booking.date}",
                fontSize = 10.sp,
                color = Color.Gray
            )
        }
    }
}
