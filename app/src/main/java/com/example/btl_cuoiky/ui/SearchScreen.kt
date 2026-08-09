package com.example.btl_cuoiky.ui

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

/**
 * Giao diện màn hình Tra cứu phòng học (Search Screen Co-component / Frontend)
 * Tích hợp tìm kiếm thông minh và lọc nhanh theo Tòa nhà / Trạng thái sử dụng.
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun SearchScreen(viewModel: ClassroomViewModel, onSelectRoom: (RoomEntity) -> Unit) {
    val roomsState by viewModel.allRooms.collectAsState()
    
    var searchQuery by remember { mutableStateOf("") }
    var selectedBuilding by remember { mutableStateOf("Tất cả") }
    var selectedStatus by remember { mutableStateOf("Tất cả") }

    val buildingOptions = listOf("Tất cả", "Tòa A", "Tòa B", "Tòa C", "Tòa D")
    val statusOptions = listOf("Tất cả", "Trống", "Đang sử dụng", "Bảo trì")

    // Lọc danh sách phòng học theo các tiêu chí đã chọn
    val filteredRooms = roomsState.filter { room ->
        val matchesSearch = room.code.contains(searchQuery, ignoreCase = true)
        val matchesBuilding = selectedBuilding == "Tất cả" || room.building == selectedBuilding
        val matchesStatus = selectedStatus == "Tất cả" || room.status == selectedStatus
        matchesSearch && matchesBuilding && matchesStatus
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFFF7F9FF))
            .padding(16.dp)
    ) {
        // Ô nhập từ khóa tìm kiếm
        OutlinedTextField(
            value = searchQuery,
            onValueChange = { searchQuery = it },
            placeholder = { Text("Nhập mã số phòng để tìm nhanh...", fontSize = 14.sp) },
            leadingIcon = { Icon(imageVector = Icons.Default.Search, contentDescription = "Tìm kiếm") },
            modifier = Modifier.fillMaxWidth(),
            shape = RoundedCornerShape(12.dp),
            colors = TextFieldDefaults.outlinedTextFieldColors(
                containerColor = Color.White,
                unfocusedBorderColor = Color(0xFFD0D5DD),
                focusedBorderColor = Color(0xFF005BBF)
            ),
            singleLine = true
        )

        Spacer(modifier = Modifier.height(16.dp))

        // Thanh Bộ lọc Tòa nhà và Trạng thái
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            // Dropdown Lọc Tòa nhà
            Column(modifier = Modifier.weight(1f)) {
                Text("TÒA NHÀ", fontSize = 10.sp, fontWeight = FontWeight.Bold, color = Color(0xFF414754))
                Spacer(modifier = Modifier.height(4.dp))
                BuildingFilterSpinner(
                    selected = selectedBuilding,
                    options = buildingOptions,
                    onSelectedChange = { selectedBuilding = it }
                )
            }

            // Dropdown Lọc Trạng thái phòng học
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

        // Tiêu đề số lượng kết quả
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text(
                text = "DANH SÁCH KẾT QUẢ (${filteredRooms.size})",
                fontSize = 11.sp,
                fontWeight = FontWeight.Bold,
                color = Color(0xFF414754)
            )
            Surface(
                shape = RoundedCornerShape(6.dp),
                color = Color(0xFFE2F1FF)
            ) {
                Text(
                    text = "Lọc: $selectedStatus",
                    modifier = Modifier.padding(horizontal = 8.dp, vertical = 2.dp),
                    fontSize = 9.sp,
                    fontWeight = FontWeight.Bold,
                    color = Color(0xFF005BBF)
                )
            }
        }

        Spacer(modifier = Modifier.height(8.dp))

        // Danh sách phòng dạng trượt mượt mà (LazyColumn)
        LazyColumn(
            modifier = Modifier.fillMaxSize(),
            verticalArrangement = Arrangement.spacedBy(12.dp),
            contentPadding = PaddingValues(vertical = 4.dp)
        ) {
            items(filteredRooms) { room ->
                RoomResultItem(room = room, onSelectRoom = onSelectRoom)
            }
        }
    }
}

@Composable
fun RoomResultItem(room: RoomEntity, onSelectRoom: (RoomEntity) -> Unit) {
    val statusColor = when (room.status) {
        "Trống" -> Color(0xFF006E2C)
        "Đang sử dụng" -> Color(0xFFC77C02)
        else -> Color(0xFFBA1A1A)
    }

    val statusBg = when (room.status) {
        "Trống" -> Color(0xFFE8F5E9)
        "Đang sử dụng" -> Color(0xFFFFF8E1)
        else -> Color(0xFFFFEBEE)
    }

    Card(
        shape = RoundedCornerShape(16.dp),
        colors = CardDefaults.cardColors(containerColor = Color.White),
        modifier = Modifier
            .fillMaxWidth()
            .border(1.dp, Color(0xFFEBEEF4), RoundedCornerShape(16.dp))
    ) {
        Column(modifier = Modifier.padding(16.dp)) {
            // Phần đầu hiển thị mã hiệu và nhãn trạng thái phòng
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = room.code,
                    fontSize = 18.sp,
                    fontWeight = FontWeight.Black,
                    color = Color(0xFF181C20)
                )

                Surface(
                    shape = RoundedCornerShape(100.dp),
                    color = statusBg
                ) {
                    Text(
                        text = room.status.uppercase(),
                        modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp),
                        fontSize = 9.sp,
                        fontWeight = FontWeight.Bold,
                        color = statusColor
                    )
                }
            }

            Spacer(modifier = Modifier.height(8.dp))

            // Thống số kỹ thuật cơ bản
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(16.dp)
            ) {
                Text(
                    text = "Sức chứa: ${room.capacity} ghế",
                    fontSize = 12.sp,
                    color = Color(0xFF414754),
                    fontWeight = FontWeight.Medium
                )
                Text(
                    text = "Vị trí: ${room.building} (Tầng ${room.floor})",
                    fontSize = 12.sp,
                    color = Color(0xFF414754),
                    fontWeight = FontWeight.Medium
                )
            }

            Spacer(modifier = Modifier.height(10.dp))

            // Danh sách trang thiết bị đi kèm
            Divider(color = Color(0xFFEBEEF4))
            Spacer(modifier = Modifier.height(10.dp))

            Text(
                text = "Trang bị: ${room.amenities}",
                fontSize = 11.sp,
                color = Color(0xFF6C757D),
                fontWeight = FontWeight.Normal
            )

            if (room.status == "Bảo trì" && room.expectedCompletion != null) {
                Spacer(modifier = Modifier.height(6.dp))
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Icon(
                        imageVector = Icons.Default.Info,
                        contentDescription = "Bảo trì",
                        tint = Color(0xFFBA1A1A),
                        modifier = Modifier.size(12.dp)
                    )
                    Spacer(modifier = Modifier.width(4.dp))
                    Text(
                        text = "Dự kiến hoàn tất: ${room.expectedCompletion}",
                        fontSize = 11.sp,
                        color = Color(0xFFBA1A1A),
                        fontWeight = FontWeight.Bold
                    )
                }
            }

            Spacer(modifier = Modifier.height(12.dp))

            // Nút điều hướng nhanh để Đăng ký mượn ngay lập tức
            if (room.status == "Trống") {
                Button(
                    onClick = { onSelectRoom(room) },
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(10.dp),
                    colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF005BBF))
                ) {
                    Text("Đăng ký mượn phòng học này", color = Color.White, fontSize = 12.sp, fontWeight = FontWeight.Bold)
                }
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun BuildingFilterSpinner(
    selected: String,
    options: List<String>,
    onSelectedChange: (String) -> Unit
) {
    var expanded by remember { mutableStateOf(false) }

    ExposedDropdownMenuBox(
        expanded = expanded,
        onExpandedChange = { expanded = !expanded }
    ) {
        OutlinedTextField(
            readOnly = true,
            value = selected,
            onValueChange = {},
            modifier = Modifier.menuAnchor(),
            colors = TextFieldDefaults.outlinedTextFieldColors(
                containerColor = Color.White,
                unfocusedBorderColor = Color(0xFFD0D5DD),
                focusedBorderColor = Color(0xFF005BBF)
            ),
            shape = RoundedCornerShape(8.dp),
            textStyle = TextStyle(fontSize = 12.sp, fontWeight = FontWeight.Bold)
        )
        ExposedDropdownMenu(
            expanded = expanded,
            onDismissRequest = { expanded = false }
        ) {
            options.forEach { option ->
                DropdownMenuItem(
                    text = { Text(text = option, fontSize = 12.sp) },
                    onClick = {
                        onSelectedChange(option)
                        expanded = false
                    }
                )
            }
        }
    }
}
