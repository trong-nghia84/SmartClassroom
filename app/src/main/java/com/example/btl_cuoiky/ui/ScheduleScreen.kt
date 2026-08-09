package com.example.btl_cuoiky.ui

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
    val type: String, // "Học chính khóa", "Tự học", "Nghỉ trưa", "Giảng dạy"
    val isTeaching: Boolean = false,
    val date: String = ""
)

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ScheduleScreen(
    viewModel: ClassroomViewModel,
    onBack: () -> Unit
) {
    val userState by viewModel.currentUser.collectAsState()
    
    // Chọn ngày trong tuần (Thứ 2 đến Thứ 7)
    var selectedDayIndex by remember { mutableStateOf(0) } // 0 = Thứ 2, 1 = Thứ 3, ...
    val daysOfWeek = listOf("T2", "T3", "T4", "T5", "T6", "T7")
    val daysFullName = listOf("Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy")
    val datesInOctober = listOf("14", "15", "16", "17", "18", "19")

    // Lọc loại lịch trình (Tất cả / Học tập / Giảng dạy)
    var filterType by remember { mutableStateOf("Tất cả") } // "Tất cả", "Học tập", "Giảng dạy"

    // Định nghĩa danh sách dữ liệu mẫu cho từng ngày trong tuần
    val scheduleData = remember {
        mapOf(
            0 to listOf( // Thứ Hai (T2)
                ScheduleItem("1", "Tiết 1 - 3", "07:30 - 10:00", "Phát triển ứng dụng di động Kotlin", "A1-301", "TS. Nguyễn Công Danh", "Học chính khóa", false, "14/10/2026"),
                ScheduleItem("2", "Tiết 4 - 6", "10:15 - 12:45", "Tự học & Nghiên cứu Đồ án chuyên ngành", "A1-301", "Nhóm tự quản", "Tự học", false, "14/10/2026"),
                ScheduleItem("3", "Nghỉ trưa", "12:45 - 13:30", "Ăn trưa và nghỉ ngơi cuối buổi sáng", "Căng tin Tòa B", "Cá nhân", "Nghỉ trưa", false, "14/10/2026"),
                ScheduleItem("4", "Tiết 7 - 9", "13:30 - 16:00", "An toàn & Bảo mật hệ thống thông tin", "C3-Lab 01", "ThS. Bùi Thị Mai", "Học chính khóa", false, "14/10/2026"),
                ScheduleItem("5", "Tiết 10 - 12", "16:15 - 18:45", "Hướng dẫn thực hành SQL (Trợ giảng)", "B2-204", "SV. Nguyễn Văn A (Trợ giảng)", "Giảng dạy", true, "14/10/2026")
            ),
            1 to listOf( // Thứ Ba (T3)
                ScheduleItem("6", "Tiết 4 - 6", "10:15 - 12:45", "Trí tuệ nhân tạo và Ứng dụng", "A1-302", "PGS. TS. Trần Việt Anh", "Học chính khóa", false, "15/10/2026"),
                ScheduleItem("7", "Tiết 7 - 9", "13:30 - 16:00", "Họp câu lạc bộ Google Developer Groups", "Hội trường D1-201", "Ban chủ nhiệm", "Tự học", false, "15/10/2026")
            ),
            2 to listOf( // Thứ Tư (T4)
                ScheduleItem("8", "Tiết 1 - 3", "07:30 - 10:00", "Phân tích và Thiết kế hệ thống thông tin", "A1-303", "GV. Lê Văn Nam", "Học chính khóa", false, "16/10/2026"),
                ScheduleItem("9", "Tiết 7 - 9", "13:30 - 16:00", "Thực hành Lập trình mạng di động", "C3-Lab 02", "ThS. Hoàng Minh Đức", "Học chính khóa", false, "16/10/2026")
            ),
            3 to listOf( // Thứ Năm (T5)
                ScheduleItem("10", "Tiết 4 - 6", "10:15 - 12:45", "Đại số tuyến tính tích hợp ứng dụng", "B2-204", "Cô Phạm Thị Hạnh", "Học chính khóa", false, "17/10/2026"),
                ScheduleItem("11", "Tiết 10 - 12", "16:15 - 18:45", "Seminar Nghiên cứu Khoa học trẻ", "D1-202", "PGS. TS. Lê Trung Thành", "Tự học", false, "17/10/2026")
            ),
            4 to listOf( // Thứ Sáu (T6)
                ScheduleItem("12", "Tiết 1 - 3", "07:30 - 10:00", "Quản trị dự án công nghệ phần mềm", "A1-301", "ThS. Nguyễn Thị Lan", "Học chính khóa", false, "18/10/2026"),
                ScheduleItem("13", "Tiết 10 - 12", "16:15 - 18:45", "Hướng dẫn thuật toán Lập trình thi đấu (Trợ giảng)", "C1-102", "SV. Nguyễn Văn A (Trợ giảng)", "Giảng dạy", true, "18/10/2026")
            ),
            5 to listOf( // Thứ Bảy (T7)
                ScheduleItem("14", "Tiết 7 - 9", "13:30 - 16:00", "Hoạt động Đoàn hội & Kỹ năng mềm sinh viên", "Hội trường D1-201", "Văn phòng Đoàn", "Tự học", false, "19/10/2026")
            )
        )
    }

    // Lấy lịch trình của ngày đã chọn và lọc theo tab loại hình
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
        // --- HEADER THANH TIÊU ĐỀ ---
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

        // --- CALENDAR STRIP HÀNG NGANG ---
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

        // --- DASH STATS THỐNG KÊ NHANH ---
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
                        text = "TỔNG QUAN ${daysFullName[selectedDayIndex].uppercase()}",
                        fontSize = 10.sp,
                        fontWeight = FontWeight.Bold,
                        color = Color(0xFF005BBF)
                    )
                    Spacer(modifier = Modifier.height(4.dp))
                    Text(
                        text = "${currentDaySchedule.size} Ca hoạt động trong ngày",
                        fontSize = 15.sp,
                        fontWeight = FontWeight.Bold,
                        color = Color(0xFF00366F)
                    )
                }
                
                // Trực quan hóa số giờ học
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

        // --- TABS BỘ LỌC LOẠI LỊCH (Tất cả / Học tập / Giảng dạy) ---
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

        // --- CHI TIẾT LỘ TRÌNH THỜI GIAN (TIMELINE DETAILED) ---
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 16.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text(
                text = "LỘ TRÌNH CHI TIẾT (${daysFullName[selectedDayIndex]} - Ngày ${datesInOctober[selectedDayIndex]}/10)",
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
        "Học chính khóa" -> Color(0xFF005BBF) // Blue
        "Tự học" -> Color(0xFF006E2C) // Green
        "Nghỉ trưa" -> Color(0xFF6C757D) // Cool gray
        "Giảng dạy" -> Color(0xFFC77C02) // Amber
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
                        text = "Phòng ${item.roomCode}",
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
                            text = "$dateLabel: ${item.date}",
                            fontSize = 11.sp,
                            color = Color(0xFF334155),
                            fontWeight = FontWeight.Bold
                        )
                    }
                }
            }
        }
    }
}
