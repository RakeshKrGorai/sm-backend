const validator = require("validator");

const validateSignUpData = (req) => {
  const { firstName, lastName, emailId, password } = req.body;
  if (!firstName || !lastName) {
    throw new Error("Name is not valid!");
  } else if (!validator.isEmail(emailId)) {
    throw new Error("Email is not valid!");
  } else if (!validator.isStrongPassword(password)) {
    throw new Error("Please enter a strong Password!");
  }
};

const validateEditProfileData = (req) => {
  const isEditable = [
    "firstName",
    "lastname",
    "age",
    "skills",
    "about",
    "photoUrl",
    "gender",
  ];
  // Let's see the data sent for edit. Grabbing all the keys first
  const userKeys = Object.keys(req.body);
  // Keeping default value true, considering that user sent only the editable fields
  let res = true;
  // Checking user's data
  for (var i = 0; i < userKeys.length; i++) {
    if (!isEditable.includes(userKeys[i])) {
      res = false;
      break;
    }
  }
  // return result
  return res;
};

module.exports = {
  validateSignUpData,
  validateEditProfileData,
};
