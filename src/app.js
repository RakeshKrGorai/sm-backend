const express = require("express");
const User = require("../models/User");
require("dotenv/config");

const connectDB = require("../config/database");
const { userAuth } = require("../middlewares/auth");

const cookieParser = require("cookie-parser");

const bcrypt = require("bcrypt");
const app = express();

const jwt = require("jsonwebtoken");

app.use(express.json());
app.use(cookieParser());

const authRouter = require("../routes/auth");
const profileRouter = require("../routes/profile");
const connectionReqRouter = require("../routes/connectionReq");
const userRouter = require("../routes/users");

app.use("/", authRouter);
app.use("/", profileRouter);
app.use("/", connectionReqRouter);
app.use("/", userRouter);

connectDB()
  .then(() => {
    console.log("Connnection established");
    app.listen(3000, () => {
      console.log("Server running");
    });
  })
  .catch((err) => {
    console.log("could not establish connection");
  });
