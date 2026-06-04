# Movie Browser

A React Native mobile app for discovering movies. Browse trending films, search any title, view full details with cast, and save your favourites — all with a clean dark UI.

![Movie Browser Screenshot](screenshot.png)

## Features

- **Home** — Trending this week (horizontal banner) + Popular movies (2-column grid)
- **Search** — Live search with 500ms debounce, clear button
- **Movie Detail** — Backdrop image, poster, rating ⭐, genres, overview, budget/box office, full cast row, similar movies
- **Favourites** — Save/unsave any movie with the ❤️ button, persisted locally with AsyncStorage
- **Tab navigation** — 🎬 Home · 🔍 Search · ❤️ Favourites

## Setup

### 1. Get a free TMDB API key
1. Go to [themoviedb.org](https://www.themoviedb.org) and create a free account
2. Settings → API → Request an API Key → Developer
3. Copy your **API Key (v3 auth)**

### 2. Add the key
Open `src/api.js` and replace `YOUR_TMDB_API_KEY` on line 4:
```js
const API_KEY = 'paste_your_key_here';
```

### 3. Install and run
```bash
# Install dependencies
npm install

# Start Expo
npx expo start
```

Then scan the QR code with **Expo Go** (free app on iOS / Android).

## Tech Stack

- **React Native** — cross-platform mobile framework
- **Expo** — build toolchain and managed workflow
- **React Navigation** — bottom tab + native stack navigation
- **AsyncStorage** — local persistence for favourites
- **Expo Linear Gradient** — gradient overlays on cards
- **TMDB API** — free movie database API

## Project Structure

```
movie-browser/
├── App.js                  # Navigation setup (tabs + stacks)
├── src/
│   ├── api.js              # TMDB API calls
│   ├── storage.js          # AsyncStorage favourites helper
│   ├── theme.js            # Shared colors
│   └── screens/
│       ├── HomeScreen.js   # Trending + Popular grid
│       ├── SearchScreen.js # Search with debounce
│       ├── DetailScreen.js # Full movie details
│       └── FavoritesScreen.js
```

## Topics

`react-native` `expo` `mobile-app` `tmdb-api` `javascript` `movie-app` `react-navigation`
