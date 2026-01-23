import React, { useEffect, useState } from "react";

export interface GoogleAuthProps {
  clientId: string;
  onSuccess: (credential: string) => void;
  onFailure?: (error: any) => void;
  theme?: "outline" | "filled_blue" | "filled_black";
  size?: "small" | "medium" | "large";
  width?: string;
  className?: string;
}

declare global {
  interface Window {
    google: any;
  }
}

export const GoogleAuthButton: React.FC<GoogleAuthProps> = ({
  clientId,
  onSuccess,
  onFailure,
  theme = "outline",
  size = "large",
  width,
  className,
}) => {
  const [isSdkLoaded, setIsSdkLoaded] = useState(false);

  useEffect(() => {
    if (document.getElementById("google-gsi-script")) {
      setIsSdkLoaded(true);
      return;
    }

    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.id = "google-gsi-script";
    script.async = true;
    script.defer = true;

    script.onload = () => setIsSdkLoaded(true);
    script.onerror = (err) => {
      if (onFailure) onFailure("Failed to load Google SDK");
      console.error("Google SDK Load Error", err);
    };

    document.body.appendChild(script);
  }, [onFailure]);

  useEffect(() => {
    if (isSdkLoaded && (window as any).google) {
      try {
        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: (response: any) => {
            if (response.credential) {
              onSuccess(response.credential);
            } else if (onFailure) {
              onFailure("No credential received from Google.");
            }
          },
        });

        window.google.accounts.id.renderButton(
          document.getElementById("mern-google-btn-container"),
          { theme, size, width },
        );
      } catch (err) {
        if(onFailure) onFailure(err);
      }
    }
  }, [isSdkLoaded, clientId, onSuccess, onFailure, theme, size, width]);

  return <div id="mern-google-btn-container" className={className}></div>;
};
