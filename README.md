# Movie Browser

A React Native mobile app for discovering movies. Browse trending films, filter by genre, search any title, watch trailers, and save favourites — all with a clean dark UI.

![Movie Browser Screenshot](screenshot.png)

## Features

### Home
- Trending this week (horizontal banner cards)
- Popular movies in a 2-column poster grid
- Genre filter chips (Action, Comedy, Horror, etc.)
- Sort by 🔥 Popular · ⭐ Top Rated · 🆕 New Releases
- Infinite scroll with automatic pagination
- Skeleton loading animations while fetching

### Search
- Live search with 500ms debounce
- Persistent search history — tap to re-search, swipe to remove
- Clear all history button

### Movie Detail
- Backdrop image with gradient overlay
- Poster, rating ⭐, genres, overview, runtime, release year
- Budget and box office stats
- Full cast row with profile photos
- Similar movies row
- ▶ Watch Trailer — opens official YouTube trailer
- ↗ Share — native share sheet with title, rating, and TMDB link

### Favourites
- Heart ❤️ any movie to save it
- Persisted locally with AsyncStorage
- Updates instantly when you unfavourite from the detail screen

## How to Run

```bash
git clone https://github.com/LonithaPerera/movie-browser
cd movie-browser
npm install
npx expo start
```

Scan the QR code with **Expo Go** (free on iOS / Android).

> The TMDB API key is already configured in `src/api.js`.

## Tech Stack

- **React Native** — cross-platform mobile framework
- **Expo SDK 54** — build toolchain and managed workflow
- **React Navigation** — bottom tab + native stack navigation
- **AsyncStorage** — local persistence for favourites and search history
- **Expo Linear Gradient** — gradient overlays
- **TMDB API** — free movie database ([themoviedb.org](https://www.themoviedb.org))

## Project Structure

```
movie-browser/
├── App.js                      # Navigation setup
├── src/
│   ├── api.js                  # All TMDB API calls
│   ├── storage.js              # Favourites + search history
│   ├── theme.js                # Shared colors
│   ├── components/
│   │   └── Skeleton.js         # Loading skeleton animations
│   └── screens/
│       ├── HomeScreen.js       # Trending + genre filter + infinite scroll
│       ├── SearchScreen.js     # Search + history
│       ├── DetailScreen.js     # Full movie details + trailer + share
│       └── FavoritesScreen.js  # Saved movies
```

## Topics

`react-native` `expo` `mobile-app` `tmdb-api` `javascript` `movie-app` `react-navigation` `android` `ios`
