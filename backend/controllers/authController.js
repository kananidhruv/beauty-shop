import { OAuth2Client } from 'google-auth-library';
import crypto from 'crypto';
import User from '../models/User.js';
import Cart from '../models/Cart.js';
import Wishlist from '../models/Wishlist.js';
import { ApiError, asyncHandler } from '../utils/error.js';
import { sendEmail, passwordResetEmail } from '../utils/email.js';
import { env } from '../config/env.js';

const oauth2Client = env.google.clientId
  ? new OAuth2Client(env.google.clientId, env.google.clientSecret, env.google.callbackUrl)
  : null;

const cookieOptions = {
  httpOnly: true,
  sameSite: env.nodeEnv === 'production' ? 'none' : 'lax',
  secure: env.nodeEnv === 'production',
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

function sendAuthResponse(res, user, statusCode = 200) {
  const token = user.getSignedToken();
  res.cookie('token', token, cookieOptions);
  return res.status(statusCode).json({ success: true, token, user });
}

export const register = asyncHandler(async (req, res) => {
  const { name, email, password, phone } = req.body;
  const exists = await User.findOne({ email: email.toLowerCase() });
  if (exists) throw new ApiError(409, 'An account with this email already exists');

  const user = await User.create({ name, email, password, phone, role: 'user' });
  await Promise.all([
    Cart.create({ user: user._id }),
    Wishlist.create({ user: user._id }),
  ]);
  sendAuthResponse(res, user, 201);
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password +googleId');
  if (!user || !user.isActive) {
    throw new ApiError(401, 'Invalid email or password');
  }
  const ok = await user.comparePassword(password);
  if (!ok) {
    if (user.googleId && !user.password) {
      throw new ApiError(400, 'This account uses Google sign-in. Please continue with Google.');
    }
    throw new ApiError(401, 'Invalid email or password');
  }
  user.lastLogin = new Date();
  await user.save({ validateBeforeSave: false });
  sendAuthResponse(res, user);
});

export const logout = asyncHandler(async (_req, res) => {
  res.clearCookie('token', cookieOptions);
  res.json({ success: true, message: 'Logged out successfully' });
});

export const me = asyncHandler(async (req, res) => {
  res.json({ success: true, user: req.user });
});

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword || newPassword.length < 8) {
    throw new ApiError(400, 'Provide your current password and a new password of at least 8 characters');
  }
  const user = await User.findById(req.user._id).select('+password');
  if (!(await user.comparePassword(currentPassword))) {
    throw new ApiError(400, 'Current password is incorrect');
  }
  user.password = newPassword;
  await user.save();
  res.json({ success: true, message: 'Password updated successfully' });
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email.toLowerCase() });
  if (!user) throw new ApiError(404, 'No account found with this email');

  const rawToken = user.createPasswordResetToken();
  await user.save({ validateBeforeSave: false });

  const resetUrl = `${env.clientUrl}/reset-password/${rawToken}`;
  const mail = passwordResetEmail(user.name, resetUrl);
  const result = await sendEmail({ to: user.email, ...mail });

  res.json({
    success: true,
    message: 'Password reset instructions have been sent to your email',
    ...(result.skipped && env.nodeEnv !== 'production' ? { devResetUrl: resetUrl, devToken: rawToken } : {}),
  });
});

export const resetPassword = asyncHandler(async (req, res) => {
  const token = req.body.token || req.params.token;
  if (!token) throw new ApiError(400, 'Reset token is required');

  const hashed = crypto.createHash('sha256').update(token).digest('hex');
  const user = await User.findOne({
    resetPasswordToken: hashed,
    resetPasswordExpire: { $gt: Date.now() },
  }).select('+resetPasswordToken +resetPasswordExpire');

  if (!user) throw new ApiError(400, 'Reset link is invalid or has expired');

  user.password = req.body.password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpire = undefined;
  await user.save();
  sendAuthResponse(res, user);
});

function normalizeGoogleProfile(payload) {
  const { sub: googleId, email, name, picture, email_verified: emailVerified } = payload || {};
  if (!googleId || !email) throw new ApiError(400, 'Google account details are incomplete');
  if (emailVerified === false) throw new ApiError(400, 'Google email is not verified');
  return { googleId, email: email.toLowerCase(), name, picture };
}

async function findGoogleUser({ googleId, email }) {
  return User.findOne({ $or: [{ googleId }, { email }] }).select('+googleId');
}

async function loginGoogleUser(user, { googleId, picture }) {
  if (!user.isActive) throw new ApiError(403, 'This account has been deactivated');
  // Link an existing local account to Google when the verified email matches.
  if (!user.googleId) user.googleId = googleId;
  if (!user.avatar && picture) user.avatar = picture;
  user.lastLogin = new Date();
  if (user.authProvider === 'local' && !user.password) user.authProvider = 'google';
  await user.save({ validateBeforeSave: false });
  return user;
}

async function createGoogleUser({ googleId, email, name, picture }) {
  const user = await User.create({
    name: name || email.split('@')[0],
    email,
    googleId,
    avatar: picture || '',
    authProvider: 'google',
    role: 'user',
  });
  await Promise.all([Cart.create({ user: user._id }), Wishlist.create({ user: user._id })]);
  return user;
}

function resolveIntent(value) {
  return value === 'signup' ? 'signup' : 'signin';
}

function isDuplicateKeyError(err) {
  return err?.code === 11000 || err?.code === 11001;
}

export const googleConfig = asyncHandler(async (_req, res) => {
  const redirectMode = Boolean(env.google.callbackUrl);
  res.json({
    success: true,
    enabled: Boolean(env.google.clientId),
    clientId: env.google.clientId || '',
    mode: redirectMode ? 'redirect' : 'gis',
    authUrl: '/api/auth/google/start',
    secretConfigured: Boolean(env.google.clientSecret),
  });
});

const oauthCookieOptions = {
  httpOnly: true,
  sameSite: 'lax',
  secure: env.nodeEnv === 'production',
  maxAge: 10 * 60 * 1000,
};
const clearOauthCookieOptions = {
  httpOnly: true,
  sameSite: 'lax',
  secure: env.nodeEnv === 'production',
};

// OAuth 2.0 authorization-code flow. Uses GOOGLE_CLIENT_SECRET when provided,
// and PKCE (S256) when only the public client ID is available.
export const googleOAuthStart = asyncHandler(async (req, res) => {
  if (!oauth2Client || !env.google.callbackUrl) {
    throw new ApiError(503, 'Google sign-in is not configured on the server');
  }
  const state = crypto.randomBytes(24).toString('hex');
  const verifier = crypto.randomBytes(48).toString('base64url');
  const challenge = crypto.createHash('sha256').update(verifier).digest('base64url');
  const intent = resolveIntent(req.query?.intent);
  res.cookie('google_oauth_state', state, oauthCookieOptions);
  res.cookie('google_oauth_verifier', verifier, oauthCookieOptions);
  res.cookie('google_oauth_intent', intent, oauthCookieOptions);
  const url = oauth2Client.generateAuthUrl({
    access_type: 'online',
    prompt: 'select_account',
    scope: ['openid', 'email', 'profile'],
    state,
    code_challenge: challenge,
    code_challenge_method: 'S256',
    redirect_uri: env.google.callbackUrl,
  });
  res.redirect(url);
});

export const googleOAuthCallback = asyncHandler(async (req, res) => {
  const { code, state } = req.query;
  const verifier = req.cookies?.google_oauth_verifier;
  const intent = resolveIntent(req.cookies?.google_oauth_intent);
  res.clearCookie('google_oauth_state', clearOauthCookieOptions);
  res.clearCookie('google_oauth_verifier', clearOauthCookieOptions);
  res.clearCookie('google_oauth_intent', clearOauthCookieOptions);

  if (!code) throw new ApiError(400, 'Google authorization code is missing');
  if (!state || !req.cookies?.google_oauth_state || state !== req.cookies.google_oauth_state) {
    throw new ApiError(400, 'Invalid Google sign-in state. Please try again.');
  }

  const tokenBody = new URLSearchParams({
    code,
    client_id: env.google.clientId,
    redirect_uri: env.google.callbackUrl,
    grant_type: 'authorization_code',
  });
  if (env.google.clientSecret) tokenBody.set('client_secret', env.google.clientSecret);
  if (verifier) tokenBody.set('code_verifier', verifier);

  let tokenData;
  try {
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: tokenBody.toString(),
    });
    tokenData = await tokenRes.json();
    if (!tokenRes.ok || !tokenData.id_token) throw new Error(tokenData.error || 'Token exchange failed');
  } catch (err) {
    console.error(
      '[Google OAuth] token exchange failed:',
      tokenData?.error || err.message,
      tokenData?.error_description || '',
      'verifierPresent=', Boolean(verifier),
      'secretConfigured=', Boolean(env.google.clientSecret)
    );
    if (!env.google.clientSecret && String(tokenData?.error_description || '').includes('client_secret')) {
      throw new ApiError(503, 'Google sign-in requires GOOGLE_CLIENT_SECRET in backend/.env. Add it and restart the backend.');
    }
    const reason = typeof tokenData?.error === 'string' ? ` (${tokenData.error})` : '';
    throw new ApiError(401, `Could not exchange Google authorization code${reason}. Please try again.`);
  }

  let payload;
  try {
    const ticket = await oauth2Client.verifyIdToken({ idToken: tokenData.id_token, audience: env.google.clientId });
    payload = ticket.getPayload();
  } catch {
    throw new ApiError(401, 'Invalid Google ID token. Please try again.');
  }

  const profile = normalizeGoogleProfile(payload);
  const existingUser = await findGoogleUser(profile);

  // Sign-in requires an existing account; sign-up requires a fresh account.
  if (intent === 'signup') {
    if (existingUser) return res.redirect(`${env.clientUrl}/signup?error=already_registered`);
    let user;
    try {
      user = await createGoogleUser(profile);
    } catch (err) {
      if (isDuplicateKeyError(err)) return res.redirect(`${env.clientUrl}/signup?error=already_registered`);
      throw err;
    }
    const jwt = user.getSignedToken();
    res.cookie('token', jwt, cookieOptions);
    return res.redirect(`${env.clientUrl}/auth/callback#token=${encodeURIComponent(jwt)}`);
  }

  if (!existingUser) return res.redirect(`${env.clientUrl}/login?error=not_registered`);
  const user = await loginGoogleUser(existingUser, profile);
  const jwt = user.getSignedToken();
  res.cookie('token', jwt, cookieOptions);
  // Pass the JWT to the frontend via URL fragment (never sent to the server in requests).
  return res.redirect(`${env.clientUrl}/auth/callback#token=${encodeURIComponent(jwt)}`);
});

// Google Identity Services ID-token flow (used when no client secret is configured).
export const googleAuth = asyncHandler(async (req, res) => {
  const { credential } = req.body;
  const intent = resolveIntent(req.body?.intent);
  if (!credential) throw new ApiError(400, 'Google credential is required');
  if (!oauth2Client || !env.google.clientId) {
    throw new ApiError(503, 'Google sign-in is not configured on the server');
  }

  let payload;
  try {
    const ticket = await oauth2Client.verifyIdToken({ idToken: credential, audience: env.google.clientId });
    payload = ticket.getPayload();
  } catch {
    throw new ApiError(401, 'Invalid Google sign-in. Please try again.');
  }

  const profile = normalizeGoogleProfile(payload);
  const existingUser = await findGoogleUser(profile);
  let user;
  let isNew = false;

  if (intent === 'signup') {
    if (existingUser) throw new ApiError(409, 'An account with this Google email is already registered. Please sign in.');
    try {
      user = await createGoogleUser(profile);
      isNew = true;
    } catch (err) {
      if (isDuplicateKeyError(err)) {
        throw new ApiError(409, 'An account with this Google email is already registered. Please sign in.');
      }
      throw err;
    }
  } else {
    if (!existingUser) throw new ApiError(404, 'No account found for this Google email. Please create an account first.');
    user = await loginGoogleUser(existingUser, profile);
  }

  const token = user.getSignedToken();
  res.cookie('token', token, cookieOptions);
  res.status(isNew ? 201 : 200).json({ success: true, token, user, isNew });
});
