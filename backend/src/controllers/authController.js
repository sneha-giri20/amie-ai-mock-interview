const User = require('../models/User');
const generateToken = require('../utils/generateToken');

const registerUser = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    const userExists = await User.findOne({ email });

    if (userExists) {
      res.status(400);
      throw new Error('User already exists');
    }

    const user = await User.create({
      name,
      email,
      password,
    });

    if (user) {
      res.status(201).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        jobTitle: user.jobTitle || '',
        company: user.company || '',
        avatar: user.avatar || user.profileImage || '',
        profileImage: user.profileImage || user.avatar || '',
        resumeText: user.resumeText || '',
        resumeFileName: user.resumeFileName || '',
        resumeUpdatedAt: user.resumeUpdatedAt || null,
        token: generateToken(user._id),
      });
    } else {
      res.status(400);
      throw new Error('Invalid user data');
    }
  } catch (error) {
    next(error);
  }
};

const authUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (user && (await user.matchPassword(password))) {
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        jobTitle: user.jobTitle || '',
        company: user.company || '',
        avatar: user.avatar || user.profileImage || '',
        profileImage: user.profileImage || user.avatar || '',
        resumeText: user.resumeText || '',
        resumeFileName: user.resumeFileName || '',
        resumeUpdatedAt: user.resumeUpdatedAt || null,
        token: generateToken(user._id),
      });
    } else {
      res.status(401);
      throw new Error('Invalid email or password');
    }
  } catch (error) {
    next(error);
  }
};

const getMe = async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'User session not found' });
    }
    res.json({
      _id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
      jobTitle: req.user.jobTitle || '',
      company: req.user.company || '',
      avatar: req.user.avatar || req.user.profileImage || '',
      profileImage: req.user.profileImage || req.user.avatar || '',
      resumeText: req.user.resumeText || '',
      resumeFileName: req.user.resumeFileName || '',
      resumeUpdatedAt: req.user.resumeUpdatedAt || null,
    });
  } catch (error) {
    next(error);
  }
};

const updateProfile = async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'User not authorized' });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      res.status(404);
      throw new Error('User not found in database');
    }

    const { name, jobTitle, company, avatar, profileImage, resumeText, resumeFileName } = req.body;

    if (name !== undefined && typeof name === 'string' && name.trim()) {
      user.name = name.trim();
    }
    if (jobTitle !== undefined) {
      user.jobTitle = String(jobTitle).trim();
    }
    if (company !== undefined) {
      user.company = String(company).trim();
    }

    const newAvatar = avatar !== undefined ? avatar : profileImage;
    if (newAvatar !== undefined) {
      user.avatar = newAvatar;
      user.profileImage = newAvatar;
    }

    if (resumeText !== undefined) {
      user.resumeText = String(resumeText).trim();
    }
    if (resumeFileName !== undefined) {
      const cleanFileName = String(resumeFileName).trim();
      user.resumeFileName = cleanFileName;
      user.resumeUpdatedAt = cleanFileName ? new Date() : null;
      if (!cleanFileName) {
        user.resumeText = '';
      }
    }

    const updatedUser = await user.save();

    res.json({
      _id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      role: updatedUser.role,
      jobTitle: updatedUser.jobTitle || '',
      company: updatedUser.company || '',
      avatar: updatedUser.avatar || updatedUser.profileImage || '',
      profileImage: updatedUser.profileImage || updatedUser.avatar || '',
      resumeText: updatedUser.resumeText || '',
      resumeFileName: updatedUser.resumeFileName || '',
      resumeUpdatedAt: updatedUser.resumeUpdatedAt || null,
      token: generateToken(updatedUser._id),
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  registerUser,
  authUser,
  getMe,
  updateProfile,
};
