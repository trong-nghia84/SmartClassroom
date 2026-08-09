package com.example.btl_cuoiky.ui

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

/**
 * Giao diện màn hình Đăng ký mượn phòng học (Booking Screen / Frontend)
 * Tích hợp điều khiển nhập liệu, kiểm tra ràng buộc nghiệp vụ, hộp thoại Popup xác nhận.
 */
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

    // Danh sách tòa nhà để chọn
    val buildings = listOf("Tòa A", "Tòa B", "Tòa C", "Tòa D")

    var selectedBuilding by remember { mutableStateOf(preSelectedRoom?.building ?: "Tòa A") }
    
    // Tìm các phòng trống của Tòa nhà đã chọn
    val roomsInBuilding = roomsState.filter { it.building == selectedBuilding && it.status == "Trống" }
    
    var selectedRoomCode by remember { mutableStateOf(preSelectedRoom?.code ?: (roomsInBuilding.firstOrNull()?.code ?: "")) }
    
    var headcount by remember { mutableStateOf("35") }
    var bookingDate by remember { mutableStateOf("2026-06-14") }
    var timeSlot by remember { mutableStateOf("Tiết 1 - Tiết 3") }
    var purpose by remember { mutableStateOf("Học nhóm tự quản môn Hệ quản trị CSDL") }
    
    var showConfirmDialog by remember { mutableStateOf(false) }
    var errorMessage by remember { mutableStateOf<String?>(null) }

    // Tìm đối tượng phòng hiện tại đang được chọn
    val currentRoom = roomsState.find { it.code == selectedRoomCode }

    val scrollState = rememberScrollState()

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFFF7F9FF))
            .padding(16.dp)
            .verticalScroll(scrollState)
    ) {
        Text(
            text = "YÊU CẦU ĐĂNG KÝ MƯỢN PHÒNG HỌC",
            fontSize = 11.sp,
            fontWeight = FontWeight.Bold,
            color = Color(0xFF414754)
        )
        
        Spacer(modifier = Modifier.height(8.dp))

        // Card Thông tin sinh viên đăng ký (Lấy ra tự động)
        Card(
            shape = RoundedCornerShape(12.dp),
            colors = CardDefaults.cardColors(containerColor = Color.White),
            modifier = Modifier.fillMaxWidth()
        ) {
            Column(modifier = Modifier.padding(14.dp)) {
                Text("THÔNG TIN BIỂU ĐĂNG KÝ", fontSize = 10.sp, fontWeight = FontWeight.Bold, color = Color(0xFF005BBF))
                Spacer(modifier = Modifier.height(6.dp))
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    Text("Người đăng ký:", fontSize = 12.sp, color = Color.Gray)
                    Text(userState?.fullName ?: "Nguyễn Văn A", fontSize = 12.sp, fontWeight = FontWeight.Bold)
                }
                Spacer(modifier = Modifier.height(4.dp))
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    Text("Mã sinh viên (MSV):", fontSize = 12.sp, color = Color.Gray)
                    Text(userState?.studentId ?: "2023605485", fontSize = 12.sp, fontWeight = FontWeight.Bold)
                }
            }
        }

        Spacer(modifier = Modifier.height(16.dp))

        // Form điền thông tin mượn phòng chi tiết
        Card(
            shape = RoundedCornerShape(16.dp),
            colors = CardDefaults.cardColors(containerColor = Color.White),
            modifier = Modifier.fillMaxWidth()
        ) {
            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
                
                // Chọn Tòa nhà
                Column {
                    Text("TÒA NHÀ SỬ DỤNG", fontSize = 10.sp, fontWeight = FontWeight.Bold, color = Color(0xFF414754))
                    Spacer(modifier = Modifier.height(4.dp))
                    BuildingFilterSpinner(
                        selected = selectedBuilding,
                        options = buildings,
                        onSelectedChange = { 
                            selectedBuilding = it
                            // Reset phòng được chọn thuộc tòa mới
                            val availableRooms = roomsState.filter { r -> r.building == it && r.status == "Trống" }
                            selectedRoomCode = availableRooms.firstOrNull()?.code ?: ""
                        }
                    )
                }

                // Chọn Phòng học
                Column {
                    Text("PHÒNG HỌC MUỐN ĐĂNG KÝ", fontSize = 10.sp, fontWeight = FontWeight.Bold, color = Color(0xFF414754))
                    Spacer(modifier = Modifier.height(4.dp))
                    if (roomsInBuilding.isEmpty()) {
                        Text(
                            text = "Không có phòng nào trống tại tòa này!",
                            fontSize = 12.sp,
                            color = Color.Red,
                            fontWeight = FontWeight.Bold
                        )
                    } else {
                        BuildingFilterSpinner(
                            selected = selectedRoomCode,
                            options = roomsInBuilding.map { it.code },
                            onSelectedChange = { selectedRoomCode = it }
                        )
                    }
                }

                // Hiển thị nhanh đặc trưng sức chứa phòng đang chọn
                currentRoom?.let { room ->
                    Surface(
                        color = Color(0xFFF0F4FA),
                        shape = RoundedCornerShape(8.dp),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Column(modifier = Modifier.padding(12.dp)) {
                            Text("THUỘC TÍNH PHÒNG ĐANG CHỌN:", fontSize = 9.sp, fontWeight = FontWeight.Bold, color = Color(0xFF005BBF))
                            Spacer(modifier = Modifier.height(4.dp))
                            Text("• Sức chứa: ${room.capacity} chỗ sitting tối đa.", fontSize = 11.sp, color = Color(0xFF212529))
                            Text("• Thiết bị: ${room.amenities}", fontSize = 11.sp, color = Color(0xFF212529))
                        }
                    }
                }

                // Nhập số người dự kiến
                Column {
                    Text("SỐ NGƯỜI THAM GIA THỰC TẾ", fontSize = 10.sp, fontWeight = FontWeight.Bold, color = Color(0xFF414754))
                    Spacer(modifier = Modifier.height(4.dp))
                    OutlinedTextField(
                        value = headcount,
                        onValueChange = { headcount = it },
                        placeholder = { Text("Ví dụ: 30") },
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(8.dp),
                        singleLine = true
                    )
                }

                // Chọn ngày mượn phòng (YYYY-MM-DD)
                Column {
                    Text("NGÀY SỬ DỤNG PHÒNG", fontSize = 10.sp, fontWeight = FontWeight.Bold, color = Color(0xFF414754))
                    Spacer(modifier = Modifier.height(4.dp))
                    OutlinedTextField(
                        value = bookingDate,
                        onValueChange = { bookingDate = it },
                        trailingIcon = { Icon(imageVector = Icons.Default.DateRange, contentDescription = "Date") },
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(8.dp),
                        singleLine = true
                    )
                }

                // Chọn Tiết học mượn
                Column {
                    Text("TIẾT DẠY / HỌC MƯỢN", fontSize = 10.sp, fontWeight = FontWeight.Bold, color = Color(0xFF414754))
                    Spacer(modifier = Modifier.height(4.dp))
                    val slots = listOf("Tiết 1 - Tiết 3", "Tiết 4 - Tiết 6", "Tiết 7 - Tiết 9", "Tiết 10 - Tiết 12")
                    BuildingFilterSpinner(
                        selected = timeSlot,
                        options = slots,
                        onSelectedChange = { timeSlot = it }
                    )
                }

                // Nhập mục đích mượn
                Column {
                    Text("MỤC ĐÍCH SỬ DỤNG CHI TIẾT", fontSize = 10.sp, fontWeight = FontWeight.Bold, color = Color(0xFF414754))
                    Spacer(modifier = Modifier.height(4.dp))
                    OutlinedTextField(
                        value = purpose,
                        onValueChange = { purpose = it },
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(8.dp),
                        maxLines = 2
                    )
                }

                // Hiển thị tin lỗi nghiệp vụ thực tế (nếu có)
                errorMessage?.let {
                    Text(text = it, color = Color.Red, fontSize = 11.sp, fontWeight = FontWeight.Bold)
                }

                // Nút Đăng ký (Show Dialog xác nhận)
                Button(
                    onClick = {
                        val parsedHeadcount = headcount.toIntOrNull()
                        if (parsedHeadcount == null || parsedHeadcount <= 0) {
                            errorMessage = "Số người tham gia không hợp lệ!"
                            return@Button
                        }
                        if (selectedRoomCode.isEmpty()) {
                            errorMessage = "Vui lòng chọn phòng học khả dụng!"
                            return@Button
                        }
                        if (currentRoom != null && parsedHeadcount > currentRoom.capacity) {
                            errorMessage = "Số người mượn phòng ($parsedHeadcount) vượt quá sức chứa tối đa (${currentRoom.capacity})!"
                            return@Button
                        }
                        errorMessage = null
                        showConfirmDialog = true
                    },
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(12.dp),
                    colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF005BBF))
                ) {
                    Text("Xác nhận đăng ký mượn phòng", color = Color.White, fontSize = 13.sp, fontWeight = FontWeight.Bold)
                }

            }
        }
    }

    // --- POPUP HỘP THOẠI XÁC NHẬN ĐĂNG KÝ PHÒNG HỌC ---
    if (showConfirmDialog) {
        AlertDialog(
            onDismissRequest = { showConfirmDialog = false },
            title = {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Icon(imageVector = Icons.Default.CheckCircle, contentDescription = "Xác nhận", tint = Color(0xFF006E2C))
                    Spacer(modifier = Modifier.width(8.dp))
                    Text("Xác nhận đăng ký mượn phòng", fontSize = 16.sp, fontWeight = FontWeight.Bold)
                }
            },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    Text("Hệ thống ghi nhận thông tin đặt lịch như sau:", fontSize = 12.sp)
                    Divider()
                    Text("• Phòng học mượn: $selectedRoomCode", fontSize = 12.sp, fontWeight = FontWeight.Bold)
                    Text("• Ngày mượn: $bookingDate", fontSize = 12.sp)
                    Text("• Khung giờ: $timeSlot", fontSize = 12.sp)
                    Text("• Sức chứa dự kiến: $headcount người", fontSize = 12.sp)
                    Text("• Mục đích: $purpose", fontSize = 12.sp)
                    Spacer(modifier = Modifier.height(4.dp))
                    Text("Bạn chắc chắn muốn đăng ký mượn phòng học này?", fontSize = 11.sp, color = Color.Gray)
                }
            },
            confirmButton = {
                Button(
                    colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF005BBF)),
                    onClick = {
                        // Gọi chức năng SQLite trong Backend ViewModel
                        val parsedHead = headcount.toIntOrNull() ?: 35
                        val startHour = when (timeSlot) {
                            "Tiết 1 - Tiết 3" -> "07:30"
                            "Tiết 4 - Tiết 6" -> "10:15"
                            "Tiết 7 - Tiết 9" -> "13:30"
                            else -> "16:15"
                        }
                        val endHour = when (timeSlot) {
                            "Tiết 1 - Tiết 3" -> "10:00"
                            "Tiết 4 - Tiết 6" -> "12:45"
                            "Tiết 7 - Tiết 9" -> "16:00"
                            else -> "18:45"
                        }

                        viewModel.registerRoomBooking(
                            roomCode = selectedRoomCode,
                            date = bookingDate,
                            timeSlot = timeSlot,
                            startTime = startHour,
                            endTime = endHour,
                            purpose = purpose,
                            studentName = userState?.fullName ?: "Nguyễn Văn A",
                            studentId = userState?.studentId ?: "SV2024001",
                            headcount = parsedHead,
                            onSuccess = {
                                showConfirmDialog = false
                                Toast.makeText(context, "Đăng ký thành công! Đã gửi yêu cầu mượn phòng $selectedRoomCode.", Toast.LENGTH_SHORT).show()
                                onBookingSuccess()
                            },
                            onError = { err ->
                                errorMessage = err
                                showConfirmDialog = false
                            }
                        )
                    }
                ) {
                    Text("Gửi Đăng Ký", color = Color.White)
                }
            },
            dismissButton = {
                TextButton(onClick = { showConfirmDialog = false }) {
                    Text("Hủy bỏ")
                }
            }
        )
    }
}
