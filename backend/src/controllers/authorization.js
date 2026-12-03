const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/user');
const Role = require('../models/role');

async function login(req, res) {
  const username = typeof req.body?.username === 'string' ? req.body.username.trim().toLowerCase() : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  if (!username || !password) {
    return res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'username and password are required' } });
  }

  const user = await User.findOne({ email: username }).select('+password');
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ error: { code: 'INVALID_CREDENTIALS', message: 'Invalid username or password' } });
  }

  const roleId = user.role;
  const roleDoc = await Role.findById(roleId);

  const token = jwt.sign(
    { accountId: user.account.toString() },
    process.env.JWT_SECRET,
    { algorithm: 'HS256', subject: user.id, issuer: 'accounts-api', audience: 'accounts-api', expiresIn: '90m' }
  );
  return res.json({
      userId: user._id,
      accountId: user.account._id,
      role: roleDoc.name,
      token: token,
      expiresIn: 5400
  });
}

async function changePassword(req, res) {
  const currentPassword = typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
  const password = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';
  const confirmation = typeof req.body?.confirmPassword === 'string' ? req.body.confirmPassword : '';
  if (!currentPassword || !password || !confirmation) {
    return res.status(400).json({
      error: { code: 'VALIDATION_ERROR', message: 'Current password, new password, and confirmation are required' }
    });
  }
  if (password !== confirmation) {
    return res.status(400).json({
      error: { code: 'PASSWORD_MISMATCH', message: 'The new passwords do not match' }
    });
  }
  const passwordBytes = Buffer.byteLength(password, 'utf8');
  if (passwordBytes < 6 || passwordBytes > 72) {
    return res.status(400).json({
      error: { code: 'VALIDATION_ERROR', message: 'Password must be between 6 and 72 UTF-8 bytes' }
    });
  }

  const user = await User.findById(req.user._id).select('+password');
  if (!user) {
    return res.status(404).json({
      error: { code: 'USER_NOT_FOUND', message: 'User not found' }
    });
  }
  if (!(await bcrypt.compare(currentPassword, user.password))) {
    return res.status(401).json({
      error: { code: 'INCORRECT_CURRENT_PASSWORD', message: 'Current password is incorrect' }
    });
  }
  user.password = await bcrypt.hash(password, 12);
  await user.save();

  return res.json({ message: 'Password updated successfully' });
}

module.exports = { login, changePassword };