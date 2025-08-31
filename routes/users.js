const express = require("express");
const userRouter = express.Router();
const { userAuth } = require("../middlewares/auth");
const ConnectionReqModel = require("../models/connectionReq");
const User = require("../models/User");

userRouter.get("/user/find", async (req, res) => {
  const userEmail = req.body.email;

  try {
    const user = await User.find({ email: userEmail });
    if (user.length === 0) {
      res.status(404).send("User not found");
    } else {
      res.send(user);
    }
  } catch (err) {
    res.status(500).send("Something went wrong " + err.message);
  }
});

userRouter.get("/user/request/received", userAuth, async (req, res) => {
  try {
    const loggedInUser = req.user._id;
    // We also need to pass the status interested, else it will show even the rejected ones or accepted ones.
    const data = await ConnectionReqModel.find({
      toUserId: loggedInUser,
      status: "interested",
    }).populate("fromUserId", [
      "firstName",
      "lastName",
      "photoUrl",
      "age",
      "gender",
      "skills",
    ]);
    if (!data) {
      res.status(404).json({ message: "No connection requests found" });
    }
    res.json({ data });
  } catch (error) {
    res.status(500).json({ message: "Something went wrong: " + error });
  }
});

userRouter.get("/user/connections", userAuth, async (req, res) => {
  try {
    const loggedInUser = req.user;
    const requests = await ConnectionReqModel.find({
      $or: [{ toUserId: loggedInUser._id }, { fromUserId: loggedInUser._id }],
      status: "accepted",
    })
      .populate("fromUserId", ["firstName"])
      .populate("toUserId", ["firstName"]);

    const data = requests.map((request) => {
      if (request.fromUserId._id.equals(loggedInUser._id)) {
        return request.toUserId;
      } else {
        return request.fromUserId;
      }
    });
    res.json({ message: "Connections fetched successfully", data });
  } catch (error) {
    res.status(500).json({ message: "Something went wrong: " + error.message });
  }
});

userRouter.get("/user/feed", userAuth, async (req, res) => {
  try {
    const loggedInUser = req.user;
    const page = parseInt(req.query.page) || 1;
    let limit = parseInt(req.query.limit) || 10;
    limit = limit > 50 ? 50 : limit;
    const skip = (page - 1) * limit;

    // find connection requests of the loggedinuser, and send as repsonse only from & to user ids
    const connectionRequests = await ConnectionReqModel.find({
      $or: [{ fromUserId: loggedInUser._id }, { toUserId: loggedInUser._id }],
    }).select(["fromUserId", "toUserId"]);

    const hiddenUsers = new Set();
    hiddenUsers.add(loggedInUser._id.toString());
    connectionRequests.forEach((req) => {
      hiddenUsers.add(req.fromUserId.toString());
      hiddenUsers.add(req.toUserId.toString());
    });
    const data = await User.find({
      _id: { $nin: Array.from(hiddenUsers) },
    })
      .select(["firstName", "lastName"])
      .skip(skip)
      .limit(limit);
    res.json({ message: "Feed: ", data });
  } catch (error) {
    res.status(500).send(error.message);
  }
});

module.exports = userRouter;
