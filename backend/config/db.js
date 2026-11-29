const mongoose = require("mongoose");
const dns = require("dns");

dns.setServers(["8.8.8.8", "8.8.4.4"]);

const connectDB = async () => {
  try {
    const uri = new URL(process.env.MONGO_URI);

    console.log("MongoDB Configuration:", {
      username: decodeURIComponent(uri.username),
      host: uri.hostname,
      database: uri.pathname,
      authSource: uri.searchParams.get("authSource"),
      passwordLength: decodeURIComponent(uri.password).length
    });

    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB Connected Successfully!");
  } catch (error) {
    console.error("MongoDB Connection Failed:", error.message);
    process.exit(1);
  }
};

module.exports = connectDB;