package com.example.btl_cuoiky.ui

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
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.input.TextFieldValue
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.btl_cuoiky.model.RoomEntity
import com.example.btl_cuoiky.viewmodel.ClassroomViewModel
import java.util.UUID
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.ui.text.input.KeyboardType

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
                    text = "BẢNG ĐIỀU HÀNH QUẢN TRỊ",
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
                        textStyle = TextStyle(fontSize = 12.sp),
                        keyboardOptions = KeyboardOptions(
                            keyboardType = KeyboardType.Text,
                            autoCorrect = false // VÔ HIỆU HÓA AUTO-CORRECT giúp các bộ gõ tiếng Việt Telex/VNI hoạt động mượt mà, gõ dấu hoàn hảo!
                        )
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
                                    Toast.makeText(context, "Đã cập nhật thông tin phòng học ${updated.code}!", Toast.LENGTH_SHORT).show()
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
                                    id = "room-${UUID.randomUUID()}",
                                    code = roomCode.trim().uppercase(),
                                    building = building.trim(),
                                    floor = floor,
                                    capacity = capacity,
                                    status = status,
                                    amenities = amenities.trim()
                                )
                                viewModel.addRoom(newRoom) {
                                    Toast.makeText(context, "Đã thêm thành công phòng học ${newRoom.code}!", Toast.LENGTH_SHORT).show()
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
            text = "DANH SÁCH GIẢNG ĐƯỜNG (${roomsState.size} phòng học)",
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
                text = { Text(text = "Bạn có chắc chắn muốn xóa phòng học ${room.code} khỏi hệ thống không?") },
                confirmButton = {
                    TextButton(
                        onClick = {
                            viewModel.deleteRoom(room) {
                                Toast.makeText(context, "Đã xóa phòng học ${room.code} khỏi hệ thống!", Toast.LENGTH_SHORT).show()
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
                                    text = { Text("Chuyển sang: $s") },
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
                Text(text = "Cơ sở: ${room.building}", fontSize = 11.sp, color = Color.Gray, fontWeight = FontWeight.SemiBold)
                Text(text = "Tầng hầm/nổi: Tầng ${room.floor}", fontSize = 11.sp, color = Color.Gray, fontWeight = FontWeight.SemiBold)
                Text(text = "Sức chứa: ${room.capacity} thiết kế", fontSize = 11.sp, color = Color.Gray, fontWeight = FontWeight.SemiBold)
            }

            Spacer(modifier = Modifier.height(4.dp))
            HorizontalDivider(color = Color(0xFFEBEEF4), thickness = 1.dp)
            Spacer(modifier = Modifier.height(4.dp))

            Text(
                text = "Thiết bị tích hợp: ${room.amenities}",
                fontSize = 11.sp,
                color = Color(0xFF414754)
            )
        }
    }
}
