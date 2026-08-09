package com.example.btl_cuoiky.database

import androidx.room.*
import com.example.btl_cuoiky.model.UserEntity
import com.example.btl_cuoiky.model.RoomEntity
import com.example.btl_cuoiky.model.BookingEntity
import com.example.btl_cuoiky.model.IssueReportEntity
import kotlinx.coroutines.flow.Flow

/**
 * Lớp thiết lập các câu lệnh truy vấn dữ liệu (DAO) cho Room Database
 */
@Dao
interface RoomDao {
    
    // TRUY VẤN FILE NGƯỜI DÙNG
    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertUser(user: UserEntity)

    @Query("SELECT * FROM users WHERE studentId = :id LIMIT 1")
    suspend fun getUserById(id: String): UserEntity?

    // TRUY VẤN FILE PHÒNG HỌC (ROOMS)
    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertRooms(rooms: List<RoomEntity>)

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertRoom(room: RoomEntity): Long

    @Delete
    suspend fun deleteRoom(room: RoomEntity): Int

    @Query("SELECT * FROM rooms")
    fun getAllRoomsFlow(): Flow<List<RoomEntity>>

    @Query("SELECT COUNT(*) FROM rooms")
    fun getRoomCount(): Flow<Int>

    @Query("SELECT COUNT(*) FROM rooms WHERE status = 'Trống'")
    fun getAvailableCount(): Flow<Int>

    @Update
    suspend fun updateRoom(room: RoomEntity)

    // TRUY VẤN LỊCH ĐẶT PHÒNG (BOOKINGS)
    @Insert(onConflict = OnConflictStrategy.IGNORE)
    suspend fun insertBooking(booking: BookingEntity): Long

    @Query("SELECT * FROM bookings ORDER BY date DESC")
    fun getAllBookingsFlow(): Flow<List<BookingEntity>>

    // TRUY VẤN SỰ CỐ (ISSUES)
    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertIssue(issue: IssueReportEntity): Long
}
