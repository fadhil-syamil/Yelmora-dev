# Project Rules — Yuudeel.id

## Environment Variables

- Supabase URL env var: `NEXT_PUBLIC_SUPABASE_URL`
- Supabase key env var: `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` ← ini setara dengan anon key; **jangan pakai nama lain** (bukan `NEXT_PUBLIC_SUPABASE_ANON_KEY`, bukan `SUPABASE_KEY`, dll.)
- Jangan pernah ubah isi `.env.local`.
- Gunakan nama variabel ini secara konsisten di seluruh kode (`src/`), schema SQL, dan dokumentasi (README, dll.).

Contoh penggunaan yang benar:
```ts
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
)
```
