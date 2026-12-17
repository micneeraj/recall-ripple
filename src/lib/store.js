// Forge key-value storage, behind the same tiny interface the tests use.
const { kvs } = require('@forge/kvs');
module.exports = {
  get: (k) => kvs.get(k),
  set: (k, v) => kvs.set(k, v),
  delete: (k) => kvs.delete(k),
};
