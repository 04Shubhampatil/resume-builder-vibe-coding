
import jwt from "jsonwebtoken";
import User from "../models/usermodel.js";
import { generateAccessTokenAndRefreshToken } from "./usercontoller.js";

const googleAuthUrl = "https://accounts.google.com/o/oauth2/v2/auth";
const googleTokenUrl = "https://oauth2.googleapis.com/token";
const googleUserInfoUrl = "https://www.googleapis.com/oauth2/v3/userinfo";

const getGoogleCallbackUrl = (req) => {
  return process.env.GOOGLE_CALLBACK_URL || `${req.protocol}://${req.get("host")}/api/auth/google/callback`;
};

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  maxAge: 24 * 60 * 60 * 1000
};

const googleLogin = (req, res) => {
  if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) {
    return res.status(500).json({
      message: "Google OAuth is not configured",
      success: false
    });
  }

  const state = jwt.sign(
    { provider: "google" },
    process.env.ACCESS_TOKEN_SECRET,
    { expiresIn: "10m" }
  );

  const params = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID,
    redirect_uri: getGoogleCallbackUrl(req),
    response_type: "code",
    scope: "openid email profile",
    prompt: "select_account",
    state
  });

  return res.redirect(`${googleAuthUrl}?${params.toString()}`);
};

const googleCallback = async (req, res) => {
  try {
    const { code, state } = req.query;

    if (!code || !state) {
      return res.status(400).json({
        message: "Missing Google OAuth code or state",
        success: false
      });
    }

    jwt.verify(state, process.env.ACCESS_TOKEN_SECRET);

    const tokenResponse = await fetch(googleTokenUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded"
      },
      body: new URLSearchParams({
        code,
        client_id: process.env.GOOGLE_CLIENT_ID,
        client_secret: process.env.GOOGLE_CLIENT_SECRET,
        redirect_uri: getGoogleCallbackUrl(req),
        grant_type: "authorization_code"
      })
    });

    const tokenData = await tokenResponse.json();

    if (!tokenResponse.ok) {
      return res.status(400).json({
        message: tokenData.error_description || "Google token exchange failed",
        success: false
      });
    }

    const profileResponse = await fetch(googleUserInfoUrl, {
      headers: {
        Authorization: `Bearer ${tokenData.access_token}`
      }
    });

    const profile = await profileResponse.json();

    if (!profileResponse.ok || !profile.email) {
      return res.status(400).json({
        message: "Could not read Google profile",
        success: false
      });
    }

    let user = await User.findOne({
      $or: [
        { googleId: profile.sub },
        { email: profile.email.toLowerCase() }
      ]
    });

    if (user) {
      user.googleId = profile.sub;
      user.avatar = profile.picture;
      user.authProvider = user.authProvider || "google";
      user.name = user.name || profile.name;
      await user.save({ validateBeforeSave: false });
    } else {
      user = await User.create({
        name: profile.name,
        email: profile.email,
        googleId: profile.sub,
        avatar: profile.picture,
        authProvider: "google"
      });
    }

    const { accessToken, refreshToken } = await generateAccessTokenAndRefreshToken(user._id);
    const loggedInUser = await User.findById(user._id).select("-refreshToken");

    const successRedirectUrl =
      process.env.OAUTH_SUCCESS_REDIRECT_URL ||
      process.env.CLIENT_URL ||
      "http://localhost:5173";

    if (successRedirectUrl) {
      return res
        .cookie("accessToken", accessToken, cookieOptions)
        .cookie("refreshToken", refreshToken, cookieOptions)
        .redirect(successRedirectUrl);
    }

    return res
      .status(200)
      .cookie("accessToken", accessToken, cookieOptions)
      .cookie("refreshToken", refreshToken, cookieOptions)
      .json({
        message: `welcome ${loggedInUser.name}`,
        user: loggedInUser,
        accessToken,
        refreshToken,
        success: true
      });
  } catch (error) {
    return res.status(500).json({
      message: error.message || "Google OAuth failed",
      success: false
    });
  }
};

export {
  googleLogin,
  googleCallback
};

