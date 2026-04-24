# nam-nung

Script tạo thư mục trên Google Drive bằng Google Drive API.

## Cài đặt

```bash
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
```

## Xác thực (chọn 1 trong 2)

### A. OAuth (người dùng cá nhân — tạo folder vào My Drive của bạn)

1. Mở [Google Cloud Console](https://console.cloud.google.com/) → tạo/chọn project.
2. Bật **Google Drive API** cho project.
3. Vào **APIs & Services → Credentials → Create Credentials → OAuth client ID**.
   - Application type: **Desktop app**.
4. Tải file JSON về, đổi tên thành `credentials.json`, đặt cạnh script.
5. Lần chạy đầu tiên sẽ mở trình duyệt để đăng nhập; token sẽ được lưu vào `token.json` cho các lần sau.

### B. Service Account (chạy tự động, không cần tương tác người dùng)

1. Trong Google Cloud Console: **IAM & Admin → Service Accounts → Create**.
2. Tạo **Key** (JSON) cho service account, lưu thành `service_account.json`.
3. **Quan trọng**: service account có Drive riêng. Để tạo folder trong My Drive của bạn, hãy:
   - Tạo sẵn một folder trong Drive của bạn,
   - **Share** folder đó với email của service account (quyền Editor),
   - Lấy ID của folder (phần cuối URL), truyền qua `--parent <ID>` khi chạy script.

## Sử dụng

```bash
# Tạo folder "trung tâm dữ liệu" ở My Drive root (OAuth)
python create_drive_folder.py "trung tâm dữ liệu"

# Tạo trong một folder cha cụ thể
python create_drive_folder.py "trung tâm dữ liệu" --parent 1a2B3cD4eF5gH6iJ7kL8

# Bỏ qua nếu folder cùng tên đã tồn tại
python create_drive_folder.py "trung tâm dữ liệu" --skip-existing

# Dùng Service Account
python create_drive_folder.py "trung tâm dữ liệu" \
    --auth service --key service_account.json \
    --parent 1a2B3cD4eF5gH6iJ7kL8
```

Script in ra `id` và `link` của folder vừa tạo.

## Lưu ý bảo mật

`credentials.json`, `token.json`, `service_account.json` **KHÔNG được commit** (đã có trong `.gitignore`). Nếu lộ, thu hồi ngay trong Google Cloud Console.
