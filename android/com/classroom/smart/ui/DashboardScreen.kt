package com.classroom.smart.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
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
import com.classroom.smart.viewmodel.ClassroomViewModel

@Composable
fun DashboardScreen(viewModel: ClassroomViewModel, onNavigateToBooking: () -> Unit) {
    val totalRooms by viewModel.totalRoomCount.collectAsState()
    val availableRooms by viewModel.availableRoomCount.collectAsState()
    val bookings by viewModel.allBookings.collectAsState()
    val scrollState = rememberScrollState()

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFFF7F9FF))
            .padding(16.dp)
            .verticalScroll(scrollState)
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Column {
                Text("Chào buổi sáng,", fontSize = 14.sp, color = Color(0xFF414754))
                Text("Xin chào, Nguyễn Văn A", fontSize = 24.sp, fontWeight = FontWeight.SemiBold, color = Color(0xFF181C20))
            }
            Icon(
                imageVector = Icons.Default.AccountCircle,
                contentDescription = "Profile",
                modifier = Modifier.size(40.dp),
                tint = Color(0xFF005BBF)
            )
        }

        Spacer(modifier = Modifier.height(24.dp))

        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(16.dp)) {
            KpiCard("Tổng số", totalRooms.toString(), "Phòng học", Modifier.weight(1f), Color(0xFF005BBF))
            KpiCard("Sẵn sàng", availableRooms.toString(), "Phòng trống", Modifier.weight(1f), Color(0xFF006E2C))
        }
        
        Spacer(modifier = Modifier.height(16.dp))

        Text("LỐI TẮT NHANH", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = Color(0xFF414754))
        Spacer(modifier = Modifier.height(8.dp))
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            ShortcutButton("Đặt phòng", Icons.Default.DateRange, onNavigateToBooking)
            ShortcutButton("Lịch sửa", Icons.Default.Build) {}
            ShortcutButton("Báo cáo", Icons.Default.Settings) {}
        }

        Spacer(modifier = Modifier.height(24.dp))

        Text("THÔNG BÁO MỚI", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = Color(0xFF414754))
        Spacer(modifier = Modifier.height(8.dp))
        NotificationItem(
            title = "Phòng sắp bảo trì",
            desc = "Hệ thống điều hòa phòng A1-201 gặp sự cố kỹ thuật.",
            time = "10 phút trước",
            Color(0xFFBA1A1A)
        )
    }
}

@Composable
fun KpiCard(label: String, count: String, subtitle: String, modifier: Modifier, tint: Color) {
    Card(
        shape = RoundedCornerShape(12.dp),
        modifier = modifier.height(128.dp),
        colors = CardDefaults.cardColors(containerColor = Color.White)
    ) {
        Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.SpaceBetween) {
            Text(label, fontSize = 12.sp, color = tint, fontWeight = FontWeight.Medium)
            Text(count, fontSize = 28.sp, fontWeight = FontWeight.Bold, color = Color(0xFF181C20))
            Text(subtitle, fontSize = 12.sp, color = Color(0xFF414754))
        }
    }
}

@Composable
fun ShortcutButton(title: String, icon: androidx.compose.ui.graphics.vector.ImageVector, onClick: () -> Unit) {
    Button(
        onClick = onClick,
        colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFEBEEF4)),
        modifier = Modifier.padding(4.dp)
    ) {
        Icon(imageVector = icon, contentDescription = null, tint = Color(0xFF005BBF))
        Spacer(modifier = Modifier.width(4.dp))
        Text(title, color = Color(0xFF181C20), fontSize = 12.sp)
    }
}

@Composable
fun NotificationItem(title: String, desc: String, time: String, borderCol: Color) {
    Card(
        colors = CardDefaults.cardColors(containerColor = Color.White),
        shape = RoundedCornerShape(12.dp),
        modifier = Modifier.fillMaxWidth().padding(vertical = 4.dp)
    ) {
        Column(modifier = Modifier.padding(16.dp)) {
            Text(title, fontWeight = FontWeight.Bold, color = borderCol)
            Text(desc, fontSize = 14.sp)
            Spacer(modifier = Modifier.height(4.dp))
            Text(time, fontSize = 11.sp, color = Color.Gray)
        }
    }
}
