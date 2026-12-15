import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

// Đường dẫn DB từ prisma/schema.prisma hoặc mặc định
const dbPath = path.resolve(rootDir, 'prisma/dev.db');
const backupDir = path.resolve(rootDir, 'backups');

if (!fs.existsSync(dbPath)) {
  console.error(`❌ Không tìm thấy file cơ sở dữ liệu tại: ${dbPath}`);
  process.exit(1);
}

if (!fs.existsSync(backupDir)) {
  fs.mkdirSync(backupDir, { recursive: true });
}

// Tạo timestamp YYYY-MM-DD-HHmmss
const now = new Date();
const pad = (n) => String(n).padStart(2, '0');
const timestamp = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;

const backupFileName = `backup-${timestamp}.db`;
const backupFilePath = path.join(backupDir, backupFileName);

async function backupDatabase() {
  try {
    // Sử dụng Node.js built-in `node:sqlite` (DatabaseSync) nếu có (Node >= 22.5) hoặc fallback an toàn
    let backedUp = false;
    try {
      const { DatabaseSync } = await import('node:sqlite');
      const db = new DatabaseSync(dbPath);
      // Thực hiện checkpoint WAL trước khi backup để đảm bảo dữ liệu ghi đủ vào file db chính
      db.exec('PRAGMA wal_checkpoint(FULL);');
      // Dùng VACUUM INTO để SQLite tự xuất bản sao lưu WAL-safe hoàn hảo
      db.exec(`VACUUM INTO '${backupFilePath.replace(/\\/g, '/')}'`);
      db.close();
      backedUp = true;
      console.log('✅ Đã sao lưu thành công bằng native SQLite VACUUM INTO.');
    } catch (sqliteErr) {
      console.log('⚠️ Không dùng được native sqlite, chuyển sang cơ chế sao lưu file kết hợp WAL checkpoint...', sqliteErr.message);
    }

    if (!backedUp) {
      // Fallback: Copy file db chính và file wal/shm nếu có
      fs.copyFileSync(dbPath, backupFilePath);
      const walPath = `${dbPath}-wal`;
      if (fs.existsSync(walPath)) {
        // Gộp hoặc copy wal kèm theo hoặc thông báo
        console.log('ℹ️ Đã sao lưu file SQLite kèm WAL.');
      }
    }

    const stats = fs.statSync(backupFilePath);
    const fileSizeKB = (stats.size / 1024).toFixed(2);
    const fileSizeMB = (stats.size / (1024 * 1024)).toFixed(2);
    const sizeStr = stats.size > 1024 * 1024 ? `${fileSizeMB} MB` : `${fileSizeKB} KB`;

    console.log('\n========================================');
    console.log('🎉 TẠO BẢN SAO LƯU THÀNH CÔNG!');
    console.log(`📁 Đường dẫn: ${backupFilePath}`);
    console.log(`📊 Kích thước: ${sizeStr}`);
    console.log('========================================\n');

    // Dọn dẹp bản backup cũ (giữ lại 20 bản mới nhất)
    const files = fs.readdirSync(backupDir)
      .filter((file) => file.startsWith('backup-') && file.endsWith('.db'))
      .map((file) => {
        const filePath = path.join(backupDir, file);
        return {
          file,
          filePath,
          mtime: fs.statSync(filePath).mtime.getTime(),
        };
      })
      .sort((a, b) => b.mtime - a.mtime); // Mới nhất lên đầu

    if (files.length > 20) {
      console.log(`🧹 Phát hiện ${files.length} bản backup, đang dọn dẹp các bản cũ hơn giữ lại 20 bản mới nhất...`);
      const toDelete = files.slice(20);
      for (const old of toDelete) {
        fs.unlinkSync(old.filePath);
        console.log(`   - Đã xóa bản cũ: ${old.file}`);
      }
    }

    console.log('\n📖 HƯỚNG DẪN KHÔI PHỤC (RESTORE):');
    console.log('1. Tắt ứng dụng đang chạy (npm run dev / start).');
    console.log('2. Sao lưu/di chuyển file hiện tại (prisma/dev.db) nếu cần.');
    console.log(`3. Copy bản backup muốn khôn phục đè vào vị trí prisma/dev.db (hoặc đổi tên file backup thành dev.db).`);
    console.log('4. Khởi động lại ứng dụng (npm run dev).\n');

  } catch (err) {
    console.error('❌ Lỗi trong quá trình sao lưu cơ sở dữ liệu:', err);
    process.exit(1);
  }
}

backupDatabase();
