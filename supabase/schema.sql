-- BOOKLINE DATABASE — jalankan seluruh file ini di Supabase SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  role text not null default 'customer' check (role in ('customer','admin')),
  created_at timestamptz not null default now()
);

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  description text,
  created_at timestamptz not null default now()
);

create table if not exists public.books (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.categories(id) on delete set null,
  title text not null,
  author text,
  publisher text,
  isbn text,
  published_year integer,
  description text,
  price numeric(12,2) not null default 0 check (price >= 0),
  stock integer not null default 0 check (stock >= 0),
  cover_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete restrict,
  customer_name text not null,
  phone text not null,
  shipping_address text not null,
  city text not null,
  postal_code text,
  payment_method text not null check (payment_method in ('transfer','cod')),
  payment_proof_path text,
  payment_status text not null default 'waiting_verification' check (payment_status in ('waiting_verification','paid','unpaid','rejected')),
  status text not null default 'pending' check (status in ('pending','processing','shipped','completed','cancelled')),
  notes text,
  total_amount numeric(12,2) not null default 0 check (total_amount >= 0),
  created_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  book_id uuid references public.books(id) on delete set null,
  book_title text not null,
  unit_price numeric(12,2) not null check (unit_price >= 0),
  quantity integer not null check (quantity > 0),
  subtotal numeric(12,2) not null check (subtotal >= 0)
);

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  book_id uuid not null references public.books(id) on delete cascade,
  rating integer not null check (rating between 1 and 5),
  comment text not null check (char_length(comment) between 3 and 1000),
  is_approved boolean not null default false,
  created_at timestamptz not null default now(),
  unique(user_id, book_id)
);

create index if not exists books_category_idx on public.books(category_id);
create index if not exists orders_user_idx on public.orders(user_id, created_at desc);
create index if not exists order_items_order_idx on public.order_items(order_id);
create index if not exists reviews_book_idx on public.reviews(book_id);

-- Buat profil otomatis ketika pengguna mendaftar.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email,'@',1)))
  on conflict (id) do nothing;
  return new;
end;
$$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

-- Mencegah pelanggan menaikkan role dirinya sendiri melalui API.
create or replace function public.protect_profile_role()
returns trigger language plpgsql as $$
begin
  if auth.uid() is not null and old.role is distinct from new.role and not public.is_admin() then
    raise exception 'Role cannot be changed by the account owner.';
  end if;
  return new;
end;
$$;
drop trigger if exists protect_profile_role_trigger on public.profiles;
create trigger protect_profile_role_trigger before update on public.profiles
for each row execute procedure public.protect_profile_role();

-- Kurangi stok saat item pesanan dibuat. Jika stok tidak cukup, insert item ditolak.
create or replace function public.decrease_book_stock()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.book_id is not null then
    update public.books set stock = stock - new.quantity, updated_at = now()
    where id = new.book_id and stock >= new.quantity;
    if not found then raise exception 'Stok buku tidak mencukupi untuk %', new.book_title; end if;
  end if;
  return new;
end;
$$;
drop trigger if exists decrease_stock_after_order_item on public.order_items;
create trigger decrease_stock_after_order_item before insert on public.order_items
for each row execute procedure public.decrease_book_stock();

alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.books enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.reviews enable row level security;

-- Profiles
 drop policy if exists "Profiles readable by owner or admin" on public.profiles;
create policy "Profiles readable by owner or admin" on public.profiles for select using (id = auth.uid() or public.is_admin());
drop policy if exists "Profiles update own non-role fields" on public.profiles;
create policy "Profiles update own non-role fields" on public.profiles for update using (id = auth.uid() or public.is_admin()) with check (id = auth.uid() or public.is_admin());

-- Categories
 drop policy if exists "Categories public read" on public.categories;
create policy "Categories public read" on public.categories for select using (true);
drop policy if exists "Categories admin manage" on public.categories;
create policy "Categories admin manage" on public.categories for all using (public.is_admin()) with check (public.is_admin());

-- Books
 drop policy if exists "Active books public read" on public.books;
create policy "Active books public read" on public.books for select using (is_active = true or public.is_admin());
drop policy if exists "Books admin manage" on public.books;
create policy "Books admin manage" on public.books for all using (public.is_admin()) with check (public.is_admin());

-- Orders
 drop policy if exists "Customers read own orders" on public.orders;
create policy "Customers read own orders" on public.orders for select using (user_id = auth.uid() or public.is_admin());
-- Orders
drop policy if exists "Customers read own orders" on public.orders;
create policy "Customers read own orders"
on public.orders
for select
using (user_id = auth.uid() or public.is_admin());

drop policy if exists "Customers create own orders" on public.orders;
create policy "Customers create own orders"
on public.orders
for insert
with check (
  user_id = auth.uid()
  AND status = 'pending'
  AND (
    (payment_method = 'transfer'
      AND payment_status = 'waiting_verification')
    OR
    (payment_method = 'cod'
      AND payment_status = 'unpaid')
  )
);

drop policy if exists "Admin update orders" on public.orders;
create policy "Admin update orders"
on public.orders
for update
using (public.is_admin())
with check (public.is_admin());
drop policy if exists "Admin update orders" on public.orders;
create policy "Admin update orders" on public.orders for update using (public.is_admin()) with check (public.is_admin());

-- Order items
 drop policy if exists "Read own order items" on public.order_items;
create policy "Read own order items" on public.order_items for select using (
  exists (select 1 from public.orders o where o.id = order_id and (o.user_id = auth.uid() or public.is_admin()))
);
drop policy if exists "Insert own pending order items" on public.order_items;
create policy "Insert own pending order items" on public.order_items for insert with check (
  exists (select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid() and o.status = 'pending')
);

-- Reviews
 drop policy if exists "Read approved or own reviews" on public.reviews;
create policy "Read approved or own reviews" on public.reviews for select using (is_approved = true or user_id = auth.uid() or public.is_admin());
drop policy if exists "Customers review purchased books" on public.reviews;
create policy "Customers review purchased books" on public.reviews for insert with check (
  user_id = auth.uid() and exists (
    select 1 from public.order_items oi join public.orders o on o.id = oi.order_id
    where oi.book_id = public.reviews.book_id and o.user_id = auth.uid() and o.status = 'completed'
  )
);
drop policy if exists "Admin moderate reviews" on public.reviews;
create policy "Admin moderate reviews" on public.reviews for update using (public.is_admin()) with check (public.is_admin());

-- Storage buckets. Sampul buku public; bukti transfer private.
insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('book-covers','book-covers',true,5242880,array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;
insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('payment-proofs','payment-proofs',false,5242880,array['image/jpeg','image/png','image/webp','application/pdf'])
on conflict (id) do nothing;

drop policy if exists "Book covers public view" on storage.objects;
create policy "Book covers public view" on storage.objects for select using (bucket_id = 'book-covers');
drop policy if exists "Admins upload book covers" on storage.objects;
create policy "Admins upload book covers" on storage.objects for insert with check (bucket_id = 'book-covers' and public.is_admin());
drop policy if exists "Admins update book covers" on storage.objects;
create policy "Admins update book covers" on storage.objects for update using (bucket_id = 'book-covers' and public.is_admin()) with check (bucket_id = 'book-covers' and public.is_admin());
drop policy if exists "Admins delete book covers" on storage.objects;
create policy "Admins delete book covers" on storage.objects for delete using (bucket_id = 'book-covers' and public.is_admin());
drop policy if exists "Users upload own payment proof" on storage.objects;
create policy "Users upload own payment proof" on storage.objects for insert with check (bucket_id = 'payment-proofs' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "Users and admins read payment proof" on storage.objects;
create policy "Users and admins read payment proof" on storage.objects for select using (bucket_id = 'payment-proofs' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));

-- Kategori awal
insert into public.categories(name,description) values
('Fiksi','Novel, cerpen, dan karya sastra.'),
('Pengembangan Diri','Buku untuk pertumbuhan personal.'),
('Bisnis','Bisnis, keuangan, dan kewirausahaan.'),
('Pendidikan','Referensi dan buku pembelajaran.'),
('Sejarah','Sejarah dan biografi.'),
('Komik','Komik dan graphic novel.')
on conflict (name) do nothing;

-- Setelah membuat akun admin lewat halaman Register, jalankan:
-- update public.profiles set role = 'admin' where id = 'UUID_USER_ADMIN';
