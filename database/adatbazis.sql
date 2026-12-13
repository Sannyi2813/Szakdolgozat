CREATE DATABASE IF NOT EXISTS adatbazis
CHARACTER SET utf8mb4 COLLATE utf8mb4_hungarian_ci;

USE adatbazis;


CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role INT DEFAULT 0
);


CREATE TABLE recipes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT,
  title VARCHAR(100) NOT NULL,
  description TEXT,
  ingredients TEXT NOT NULL,
  instructions TEXT NOT NULL,
  prep_time INT,
  category VARCHAR(50),
  image VARCHAR(255),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

INSERT INTO recipes (title, description, ingredients, instructions, prep_time, category) VALUES
('Gulyásleves', 'Igazi magyar leves, hideg napokra tökéletes.', 'marhahús, vöröshagyma, pirospaprika, burgonya, sárgarépa', 'A hagymát megpirítjuk, hozzáadjuk a húst és a paprikát, felöntjük vízzel. Ha a hús majdnem puha, mehet bele a krumpli és a répa.', 120, 'leves'),
('Palacsinta', 'Gyors és egyszerű, lekvárral vagy kakaóval is jó.', 'liszt, tojás, tej, só', 'Mindent összekeverünk, kicsit pihentetjük, majd serpenyőben kisütjük.', 40, 'desszert'),
('Rántott csirke', 'A klasszikus vasárnapi ebéd.', 'csirkemell, liszt, tojás, zsemlemorzsa, olaj', 'A húst kiklopfoljuk, besózzuk, bepanírozzuk és olajban kisütjük.', 45, 'főétel');