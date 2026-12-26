# Jamming_React Project

## Description
The purpose of this project is to build a React Web Application using the knowledge of React components, passing states, and Requests with APIs. The user of this web application should be able to search the Spotify library, create a custom playlist, and then save it to their own Spotify account. The project was developed for the React Jamming Practice Portfolio Project, which is part of the Full-Stack Engineer Career Path in Codecademy.

## Project Goals
+ Build a web app using React
+ Version control the app with Git and host the repository on GitHub
+ Integrate with Spotify or another API
+ Deploy the app 
+ Develop locally on a computer

## Features
+ Users can search for songs by song title, artist, and album
+ Users can see information about each song which includes the song title, artist, and album
+ Users can export their custom made playlist to their personal Spotify account

## Technologies
+ HTML
+ CSS
+ JavaScript
+ HTTP Requests and Responses
+ Node.js
+ Git
+ React
+ Authentication

## How to use
To view the website, click the following link:
```
https://ayalajamming.netlify.app/
```
Once on the site:
1. Search for music in the search bar and click on 'SEARCH'
2. Login to user's Spotify account
3. Add to the playlist using the '+' and '-' buttons beside the tracks
4. Name the playlist
5. Once finished, click 'SAVE TO SPOTIFY'

## Status
The goals for the assignment have been completed as of May 8th, 2024. Additional components for this project are under consideration.

## What I'd Do Differently Now
*Looking back in December 2026. The code is intentionally left as I wrote it in May 2024 so it shows where I was at the time.*

### Authentication & API
+ **Use Authorization Code with PKCE instead of the implicit grant.** The app reads `access_token` straight out of the URL (`response_type=token`), which exposes the token in browser history. Spotify has since removed the implicit grant entirely (November 2025).
+ **Don't redirect in the middle of an action.** `getAccessToken()` sends the user to Spotify whenever there's no token, including partway through a search, so the search term is lost. I'd add an explicit "Connect Spotify" step and keep auth state in React.
+ **Encode user input.** The search term is put into the URL without `encodeURIComponent`, so queries containing `&`, `#`, or `?` break.
+ **Handle errors.** Nothing checks `response.ok`, so an expired token or rate limit shows up as `Cannot read properties of undefined`. I'd replace the nested `.then()` chains with `async`/`await`, `try`/`catch`, and visible loading and error states.

### React
+ **Don't ship placeholder data.** Both lists start with hard-coded example tracks that have no `uri`, so saving without removing them sends `undefined` to Spotify. Their `id`s (1, 2, 3) also collide across the two lists.
+ **Keep the playlist name input controlled.** The input uses `defaultValue="Name Your Playlist Here!"` while state starts as `"Name Your Playlist Here"`, so they disagree, and after saving the state resets but the input doesn't.
+ **Return consistent types.** `Spotify.savePlaylist()` returns `undefined` when the name is empty, but `App` always calls `.then()` on the result, so clearing the name and clicking save throws.
+ **Give feedback in the UI, not the console.** Adding a duplicate track is silently ignored (it only `console.log`s). I'd hide or disable tracks that are already in the playlist.

### Tooling & Hygiene
+ `package.json` lists a stray `"-"` package and `npm` itself as dependencies, leftovers from mistyped install commands.
+ Remove the leftover scaffold comments, fix the "Seach Results" typo, use semantic markup (`<footer>`, `aria-label`s on the `+`/`-` buttons), and use CSS for spacing instead of `<br>`.
+ Write tests. Testing Library and `setupTests.js` are installed but unused.
+ Start with Vite instead of Create React App, which has since been deprecated.

## License
This Project has an MIT License.

## Disclaimers
This project was bootstrapped with [Create React App](https://github.com/facebook/create-react-app).