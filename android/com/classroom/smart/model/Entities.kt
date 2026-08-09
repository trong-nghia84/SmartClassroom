package com.classroom.smart.model

import androidx.room.Entity
import androidx.room.PrimaryKey

@Entity(tableName = "users")
data class User(
    @PrimaryKey val studentId: String,
    val fullName: String,
    val email: String,
    val avatarUrl: String? = null
)

@Entity(tableName = "rooms")
data class RoomEntity(
    @PrimaryKey val id: String,
    val code: String,
    val building: String,
    val floor: Int,
    val capacity: Int,
    val status: String, // "Trống", "Đang sử dụng", "Bảo trì"
    val amenities: String, // Comma-separated list e.g., "Smart TV, Wi-Fi 6, Camera"
    val expectedCompletion: String? = null
)

@Entity(tableName = "bookings")
data class BookingEntity(
    @PrimaryKey(autoGenerate = true) val id: Long = 0,
    val roomCode: String,
    val date: String, // YYYY-MM-DD
    val timeSlot: String, // e.g. "Tiết 1 - Tiết 3"
    val startTime: String, // "07:30"
    val endTime: String, // "10:00"
    val purpose: String,
    val studentName: String,
    val studentId: String,
    val headcount: Int
)

@Entity(tableName = "issues")
data class IssueReportEntity(
    @PrimaryKey(autoGenerate = true) val id: Long = 0,
    val building: String,
    val roomCode: String,
    val type: String, // e.g. "Máy điều hòa", "Máy chiếu"
    val priority: String, // "Thấp", "Trung bình", "Cao"
    val description: String,
    val timestamp: Long = System.currentTimeMillis()
)
