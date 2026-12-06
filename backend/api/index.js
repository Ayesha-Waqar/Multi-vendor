const app = require("../src/app");
const connectDb = require("../src/db/Db");

let isConnected = false;

module.exports = async (req, res) => {
  if (!isConnected) {
    await connectDb();
    isConnected = true;
  }
  return app(req, res);
};
