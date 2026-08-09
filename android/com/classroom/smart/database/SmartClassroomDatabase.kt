package com.classroom.smart.database

import android.content.Context
import androidx.room.Database
import androidx.room.Room
import androidx.room.RoomDatabase
import androidx.sqlite.db.SupportSQLiteDatabase
import com.classroom.smart.model.User
import com.classroom.smart.model.RoomEntity
import com.classroom.smart.model.BookingEntity
import com.classroom.smart.model.IssueReportEntity
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch

@Database(
    entities = [User::class, RoomEntity::class, BookingEntity::class, IssueReportEntity::class],
    version = 1,
    exportSchema = false
)
abstract class SmartClassroomDatabase : RoomDatabase() {

    abstract fun roomDao(): RoomDao

    companion object {
        @Volatile
        private var INSTANCE: SmartClassroomDatabase? = null

        fun getDatabase(context: Context, scope: CoroutineScope): SmartClassroomDatabase {
            return INSTANCE ?: synchronized(this) {
                val instance = Room.databaseBuilder(
                    context.applicationContext,
                    SmartClassroomDatabase::class.java,
                    "smart_classroom_db"
                )
                .addCallback(DatabaseCallback(scope))
                .build()
                INSTANCE = instance
                instance
            }
        }
    }

    private class DatabaseCallback(
        private val scope: CoroutineScope
    ) : RoomDatabase.Callback() {
        override fun onCreate(db: SupportSQLiteDatabase) {
            super.onCreate(db)
            INSTANCE?.let { database ->
                scope.launch(Dispatchers.IO) {
                    populateDatabase(database.roomDao())
                }
            }
        }

        suspend fun populateDatabase(dao: RoomDao) {
            val sampleRooms = listOf(
                RoomEntity("1", "A1-301", "Tòa A", 3, 40, "Trống", "Microphone, Máy chiếu, Wi-Fi 6"),
                RoomEntity("2", "A1-302", "Tòa A", 3, 50, "Đang sử dụng", "Smart TV, Wi-Fi 6, Loa"),
                RoomEntity("3", "A1-303", "Tòa A", 3, 60, "Bảo trì", "Bảng tương tác, Wi-Fi 6", "18:00"),
                RoomEntity("4", "B2-204", "Tòa B", 2, 120, "Đang sử dụng", "Projector, Audio, Wi-Fi 6"),
                RoomEntity("5", "C3-301", "Tòa C", 3, 30, "Bảo trì", "Airlight, AC", "Ngày mai"),
                RoomEntity("6", "A4-402", "Tòa A", 4, 60, "Trống", "Smart TV, Wi-Fi 6")
            )
            dao.insertRooms(sampleRooms)

            val sampleBookings = listOf(
                BookingEntity(
                    roomCode = "A1-301",
                    date = "2026-06-14",
                    timeSlot = "Tiết 1 - Tiết 3",
                    startTime = "07:30",
                    endTime = "10:00",
                    purpose = "Học nhóm môn Hệ quản trị CSDL",
                    studentName = "Nguyễn Văn A",
                    studentId = "SV2024001",
                    headcount = 35
                )
            )
            for (booking in sampleBookings) {
                dao.insertBooking(booking)
            }
        }
    }
}
