const mongoose = require("mongoose");

const connectionReqSchema = mongoose.Schema({
  fromUserId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  toUserId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  status: {
    type: String,
    required: true,
    enum: {
      values: ["ignored", "interested", "accepted", "rejected"],
      message: `{VALUE} is incorrect status type`,
    },
  },
});

connectionReqSchema.index({ fromUserId: 1, toUserId: 1 });

const ConnectionReqModel = new mongoose.model(
  "ConnectionReq",
  connectionReqSchema
);

module.exports = ConnectionReqModel;
