const mongoose = require("mongoose");

const connectDB = async (mongoUri) => {
  mongoose.set("strictQuery", true);

  await mongoose.connect(mongoUri, {
    autoIndex: false,
    serverSelectionTimeoutMS: 10_000
  });

  const { host, name } = mongoose.connection;
  console.log(`MongoDB connected: ${host}/${name}`);
};

module.exports = { connectDB };
