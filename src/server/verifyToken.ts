import { OAuth2Client, TokenPayload } from 'google-auth-library';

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
  if (!token || !clientId) {
      return { valid: false, error: "Missing token or clientId" };
  }

  const client = new OAuth2Client(clientId);

  try {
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