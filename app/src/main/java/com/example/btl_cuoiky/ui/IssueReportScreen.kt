package com.example.btl_cuoiky.ui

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

/**
 * Giao diện màn hình Báo cáo sự cố rủi ro hư hỏng thiết bị lớp học (Issue Report Screen / Frontend)
 * Tương tác ghi nhận sự cố, cập nhật hệ quả tự động của phòng sang "Bảo trì".
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun IssueReportScreen(
    viewModel: ClassroomViewModel,
    onReportSuccess: () -> Unit
) {
    val roomsState by viewModel.allRooms.collectAsState()

    val buildings = listOf("Tòa A", "Tòa B", "Tòa C", "Tòa D")
    val facilityTypes = listOf("Điều hòa nhiệt độ", "Máy chiếu (Projector)", "Hệ thống loa giảng đường", "Hệ thống Wi-Fi lớp", "Bảng tương tác", "Bàn ghế / Đèn điện")
    val priorities = listOf("Thấp", "Trung bình", "Cao")

    var selectedBuilding by remember { mutableStateOf("Tòa A") }
    
    val roomsInBuilding = roomsState.filter { it.building == selectedBuilding }
    var selectedRoomCode by remember { mutableStateOf(roomsInBuilding.firstOrNull()?.code ?: "") }
    
    var selectedFacility by remember { mutableStateOf(facilityTypes[0]) }
    var selectedPriority by remember { mutableStateOf(priorities[1]) }
    var detailDescription by remember { mutableStateOf("") }
    
    var showAlertSuccess by remember { mutableStateOf(false) }
    var errorMessage by remember { mutableStateOf<String?>(null) }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFFF7F9FF))
            .padding(16.dp)
    ) {
        Text(
            text = "BÁO CÁO SỰ CỐ TRANG THIẾT BỊ",
            fontSize = 11.sp,
            fontWeight = FontWeight.Bold,
            color = Color(0xFF414754)
        )

        Spacer(modifier = Modifier.height(12.dp))

        Card(
            shape = RoundedCornerShape(16.dp),
            colors = CardDefaults.cardColors(containerColor = Color.White),
            modifier = Modifier.fillMaxWidth()
        ) {
            Column(
                modifier = Modifier.padding(16.dp),
                verticalArrangement = Arrangement.spacedBy(14.dp)
            ) {
                // Chọn Tòa nhà xảy ra sự cố
                Column {
                    Text("TÒA NHÀ XẢY RA SỰ CỐ", fontSize = 10.sp, fontWeight = FontWeight.Bold, color = Color(0xFF414754))
                    Spacer(modifier = Modifier.height(4.dp))
                    BuildingFilterSpinner(
                        selected = selectedBuilding,
                        options = buildings,
                        onSelectedChange = { 
                            selectedBuilding = it
                            val availableRooms = roomsState.filter { r -> r.building == it }
                            selectedRoomCode = availableRooms.firstOrNull()?.code ?: ""
                        }
                    )
                }

                // Chọn Phòng học xảy ra sự cố
                Column {
                    Text("PHÒNG HỌC GẶP XỬ CỐ", fontSize = 10.sp, fontWeight = FontWeight.Bold, color = Color(0xFF414754))
                    Spacer(modifier = Modifier.height(4.dp))
                    if (roomsInBuilding.isEmpty()) {
                        Text("Toà nhà không có phòng học nào trong hệ thống!", fontSize = 12.sp, color = Color.Red)
                    } else {
                        BuildingFilterSpinner(
                            selected = selectedRoomCode,
                            options = roomsInBuilding.map { it.code },
                            onSelectedChange = { selectedRoomCode = it }
                        )
                    }
                }

                // Chọn Thiết bị hư hại
                Column {
                    Text("THIẾT BỊ HỎNG HÓC", fontSize = 10.sp, fontWeight = FontWeight.Bold, color = Color(0xFF414754))
                    Spacer(modifier = Modifier.height(4.dp))
                    BuildingFilterSpinner(
                        selected = selectedFacility,
                        options = facilityTypes,
                        onSelectedChange = { selectedFacility = it }
                    )
                }

                // Chọn Mức độ ưu tiên
                Column {
                    Text("MỨC ĐỘ KHẨN CẤP", fontSize = 10.sp, fontWeight = FontWeight.Bold, color = Color(0xFF414754))
                    Spacer(modifier = Modifier.height(4.dp))
                    BuildingFilterSpinner(
                        selected = selectedPriority,
                        options = priorities,
                        onSelectedChange = { selectedPriority = it }
                    )
                }

                // Nhập mô tả lỗi
                Column {
                    Text("MÔ TẢ CHI TIẾT SỰ CỐ GẶP PHẢI", fontSize = 10.sp, fontWeight = FontWeight.Bold, color = Color(0xFF414754))
                    Spacer(modifier = Modifier.height(4.dp))
                    OutlinedTextField(
                        value = detailDescription,
                        onValueChange = { detailDescription = it },
                        placeholder = { Text("Mô tả kỹ lỗi để nhân viên kỹ thuật mang đúng dụng cụ sửa...", fontSize = 13.sp) },
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(8.dp),
                        maxLines = 3
                    )
                }

                // Kiểm tra ràng buộc
                errorMessage?.let {
                    Text(text = it, color = Color.Red, fontSize = 11.sp, fontWeight = FontWeight.Bold)
                }

                // Nút Gửi báo cáo
                Button(
                    onClick = {
                        if (selectedRoomCode.isEmpty()) {
                            errorMessage = "Vui lòng chọn chính xác phòng học lỗi!"
                            return@Button
                        }
                        if (detailDescription.trim().isEmpty()) {
                            errorMessage = "Vui lòng viết mô tả sự cố cụ thể!"
                            return@Button
                        }
                        
                        errorMessage = null
                        // Gọi ViewModel thực hiện ghi nhận vào SQLite và chuyển đổi phòng học đích sang bảo trì
                        viewModel.submitFacilityIssue(
                            building = selectedBuilding,
                            roomCode = selectedRoomCode,
                            type = selectedFacility,
                            priority = selectedPriority,
                            description = detailDescription,
                            onSuccess = {
                                showAlertSuccess = true
                            }
                        )
                    },
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(12.dp),
                    colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF005BBF))
                ) {
                    Text("Gửi Báo Cáo Bảo Trì Phục Hồi", color = Color.White, fontSize = 13.sp, fontWeight = FontWeight.Bold)
                }
            }
        }
    }

    // Hộp thoại báo cáo thành công
    if (showAlertSuccess) {
        AlertDialog(
            onDismissRequest = { showAlertSuccess = false },
            title = {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Icon(imageVector = Icons.Default.Warning, contentDescription = "Thành công", tint = Color(0xFFC77C02))
                    Spacer(modifier = Modifier.width(8.dp))
                    Text("Mã bảo trì thành công", fontSize = 16.sp, fontWeight = FontWeight.Bold)
                }
            },
            text = {
                Text(
                    text = "Báo cáo sự cố hỏng hóc thiết bị tại phòng học $selectedRoomCode đã được hoàn thiện. Trạng thái phòng học đã được cập nhật khẩn cấp sang chế độ 'Bảo trì' để đội kỹ thuật cơ sở hạ tầng sớm khắc phục.",
                    fontSize = 12.sp
                )
            },
            confirmButton = {
                Button(
                    colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF005BBF)),
                    onClick = {
                        showAlertSuccess = false
                        detailDescription = ""
                        onReportSuccess()
                    }
                ) {
                    Text("Hoàn tất", color = Color.White)
                }
            }
        )
    }
}
