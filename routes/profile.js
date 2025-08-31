const { userAuth } = require("../middlewares/auth");

const express = require("express");
const { validateEditProfileData } = require("../utils/validation");
const User = require("../models/User");

const profileRouter = express.Router();

// Profile api
profileRouter.get("/profile/view", userAuth, async (req, res) => {
  try {
    const user = req.user;
    res.send(user);
  } catch (err) {
    res.send("Something went wrong:" + err.message);
  }
});

profileRouter.patch("/profile/edit", userAuth, async (req, res) => {
  try {
    if (!validateEditProfileData(req)) {
      throw new Error("Cannot update. Invalid edit request!");
    }
    // If data is valid
    const loggedInUser = req.user; //Since from the userAuth we have the user as well inside the req.body;
    console.log(loggedInUser);
    await User.findByIdAndUpdate(loggedInUser._id, req.body);
    res.send("User updated successfully");
  } catch (error) {
    res.status(500).send("Error : " + error.message);
  }
});

module.exports = profileRouter;
