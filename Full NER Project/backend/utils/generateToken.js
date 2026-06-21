const jwt = require('jsonwebtoken');

// Generate JWT token and set as HTTP-only cookie
const generateTokenAndSetCookie = (user, res) => {
    // Create token with user ID
    const token = jwt.sign(
        { id: user._id },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRE }
    );

    // Cookie options
    const options = {
        expires: new Date(
            Date.now() + parseInt(process.env.JWT_COOKIE_EXPIRE) * 24 * 60 * 60 * 1000
        ),
        httpOnly: true, // Prevents XSS attacks
        secure: true, // MUST be true for SameSite='none' (cross-domain)
        sameSite: 'none' // Allows Vercel frontend to talk to Render backend
    };

    // Set cookie
    res.cookie('token', token, options);

    return token;
};

module.exports = generateTokenAndSetCookie;
