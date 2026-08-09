package com.classroom.smart.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.classroom.smart.database.RoomDao
import com.classroom.smart.model.BookingEntity
import com.classroom.smart.model.IssueReportEntity
import com.classroom.smart.model.RoomEntity
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch

class ClassroomViewModel(private val dao: RoomDao) : ViewModel() {

    val allRooms: StateFlow<List<RoomEntity>> = dao.getAllRoomsFlow()
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    val allBookings: StateFlow<List<BookingEntity>> = dao.getAllBookingsFlow()
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    val allIssues: StateFlow<List<IssueReportEntity>> = dao.getAllIssuesFlow()
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    val totalRoomCount: StateFlow<Int> = dao.getRoomCount()
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), 0)

    val availableRoomCount: StateFlow<Int> = dao.getAvailableCount()
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), 0)

    fun registerBooking(
        roomCode: String,
        date: String,
        timeSlot: String,
        startTime: String,
        endTime: String,
        purpose: String,
        studentName: String,
        studentId: String,
        headcount: Int,
        onSuccess: () -> Unit
    ) {
        viewModelScope.launch {
            val booking = BookingEntity(
                roomCode = roomCode,
                date = date,
                timeSlot = timeSlot,
                startTime = startTime,
                endTime = endTime,
                purpose = purpose,
                studentName = studentName,
                studentId = studentId,
                headcount = headcount
            )
            val result = dao.insertBooking(booking)
            if (result > 0) {
                allRooms.value.find { it.code == roomCode }?.let { room ->
                    dao.updateRoom(room.copy(status = "Đang sử dụng"))
                }
                onSuccess()
            }
        }
    }

    fun submitIssueReport(
        building: String,
        roomCode: String,
        type: String,
        priority: String,
        description: String,
        onSuccess: () -> Unit
    ) {
        viewModelScope.launch {
            val issue = IssueReportEntity(
                building = building,
                roomCode = roomCode,
                type = type,
                priority = priority,
                description = description
            )
            val result = dao.insertIssue(issue)
            if (result > 0) {
                allRooms.value.find { it.code == roomCode }?.let { room ->
                    dao.updateRoom(room.copy(status = "Bảo trì", expectedCompletion = "Đang xử lý"))
                }
                onSuccess()
            }
        }
    }
}
