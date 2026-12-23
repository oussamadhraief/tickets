const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/UserModel");
const { transportmail } = require("../utils/email");
const { readTokenSecret, readMailConfig } = require("../config");

const register = async (req, res) => {
  try {
    const emailExists = await User.findOne({ email: req.body.email });
    if (emailExists) return res.status(400).send("Email already exists");

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(req.body.password, salt);

    const user = new User({
      name: req.body.name,
      username: req.body.username,
      email: req.body.email,
      password: hashedPassword,
    });

    await user.save();

    const mailContent = {
      from: readMailConfig().from,
      to: req.body.email,
      subject: 'Welcome to HelpDesk',
      text: `Dear ${req.body.name},

Thank you for registering to HelpDesk, your account has been successfully created !

Best regards,
HelpDesk Team`,
    };

    transportmail.sendMail(mailContent, (error, info) => {
      if (error) {
        console.error('Error sending email:', error);
        res.status(500).json({ message: 'Error sending email' });
      } else {
        console.log('Email sent:', info.response);
        res.status(200).json({ message: 'Email sent successfully', user: user._id });
      }
    });

  } catch (err) {
    console.error('Error registering user:', err);
    res.status(400).send(err);
  }
};


const login = async (req, res) => {
  const { error } = req.body;
  if (error) return res.status(400).send(error.details[0].message);

  const user = await User.findOne({ email: req.body.email });
  if (!user) return res.status(400).send("Email or password is wrong");

  const validPass = await bcrypt.compare(req.body.password, user.password);
  if (!validPass) return res.status(400).send("Email or password is wrong");
  
  const token = jwt.sign({ _id: user._id, role: user.role }, readTokenSecret(), { algorithm: "HS256" });
  res.header("auth-token", token).send(token);
};

const getUser = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("-password");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.json(user);
  } catch (error) {
    console.error("Error fetching user:", error);
    res.status(500).json({ message: "Server error" });
  }
};

const updateUserInfo = async (req, res) => {
  try {
    const allowedFields = ["name", "username", "email", "country", "phone", "method", "language", "address"];
    const changes = Object.fromEntries(allowedFields.filter(field => typeof req.body?.[field] === "string").map(field => [field, req.body[field]]));
    await User.findOneAndUpdate(
      { _id: req.user._id },
      { $set: changes },
      { new: true }
    );
    res.status(200).json({ success: true });
  } catch (error) {
    res.status(404).json({ message: "Error" });
  }
};

const updateUserPassword = async (req, res) => {
  try {
    const { password, newPassword, newPasswordConfirmation } = req?.body;

    // Check if newPassword and newPasswordConfirmation match and newPassword is not empty
    if (newPassword !== newPasswordConfirmation || !newPassword) {
      return res.status(400).json({
        success: false,
        message: "New password and confirmation do not match or new password is empty",
      });
    }

    const user = await User.findOne({ _id: req.user._id });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid current password",
      });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    await User.findOneAndUpdate(
      { _id: req.user._id },
      { password: hashedPassword },
      { new: true }
    );

    res.status(200).json({
      success: true,
      message: "Password updated successfully",
    });
  } catch (error) {
    console.error("Error updating password:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};


module.exports = {
  register,
  login,
  getUser,
  updateUserInfo,
  updateUserPassword,
};
