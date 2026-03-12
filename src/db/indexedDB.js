import { openDB } from 'idb';

const DB_NAME = 'finance_manager_db';
const DB_VERSION = 1;

export const STORES = {
  ASSETS: 'assets',
  LIABILITIES: 'liabilities',
  EXPENSES: 'expenses',
  INCOMES: 'incomes',
  GOALS: 'goals'
};

async function getDB() {
  return openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(STORES.ASSETS)) {
        const store = db.createObjectStore(STORES.ASSETS, {
          keyPath: 'id',
          autoIncrement: true
        });
        store.createIndex('dateAdded', 'dateAdded', { unique: false });
      }

      if (!db.objectStoreNames.contains(STORES.LIABILITIES)) {
        const store = db.createObjectStore(STORES.LIABILITIES, {
          keyPath: 'id',
          autoIncrement: true
        });
        store.createIndex('dueDate', 'dueDate', { unique: false });
      }

      if (!db.objectStoreNames.contains(STORES.EXPENSES)) {
        const store = db.createObjectStore(STORES.EXPENSES, {
          keyPath: 'id',
          autoIncrement: true
        });
        store.createIndex('date', 'date', { unique: false });
        store.createIndex('category', 'category', { unique: false });
      }

      if (!db.objectStoreNames.contains(STORES.INCOMES)) {
        const store = db.createObjectStore(STORES.INCOMES, {
          keyPath: 'id',
          autoIncrement: true
        });
        store.createIndex('date', 'date', { unique: false });
      }

      if (!db.objectStoreNames.contains(STORES.GOALS)) {
        db.createObjectStore(STORES.GOALS, {
          keyPath: 'id',
          autoIncrement: true
        });
      }
    }
  });
}

export async function getAll(storeName) {
  const db = await getDB();
  return db.getAll(storeName);
}

export async function addItem(storeName, item) {
  const db = await getDB();
  const id = await db.add(storeName, item);
  return { ...item, id };
}

export async function updateItem(storeName, item) {
  if (!item.id) throw new Error('Item must have an id to be updated');
  const db = await getDB();
  await db.put(storeName, item);
  return item;
}

export async function deleteItem(storeName, id) {
  const db = await getDB();
  await db.delete(storeName, id);
}

