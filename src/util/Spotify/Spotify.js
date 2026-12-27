let accessToken;
let tokenRequest;
const clientID = "ff8e4f81fdc44015b23e4d8b5f3d4abd";
// Must exactly match a redirect URI registered in the Spotify dashboard:
// https://ayalajamming.netlify.app in production, http://127.0.0.1:3000 locally.
const redirectUrl = window.location.origin;
const verifierKey = "spotify_code_verifier";
const stateKey = "spotify_auth_state";

function generateRandomString(length) {
    const possible = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    const values = crypto.getRandomValues(new Uint8Array(length));
    return Array.from(values, (x) => possible[x % possible.length]).join("");
}

async function generateCodeChallenge(codeVerifier) {
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(codeVerifier));
    return btoa(String.fromCharCode(...new Uint8Array(digest)))
        .replace(/=+$/, "")
        .replace(/\+/g, "-")
        .replace(/\//g, "_");
}

async function redirectToSpotifyLogin() {
    const codeVerifier = generateRandomString(64);
    const state = generateRandomString(16);
    sessionStorage.setItem(verifierKey, codeVerifier);
    sessionStorage.setItem(stateKey, state);

    const params = new URLSearchParams({
        client_id: clientID,
        response_type: "code",
        scope: "playlist-modify-public",
        redirect_uri: redirectUrl,
        code_challenge_method: "S256",
        code_challenge: await generateCodeChallenge(codeVerifier),
        state,
    });
    window.location = `https://accounts.spotify.com/authorize?${params}`;
    // The page is navigating away, so callers should never continue.
    return new Promise(() => {});
}

async function exchangeCodeForToken(code, state) {
    const codeVerifier = sessionStorage.getItem(verifierKey);
    const expectedState = sessionStorage.getItem(stateKey);
    sessionStorage.removeItem(verifierKey);
    sessionStorage.removeItem(stateKey);
    window.history.replaceState(null, "", "/");

    // A stale or mismatched callback (e.g. a reloaded URL) just starts a fresh login.
    if (!codeVerifier || state !== expectedState) return redirectToSpotifyLogin();

    const response = await fetch("https://accounts.spotify.com/api/token", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
            grant_type: "authorization_code",
            code,
            redirect_uri: redirectUrl,
            client_id: clientID,
            code_verifier: codeVerifier,
        }),
    });
    if (!response.ok) throw new Error(`Spotify token request failed (${response.status})`);

    const jsonResponse = await response.json();
    accessToken = jsonResponse.access_token;
    window.setTimeout(() => (accessToken = ""), jsonResponse.expires_in * 1000);
    return accessToken;
}

const Spotify = {
    async getAccessToken() {
        if (accessToken) return accessToken;
        if (tokenRequest) return tokenRequest;

        const params = new URLSearchParams(window.location.search);
        const error = params.get("error");
        const code = params.get("code");

        if (error) {
            window.history.replaceState(null, "", "/");
            throw new Error(`Spotify authorization failed: ${error}`);
        }

        if (code) {
            tokenRequest = exchangeCodeForToken(code, params.get("state"))
                .finally(() => (tokenRequest = undefined));
            return tokenRequest;
        }

        return redirectToSpotifyLogin();
    },

    search(term) {
        return Spotify.getAccessToken()
            .then((accessToken) => fetch(`https://api.spotify.com/v1/search?type=track&limit=10&q=${term}`,
            {
                method: "GET",
                headers: {Authorization: `Bearer ${accessToken}`},
            }))
            .then((response) => response.json())
            .then((jsonResponse) => {
                if (!jsonResponse) {
                    console.error("Response error");
                }
                return jsonResponse.tracks.items.map((t) => ({
                    id: t.id,
                    name: t.name,
                    artist: t.artists[0].name,
                    album: t.album.name,
                    uri: t.uri,
                }));
            });
    },

    savePlaylist(name, trackUris) {
        if (!name || !trackUris) return;
        return Spotify.getAccessToken().then((aToken) => {
            const header = {
                Authorization: `Bearer ${aToken}`,
                "Content-Type": "application/json",
            };
            let playlistId;
            return fetch(`https://api.spotify.com/v1/me/playlists`, {
                headers: header,
                method: "post",
                body: JSON.stringify({ name: name }),
            })
                .then((response) => response.json())
                .then((jsonResponse) => {
                    playlistId = jsonResponse.id;
                    return fetch(
                        `https://api.spotify.com/v1/playlists/${playlistId}/items`,
                        {
                            headers: header,
                            method: "post",
                            body: JSON.stringify({ uris: trackUris }),
                        }
                    );
                });
        });
    },
};

export {Spotify}
