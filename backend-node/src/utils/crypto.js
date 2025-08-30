import bcrypt from "bcryptjs";

// Hash a plain text password
export async function hashPassword(plain) {
  const salt = await bcrypt.genSalt(10);        // generate random salt
  const hash = await bcrypt.hash(plain, salt);  // hash with salt
  return hash;
}

// Verify plain password against stored hash
export async function verifyPassword(plain, hash) {
  return bcrypt.compare(plain, hash);
}
