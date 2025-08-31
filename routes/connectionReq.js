const { userAuth } = require("../middlewares/auth");

const express = require("express");
const User = require("../models/User");
const ConnectionReq = require("../models/connectionReq");

const connectionReqRouter = express.Router();

// Connection Req API
connectionReqRouter.post(
  "/request/send/:status/:toUserId",
  userAuth,
  async (req, res) => {
    try {
      // Login for send-connection req
      const sender = req.user;
      const toUserId = req.params.toUserId;
      const status = req.params.status;
      const allowedStatuses = ["interested", "ignored"];
      if (!allowedStatuses.includes(status)) {
        throw new Error("Invalid status type : ", +status);
      }
      if (sender._id == toUserId) {
        throw new Error("Can't send request to yourself");
      }

      const receiver = await User.findById(toUserId);
      if (!receiver) {
        throw new Error("Invalid user id. No such users found");
      }

      // If there exists a connection request
      const existingConnectionReq = await ConnectionReq.findOne({
        $or: [
          { toUserId: toUserId, fromUserId: sender._id },
          { toUserId: sender._id, fromUserId: toUserId },
        ],
      });
      if (existingConnectionReq) {
        return res.status(400).send("Connection Req already exist");
      }
      const connectionReq = new ConnectionReq({
        fromUserId: sender._id,
        toUserId,
        status,
      });
      const data = await connectionReq.save();
      res.json({
        message: `${sender.firstName} sent connection request successfully to ${receiver.firstName}`,
        data,
      });
    } catch (err) {
      res.status(500).send("Error : " + err.message);
    }
  }
);

connectionReqRouter.post(
  "/request/review/:status/:requestId",
  userAuth,
  async (req, res) => {
    try {
      const loggedInUser = req.user;
      const status = req.params.status;
      const requestId = req.params.requestId;

      // check if status is this or something else
      const allowedStatuses = ["accepted", "rejected"];
      if (!allowedStatuses.includes(status)) {
        throw new Error("Invalid status request : " + status);
      }

      // Check if request id exists
      // Check if logged in user is same as toUserId
      // Check if status of the request id is interested
      const connectionRequest = await ConnectionReq.findOne({
        _id: requestId,
        toUserId: loggedInUser._id,
        status: "interested",
      });
      if (!connectionRequest) {
        return res.status(404).json({ error: "Connection request not found" });
      }
      // If all the checks are passed
      connectionRequest.status = status;
      const data = await connectionRequest.save();
      res.status(200).json({ message: "Request updated successfully", data });

      // res.send("Done");
    } catch (err) {
      res.send("ERROR, something went wrong: " + err.message);
    }
  }
);

module.exports = connectionReqRouter;
