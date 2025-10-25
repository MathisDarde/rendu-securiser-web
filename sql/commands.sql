-- 1. Créer la table users
create table users (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  email text unique not null,
  password text not null,
  created_at timestamp default now()
);

-- 2. Créer la table roles
create table if not exists roles (
  id uuid primary key default uuid_generate_v4(),
  name text unique not null,
  can_post_login boolean not null default false,
  can_get_my_user boolean not null default false,
  can_get_users boolean not null default false
);

-- 3. Ajouter clé étrangère role_id à users
alter table users
add column role_id uuid references roles(id);

-- 4. insertion des rôles
insert into roles (name, can_post_login, can_get_my_user, can_get_users) values
('ADMIN', true, true, true),
('USER', true, true, false),
('BAN', false, false, false)
on conflict (name) do nothing;

alter table roles
add column can_post_products boolean not null default false;

update roles set can_post_products = true where name = 'ADMIN';
update roles set can_post_products = false where name in ('USER', 'BAN');

create table if not exists products (
  id uuid primary key default uuid_generate_v4(),
  shopify_id text not null,
  created_by uuid references users(id) on delete cascade,
  sales_count int default 0,
  created_at timestamp default now()
);

create table if not exists api_keys (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references users(id) on delete cascade,
  name text not null, -- nom choisi par l'utilisateur
  key text unique not null, -- la clé générée
  created_at timestamp default now()
);

INSERT INTO roles (name, can_post_products, can_get_my_user, can_get_users)
VALUES ('PREMIUM', true, true, true);

ALTER TABLE roles ADD COLUMN can_get_bestsellers boolean DEFAULT false;
UPDATE roles SET can_get_bestsellers = true WHERE name = 'PREMIUM';

ALTER TABLE roles ADD COLUMN is_premium boolean DEFAULT false;
