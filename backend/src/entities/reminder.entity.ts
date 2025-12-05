import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

// Entity ánh xạ với bảng "reminders" trong SQLite thông qua TypeORM
@Entity({ name: "reminders" })
export class Reminder {
  @PrimaryGeneratedColumn()
  id!: number;

  // Tên sự kiện/công việc cần nhắc
  @Column({ type: "text", nullable: false, length: 500 })
  event!: string;

  // Thời gian bắt đầu sự kiện (định dạng ISO string, không kèm múi giờ)
  @Column({ type: "text", nullable: false, length: 50 })
  start_time!: string;

  // Thời gian kết thúc sự kiện (có thể null nếu không xác định)
  @Column({ type: "text", nullable: true, length: 50 })
  end_time!: string | null;

  // Địa điểm diễn ra sự kiện (có thể để trống)
  @Column({ type: "text", nullable: true, length: 255 })
  location!: string;

  // Số phút nhắc trước so với start_time, mặc định 5 phút
  @Column({ type: "integer", default: 5 })
  reminder_minutes!: number;

  // Cờ đánh dấu sự kiện này đã được gửi thông báo hay chưa (tránh gửi trùng)
  @Column({ type: "boolean", default: false })
  is_notified!: boolean;
}
