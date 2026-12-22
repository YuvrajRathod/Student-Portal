const crypto = require("crypto");
const express = require('express');
const Isadmin = require('../middlewares/Isadmin');
const User = require('../models/User');
const { body, validationResult } = require('express-validator');
const router = express.Router();
const bcrypt = require('bcryptjs');
const fetchuser = require('../middlewares/fetchuser');
const { roles } = require('../roles');
const sendEmail = require('../verification/Email');
const Token = require('../models/Token');
const jwt = require('jsonwebtoken');
const JWT_secret = process.env.JWT_SECRET_KEY;

// cloudinary***********
const cloudinary = require('cloudinary').v2;
cloudinary.config({
  cloud_name: process.env.CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.API_SECRET_KEY
});

const digest = value => crypto.createHash('sha256').update(value).digest('hex');
const fail = (res, status, message) => res.status(status).json({ success: false, message });

router.post('/createuser', [
  body('name', 'Enter your name').trim().isLength({ min: 2 }),
  body('email', 'Use your @nitt.edu email').trim().toLowerCase().isEmail().matches(/@nitt\.edu$/),
  body('password', 'Use at least 5 characters').isString().isLength({ min: 5 }),
  body('cpassword', 'Passwords do not match').custom((value, { req }) => value === req.body.password),
  body('mobile_no', 'Enter a 10-digit mobile number').matches(/^\d{10}$/),
  body('department', 'Enter your department').trim().isLength({ min: 2 }),
  body('gender', 'Select gender').isIn(['Male', 'Female', 'Other'])
], async (req, res) => {
  const file = req.files?.user_image;
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return fail(res, 400, errors.array()[0].msg);
    if (!file || !['image/jpeg','image/png'].includes(file.mimetype) || file.size > 2097152)
      return fail(res, 400, 'Choose a JPEG or PNG up to 2 MB.');
    const { name, email, password, mobile_no, gender, department } = req.body;
    let user = await User.findOne({ $or: [{ email }, { mobile_no }] });
    if (user) {
      // Retry delivery without replacing another pending registration.
      if (user.verified || user.email !== email || user.mobile_no !== mobile_no ||
          !(await bcrypt.compare(password, user.password)))
        return fail(res, 409, 'Email or mobile already registered.');
    } else {
      const localTest = process.env.NODE_ENV === 'development' && process.env.LOCAL_MAIL === 'console';
      const image = localTest
        ? { secure_url: 'http://localhost:3000/logo192.png', public_id: 'local-' + crypto.randomUUID() }
        : await cloudinary.uploader.upload(file.tempFilePath);
      try {
        user = await User.create({
          name, email, mobile_no, gender, department,
          password: await bcrypt.hash(password, 10),
          user_image: image.secure_url, public_id: image.public_id,
          role: email === process.env.ADMIN_EMAIL?.toLowerCase() ? roles.ADMIN : roles.CLIENT
        });
      } catch (error) {
        if (!localTest) await cloudinary.uploader.destroy(image.public_id).catch(() => {});
        throw error;
      }
    }
    const key = crypto.randomBytes(32).toString('hex');
    const record = await Token.create({
      userId: user._id, token: digest(key), expiresAt: new Date(Date.now() + 1800000)
    });
    const origin = process.env.PORTAL_URL || 'http://localhost:3000';
    try {
      const mode = await sendEmail(origin + '/verify/' + user.id + '/' + key, email);
      return res.json({ success: true, message: mode === 'local'
        ? 'Local test only. Open the verification link in the backend terminal.'
        : 'Check your NITT inbox for a verification link. It expires in 30 minutes.' });
    } catch (error) {
      await Token.deleteOne({ _id: record._id });
      console.error('Verification delivery failed:', error.code || 'Check SMTP settings');
      return fail(res, 503, 'Verification email could not be sent. Retry signup with the same details after mail is configured.');
    }
  } catch (error) {
    return fail(res, error.code === 11000 ? 409 : 500, error.code === 11000
      ? 'Email or mobile already registered.' : 'Registration failed. Check image upload and database settings.');
  } finally {
    if (file?.tempFilePath) require('fs').promises.unlink(file.tempFilePath).catch(() => {});
  }
});

router.get('/verify/:id/:token', async (req, res) => {
  const { id, token } = req.params;
  const invalid = () => fail(res, 400, 'Invalid or expired verification link.');
  if (!/^[a-f0-9]{24}$/i.test(id) || !/^[a-f0-9]{64}$/i.test(token)) return invalid();
  try {
    const match = await Token.findOneAndDelete({
      userId: id, token: digest(token), expiresAt: { $gt: new Date() }
    });
    if (!match) return invalid();
    const result = await User.updateOne({ _id: id }, { $set: { verified: true } });
    if (!result.matchedCount) return invalid();
    await Token.deleteMany({ userId: id });
    return res.json({ success: true, message: 'Email verified successfully.' });
  } catch {
    return fail(res, 500, 'Verification unavailable. Please retry signup.');
  }
});

router.post('/loginUser', [
  body('email', 'Enter a valid email').trim().isEmail(),
  body('password', 'Use at least 5 characters').isString().isLength({ min: 5 })
], async (req, res) => {

  try {
    //check for validaion errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, message: errors.array()[0].msg });
    }
    // Destructure the email and password from req body
    const { email, password } = req.body;

    // Check whether user with this email is in mongoDB or not
    let user = await User.findOne({ email: { $in: [email, email.toLowerCase()] } });
    if (!user) {
      res.status(401).json({ success: false, message: "User Not Found!!" });
      return;
    }

    if (user.isBlocked || !(user.verified)) {
      return res.json({ success: false, message: "Either You are Blocked Or Email Not Verified", from: "Login User" });
    }

    // if User exist then compare the passwords
    const comparePaswd = await bcrypt.compare(password, user.password);
    if (!comparePaswd) {
      return res.status(401).json({ success: false, message: "Enter the Valid Password" });
    }

    // returning user id in Token
    const data = { user: user.id };  // this id will be retreived at the time of authentication
    // and at the time of fething the user deails
    const auth_token = jwt.sign(data, JWT_secret);

    // if password a also is same then send the flag=true with user data
    res.json({ success: true, auth_token });

  } catch (error) {
    res.status(509).json({ success: false, message: error.message });
  }

})

// Route:3 - Get Loggedin User details using:POST  "/api/auth/getuser"  Login required
router.post('/getuser', fetchuser, async (req, res) => {
  try {
    const user_id = req.user_id;  // this is the user id that we set at the time of generating web token
    const user_data = await User.findById(user_id).select("-password");//except password
    res.send({ success: true, user_data: user_data });
  } catch (error) {
    console.log(error.message);
    res.status(509).json({ success: false, message: error.message, message2: "Catch Section" });
  }
})

// Route:4 - Get User details By using Id:POST.  "/api/auth/getUserById/:id".  Login required
router.post('/getUserById/:id', fetchuser, async (req, res) => {
  try {
    const uploader = await User.findById(req.params.id).select("-password");//except password
    res.send({ success: true, uploader });
  } catch (error) {
    res.status(509).json({ success: false, message: error.message, message2: "Catch Section" });
  }
})

// ******* ADMIN AREA ************
// Router:1 - getAll Users By Admin
router.get('/getAllUsers', fetchuser, Isadmin, async (req, res) => {
  try {
    const curr_user = await User.findById(req.user_id);
    const users = await User.find().select("-password");
    res.send({ success: true, users: users });
  } catch (error) {
    res.status(509).json({ success: false, message: error.message, message2: "Can Not Fetch All Users!!!" });
  }
});


// Router:2 - Block A user by Admin only
router.post('/blockAUser/:id', fetchuser, Isadmin, async (req, res) => {
  try {
    const currUser = await User.findById(req.user_id).select("-password");
    const usertoBlock = await User.findById(req.params.id).select("-password");
    if (!usertoBlock || usertoBlock.role === 'admin') return fail(res,403,'Select a student account.');
    const user = await User.updateOne({ _id: req.params.id }, { $set: { "isBlocked": !usertoBlock.isBlocked } });
    const updatedStatus = await User.findById(req.params.id).select("isBlocked");
    res.json({ success: true, result: user, newStatus: updatedStatus });
  } catch (error) {
    res.status(509).json({ success: false, message: error.message, message2: "Can Not Block user!!!" });
  }
});

module.exports = router;
