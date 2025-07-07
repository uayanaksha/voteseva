export async function hashPassword(password: string): Promise<string> {
  // Store as plain text (insecure, for demo only)
  return password;
}

export async function verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
  // Compare plain text (insecure, for demo only)
  return password === hashedPassword;
}

export function generateVoteId(): string {
  return crypto.randomUUID();
}
