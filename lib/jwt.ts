import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET;

export function signToken(payload: any) {
  if (!JWT_SECRET) {
    throw new Error('JWT_SECRET is not defined in environment variables');
  }
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '1d' });
}

export function verifyToken(token: string) {
  if (!JWT_SECRET) {
    // During build, we might not have the secret, but we don't want to crash.
    // However, during actual verification, we need it.
    // If we're here and it's missing, it's a configuration error.
    if (process.env.NODE_ENV === 'production') {
       console.error('JWT_SECRET is not defined');
    }
    return null;
  }
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (error) {
    return null;
  }
}
