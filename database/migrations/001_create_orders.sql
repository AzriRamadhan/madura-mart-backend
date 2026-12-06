CREATE TABLE IF NOT EXISTS pesanan (
  id_pesanan INT UNSIGNED NOT NULL AUTO_INCREMENT,
  id_user INT UNSIGNED NOT NULL,
  nomor_hp VARCHAR(20) NOT NULL,
  alamat_pengiriman VARCHAR(500) NOT NULL,
  metode_pembayaran VARCHAR(30) NOT NULL,
  status ENUM('Menunggu', 'Diproses', 'Selesai', 'Dibatalkan') NOT NULL DEFAULT 'Menunggu',
  total_harga DECIMAL(16, 2) UNSIGNED NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id_pesanan),
  KEY idx_pesanan_user_created (id_user, created_at),
  KEY idx_pesanan_status_created (status, created_at),
  CONSTRAINT fk_pesanan_user
    FOREIGN KEY (id_user) REFERENCES users (id_user)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS detail_pesanan (
  id_detail INT UNSIGNED NOT NULL AUTO_INCREMENT,
  id_pesanan INT UNSIGNED NOT NULL,
  id_produk INT UNSIGNED NULL,
  nama_produk VARCHAR(150) NOT NULL,
  harga_satuan DECIMAL(12, 2) UNSIGNED NOT NULL,
  jumlah INT UNSIGNED NOT NULL,
  subtotal DECIMAL(14, 2) UNSIGNED NOT NULL,
  PRIMARY KEY (id_detail),
  KEY idx_detail_pesanan (id_pesanan),
  KEY idx_detail_produk (id_produk),
  CONSTRAINT fk_detail_pesanan
    FOREIGN KEY (id_pesanan) REFERENCES pesanan (id_pesanan)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT fk_detail_produk
    FOREIGN KEY (id_produk) REFERENCES produk (id_produk)
    ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB;
