const jwt = require("jsonwebtoken");
const User = require("../models/User");

const userAuth = async (req, res, next) => {
  try {
    //Read the token from req cookies
    const { token } = req.cookies;
    if (!token) {
      throw new Error("Invalid login session");
    }
    // Validate the token
    const decodedMsg = jwt.verify(token, "SECRETPASSWORD@123");

    const { _id } = decodedMsg;
    // Find user
    const user = await User.findById(_id);
    if (!user) {
      throw new Error("User not found");
    }
    req.user = user;
    next();
  } catch (err) {
    res.status(400).send("Something went wrong: " + err.message);
  }
};

module.exports = {
  userAuth,
};
