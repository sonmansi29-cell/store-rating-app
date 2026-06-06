const validatePassword = (password) => {
  if (!password || password.length < 8 || password.length > 16) return false;
  if (!/[A-Z]/.test(password)) return false;
  if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) return false;
  return true;
};

const validateEmail = (email) => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

const validateUser = (req, res, next) => {
  const { name, email, password, address } = req.body;

  if (!name || name.length < 20 || name.length > 60) {
    return res.status(400).json({ message: 'Name must be between 20 and 60 characters' });
  }
  if (!validateEmail(email)) {
    return res.status(400).json({ message: 'Invalid email format' });
  }
  if (!validatePassword(password)) {
    return res.status(400).json({ message: 'Password must be 8-16 characters with at least one uppercase letter and one special character' });
  }
  if (address && address.length > 400) {
    return res.status(400).json({ message: 'Address cannot exceed 400 characters' });
  }

  next();
};

const validateStore = (req, res, next) => {
  const { name, email, address } = req.body;

  if (!name || name.length < 20 || name.length > 60) {
    return res.status(400).json({ message: 'Store name must be between 20 and 60 characters' });
  }
  if (!validateEmail(email)) {
    return res.status(400).json({ message: 'Invalid email format' });
  }
  if (address && address.length > 400) {
    return res.status(400).json({ message: 'Address cannot exceed 400 characters' });
  }

  next();
};

module.exports = { validateUser, validateStore, validatePassword };
