# Audit Accounts — Career Café

Akun demo yang disediakan oleh `php artisan db:seed`. Semua akun menggunakan password yang sama: nilai dari `SEED_PASSWORD` di `.env` (default: `password123`).

| Role | Email | Password (env) | Catatan |
|------|-------|----------------|---------|
| Admin | `admin@careercafe.test` | `SEED_PASSWORD` | Akses panel admin lengkap |
| Mentor | `rian.pratama@careercafe.test` | `SEED_PASSWORD` | Senior Fullstack Engineer |
| Mentor | `putu.ayu@careercafe.test` | `SEED_PASSWORD` | Lead UI/UX Designer |
| Mentor | `gede.hendra@careercafe.test` | `SEED_PASSWORD` | Product Manager |
| Mentor | `komang.sinta@careercafe.test` | `SEED_PASSWORD` | Digital Marketing Specialist |
| Mentee | `trioriawan@example.com` | `SEED_PASSWORD` | Demo mentee utama |
| Mentee (applicant) | `mentee@careercafe.test` | `SEED_PASSWORD` | Calon mentor (pending) |

## Cara login manual (session cookie)

```bash
# 1. Ambil CSRF cookie
curl -c cookies.txt -X GET http://localhost:8000/sanctum/csrf-cookie

# 2. Login
curl -b cookies.txt -c cookies.txt -X POST http://localhost:8000/api/v1/login \
  -H "Content-Type: application/json" \
  -d '{"email":"trioriawan@example.com","password":"password123"}'

# 3. Akses endpoint terlindungi
curl -b cookies.txt http://localhost:8000/api/v1/me
```

## Endpoint admin yang bisa diuji

- `GET /api/v1/admin/mentees`
- `GET /api/v1/admin/mentor-applications`
- `GET /api/v1/admin/sessions`
- `GET /api/v1/admin/reports`