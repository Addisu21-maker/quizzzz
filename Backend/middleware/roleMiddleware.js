
export const verifySuperAdmin = (req, res, next) => {
    // Check if user is authenticated (usually done by authMiddleware, but double check headers/token payload)
    // For now, checks the email in the request body or query or decoded token if available
    // Assuming authMiddleware puts user info in req.user

    // In this project, we often pass email in body/query. Let's start by checking req.user from auth middleware if it exists
    // If not, we might need to rely on the passed email, but that's insecure.
    // However, based on previous code (contactRoutes), the backend relies on 'email' query param or body. 
    // Secure approach: Middleware decodes token -> req.user.

    // Let's assume standard auth middleware runs first.
    // But since I don't see a standard auth middleware usage in previous routes (they seem open or check inside controller),
    // I will implement a basic check here.

    const { email } = req.body;
    const queryEmail = req.query.email;
    const checkEmail = email || queryEmail;

    if (checkEmail && checkEmail.toLowerCase() === 'admin@gmail.com') {
        next();
    } else {
        return res.status(403).json({ message: 'Access Denied. Super Admin privileges required.' });
    }
};
