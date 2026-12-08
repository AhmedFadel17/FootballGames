import { UserManager, WebStorageStateStore } from "oidc-client-ts";
import type { AuthProviderUserManagerProps } from "react-oidc-context";

const rawAppUrl = import.meta.env.VITE_APP_URL ?? "http://localhost:8000";
const appUrl = rawAppUrl.replace(/\/+$/, "");

export const userManager = new UserManager({
    authority: appUrl,
    client_id: import.meta.env.VITE_PASSPORT_CLIENT_ID || "019fe69e-d553-735c-b903-8d36e00fa8e3",
    redirect_uri: `${window.location.origin}/auth/callback`,
    post_logout_redirect_uri: window.location.origin,
    response_type: "code",
    scope: "openid profile email",

    userStore: new WebStorageStateStore({ store: window.localStorage }),

    // Enable auto-renewal using stored refresh token
    automaticSilentRenew: true,
    accessTokenExpiringNotificationTimeInSeconds: 60,

    loadUserInfo: true,

    metadata: {
        issuer: appUrl,
        authorization_endpoint: `${appUrl}/oauth/authorize`,
        token_endpoint: `${appUrl}/oauth/token`,
        userinfo_endpoint: `${appUrl}/api/auth/userinfo`,
        end_session_endpoint: `${appUrl}/oauth/logout`,
        revocation_endpoint: `${appUrl}/oauth/tokens/revoke`,
        jwks_uri: `${appUrl}/oauth/jwks`,
    },
});

export const oidcConfig: AuthProviderUserManagerProps = {
    userManager,
};