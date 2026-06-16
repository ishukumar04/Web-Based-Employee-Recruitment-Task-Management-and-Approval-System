const checkRole = (user, ...roles) => {
    if (!user) return false;
    return roles.includes(user.Role);
};

module.exports = checkRole;