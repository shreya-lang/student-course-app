require('dotenv').config();
const mongoose = require('mongoose');
const Course = require('./models/Course');  

// 1. Connect to MongoDB
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("DB connected");

    // 2. Seed the courses
    return Course.insertMany([
      { name: "Mathematics", code: "MATH101" },
      { name: "Physics", code: "PHY102" },
      { name: "Computer Networks", code: "CN201" }
    ]);
  })
  .then(() => {
    console.log("Courses seeded successfully!");
    mongoose.connection.close();
  })
  .catch(err => {
    console.error("Error:", err);
    mongoose.connection.close();
  });
