import type { TokenPayload } from 'google-auth-library'; 

export interface GoogleUser {
  email: string;
  name: string;
  picture: string;
  googleId: string;
  emailVerified: boolean;
}

export interface AuthResponse {
  valid: boolean;
  user?: GoogleUser;
  error?: string;
}

export const verifyGoogleToken = async (token: string, clientId: string): Promise<AuthResponse> => {
  if (typeof window !== 'undefined') {
    return { valid: false, error: "verifyGoogleToken cannot be called in the browser. Use it in Node.js only." };
  }

  if (!token || !clientId) {
      return { valid: false, error: "Missing token or clientId" };
  }

  try {
    const { OAuth2Client } = require('google-auth-library');

    const client = new OAuth2Client(clientId);

    const ticket = await client.verifyIdToken({
      idToken: token,
      audience: clientId,
    });

    const payload = ticket.getPayload() as TokenPayload;

    if (!payload) {
        return { valid: false, error: "Invalid Token Payload" };
    }
    
    return {
      valid: true,
      user: {
        email: payload.email || "",
        name: payload.name || "",
        picture: payload.picture || "",
        googleId: payload.sub,
        emailVerified: payload.email_verified || false
      }
    };
  } catch (error: any) {
    return { valid: false, error: "Token verification failed: " + error.message };
  }
};