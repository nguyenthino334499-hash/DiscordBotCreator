# Discord Roblox Whitelist Bot

Bot Discord tự động xác minh mua gamepass Roblox, gửi file model và quản lý whitelist.

## Tính năng

- ✅ Xác minh người dùng đã mua gamepass Roblox  
- 📦 Tự động gửi file model qua Discord DM
- 🏷️ Tự động gán role Discord cho người mua
- 👥 Cho phép người mua whitelist tối đa 2 người khác
- 📊 Thống kê và quản lý admin

## Commands

### Cho người dùng

- `/verify <roblox_username>` - Xác minh đã mua gamepass
- `/whitelist add <@user>` - Thêm người dùng vào whitelist (tối đa 2 người)
- `/whitelist remove <@user>` - Xóa người dùng khỏi whitelist
- `/whitelist list` - Xem danh sách whitelist của bạn

### Cho Admin

- `/setup` - Cấu hình bot (gamepass ID, role, file model)
  - `gamepass_id`: Roblox Gamepass ID
  - `purchase_role`: Role sẽ được gán cho người mua
  - `model_file_url` (optional): Link tải file model
  - `max_whitelist_slots` (optional): Số slots whitelist (mặc định: 2)
  
- `/stats` - Xem thống kê bot

## Cài đặt

### 1. Tạo Discord Bot

1. Truy cập [Discord Developer Portal](https://discord.com/developers/applications)
2. Tạo New Application
3. Vào tab "Bot" và tạo bot
4. Copy **Token** của bot
5. Bật các **Privileged Gateway Intents**:
   - Server Members Intent
   - Message Content Intent (nếu cần)
6. Vào tab "OAuth2" > "URL Generator"
7. Chọn scopes:
   - `bot`
   - `applications.commands`
8. Chọn bot permissions:
   - Send Messages
   - Manage Roles
   - Read Message History
9. Copy URL và invite bot vào server của bạn

### 2. Cấu hình Environment Variables

Tạo file `.env` hoặc set các biến môi trường sau:

```env
# Discord Bot Configuration (BẮT BUỘC)
DISCORD_BOT_TOKEN=your_bot_token_here
DISCORD_CLIENT_ID=your_client_id_here

# Optional - Dùng cho development để đăng ký commands nhanh hơn
DISCORD_GUILD_ID=your_guild_id_here

# Database (tự động tạo bởi Replit)
DATABASE_URL=postgresql://...
```

### 3. Lấy Discord Client ID

1. Vào [Discord Developer Portal](https://discord.com/developers/applications)
2. Chọn application của bạn
3. Copy **Application ID** (đây chính là Client ID)

### 4. Lấy Guild ID (Optional - cho development)

1. Bật Developer Mode trong Discord (User Settings > Advanced > Developer Mode)
2. Right-click vào server của bạn và chọn "Copy ID"

### 5. Chạy Bot

```bash
npm install
npm run dev
```

Bot sẽ tự động:
- Đăng ký slash commands
- Kết nối với Discord
- Khởi động server trên port 5000

### 6. Setup Bot trong Discord

Sau khi bot online, sử dụng command `/setup` trong Discord server:

```
/setup 
  gamepass_id: 123456789
  purchase_role: @Purchased
  model_file_url: https://example.com/model.rbxm
  max_whitelist_slots: 2
```

## Workflow

1. **Admin setup bot** với gamepass ID và role
2. **Người dùng mua gamepass** trên Roblox
3. **Người dùng chạy** `/verify <roblox_username>` trong Discord
4. **Bot xác minh** qua Roblox API
5. **Bot tự động**:
   - Gán role cho người dùng
   - Gửi file model qua DM
   - Cho phép whitelist 2 người khác

## Cấu trúc Database

- **purchases** - Lưu thông tin người mua gamepass
- **whitelists** - Lưu danh sách người được whitelist
- **bot_config** - Cấu hình bot cho mỗi server

## Tech Stack

- Node.js + TypeScript
- Discord.js v14
- PostgreSQL
- Express.js (cho web server)
- Axios (cho Roblox API)

## Troubleshooting

### Bot không online?
- Kiểm tra `DISCORD_BOT_TOKEN` đã đúng chưa
- Kiểm tra bot đã được invite vào server chưa

### Commands không hiện?
- Chờ 1-5 phút để Discord đăng ký commands
- Hoặc set `DISCORD_GUILD_ID` để đăng ký guild-specific commands (nhanh hơn)
- Kick và invite lại bot

### Verify không hoạt động?
- Kiểm tra gamepass ID có đúng không
- Đảm bảo người dùng đã thực sự mua gamepass trên Roblox
- Roblox API có thể có delay

### File model không gửi được?
- Kiểm tra bot có quyền gửi DM không
- Đảm bảo user bật nhận DM từ server members
- File URL phải là direct download link

## Lưu ý

- Bot sử dụng in-memory storage mặc định (dữ liệu mất khi restart)
- Có thể chuyển sang PostgreSQL để lưu trữ lâu dài
- Roblox API có rate limits, tránh spam verify

## License

MIT
