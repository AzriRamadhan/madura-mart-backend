const assert = require('node:assert/strict');
const test = require('node:test');
const db = require('../src/config/db');
const PesananModel = require('../src/models/pesanan.model');

function mockConnection(t, execute) {
  const originalGetConnection = db.getConnection;
  const calls = { commits: 0, rollbacks: 0, releases: 0 };
  db.getConnection = async () => ({
    beginTransaction: async () => {},
    execute,
    commit: async () => {
      calls.commits++;
    },
    rollback: async () => {
      calls.rollbacks++;
    },
    release: () => {
      calls.releases++;
    },
  });
  t.after(() => {
    db.getConnection = originalGetConnection;
  });
  return calls;
}

test('creating an order snapshots prices and reserves stock atomically', async (t) => {
  const inventory = new Map([
    [2, { id_produk: 2, nama_produk: 'Kopi', harga: 1250.25, stok: 5 }],
    [5, { id_produk: 5, nama_produk: 'Teh', harga: 3000, stok: 3 }],
  ]);
  const insertedItems = [];
  let orderTotal;
  const calls = mockConnection(t, async (sql, values) => {
    if (sql.includes('FROM produk WHERE id_produk IN')) {
      return [[...inventory.values()], []];
    }
    if (sql.includes('INSERT INTO pesanan')) {
      orderTotal = values[4];
      return [{ insertId: 41 }, []];
    }
    if (sql.includes('INSERT INTO detail_pesanan')) {
      insertedItems.push(values);
      return [{ affectedRows: 1 }, []];
    }
    if (sql.includes('UPDATE produk SET stok = stok -')) {
      inventory.get(values[1]).stok -= values[0];
      return [{ affectedRows: 1 }, []];
    }
    throw new Error(`Unexpected SQL: ${sql}`);
  });

  const id = await PesananModel.create({
    userId: 9,
    phone: '08123456789',
    address: 'Alamat pelanggan',
    paymentMethod: 'transfer',
    products: [
      { id_produk: 5, jumlah: 1 },
      { id_produk: 2, jumlah: 2 },
    ],
  });

  assert.equal(id, 41);
  assert.equal(orderTotal, 5500.5);
  assert.deepEqual(insertedItems, [
    [41, 5, 'Teh', 3000, 1, 3000],
    [41, 2, 'Kopi', 1250.25, 2, 2500.5],
  ]);
  assert.equal(inventory.get(2).stok, 3);
  assert.equal(inventory.get(5).stok, 2);
  assert.equal(calls.commits, 1);
  assert.equal(calls.rollbacks, 0);
  assert.equal(calls.releases, 1);
});

test('an order with insufficient stock rolls back without inserting items', async (t) => {
  let inserted = false;
  const calls = mockConnection(t, async (sql) => {
    if (sql.includes('FROM produk WHERE id_produk IN')) {
      return [[{ id_produk: 3, nama_produk: 'Susu', harga: 5000, stok: 1 }], []];
    }
    if (sql.includes('INSERT INTO pesanan') || sql.includes('INSERT INTO detail_pesanan')) {
      inserted = true;
    }
    throw new Error(`Unexpected SQL: ${sql}`);
  });

  await assert.rejects(
    PesananModel.create({
      userId: 9,
      phone: '08123456789',
      address: 'Alamat pelanggan',
      paymentMethod: 'tunai',
      products: [{ id_produk: 3, jumlah: 2 }],
    }),
    (error) => error.statusCode === 409,
  );
  assert.equal(inserted, false);
  assert.equal(calls.commits, 0);
  assert.equal(calls.rollbacks, 1);
  assert.equal(calls.releases, 1);
});

test('cancelling restores reserved stock once and rejects repeat customer cancellation', async (t) => {
  let status = 'Menunggu';
  let stock = 4;
  let stockRestores = 0;
  const calls = mockConnection(t, async (sql, values) => {
    if (sql.includes('SELECT id_user, status FROM pesanan')) {
      return [[{ id_user: 9, status }], []];
    }
    if (sql.includes('SELECT id_produk, jumlah FROM detail_pesanan')) {
      return [[{ id_produk: 3, jumlah: 2 }], []];
    }
    if (sql.includes('UPDATE produk SET stok = stok +')) {
      stock += values[0];
      stockRestores++;
      return [{ affectedRows: 1 }, []];
    }
    if (sql.includes('UPDATE pesanan SET status')) {
      status = values[0];
      return [{ affectedRows: 1 }, []];
    }
    throw new Error(`Unexpected SQL: ${sql}`);
  });

  await PesananModel.updateStatus(11, 'Dibatalkan', 9);
  assert.equal(status, 'Dibatalkan');
  assert.equal(stock, 6);
  assert.equal(stockRestores, 1);

  await assert.rejects(
    PesananModel.updateStatus(11, 'Dibatalkan', 9),
    (error) => error.statusCode === 409,
  );
  assert.equal(stock, 6);
  assert.equal(stockRestores, 1);
  assert.equal(calls.commits, 1);
  assert.equal(calls.rollbacks, 1);
});

test('a completed order cannot transition back to processing', async (t) => {
  const calls = mockConnection(t, async (sql) => {
    if (sql.includes('SELECT id_user, status FROM pesanan')) {
      return [[{ id_user: 9, status: 'Selesai' }], []];
    }
    throw new Error(`Unexpected SQL: ${sql}`);
  });

  await assert.rejects(
    PesananModel.updateStatus(11, 'Diproses'),
    (error) => error.statusCode === 409,
  );
  assert.equal(calls.commits, 0);
  assert.equal(calls.rollbacks, 1);
});

test('an admin can mark a waiting order completed directly', async (t) => {
  let status = 'Menunggu';
  const calls = mockConnection(t, async (sql, values) => {
    if (sql.includes('SELECT id_user, status FROM pesanan')) {
      return [[{ id_user: 9, status }], []];
    }
    if (sql.includes('UPDATE pesanan SET status')) {
      status = values[0];
      return [{ affectedRows: 1 }, []];
    }
    throw new Error(`Unexpected SQL: ${sql}`);
  });

  await PesananModel.updateStatus(11, 'Selesai');

  assert.equal(status, 'Selesai');
  assert.equal(calls.commits, 1);
  assert.equal(calls.rollbacks, 0);
});
