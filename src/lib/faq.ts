export interface FaqItem {
  q: string;
  a: string;
}

export const FAQ: FaqItem[] = [
  {
    q: "What is Cinelog?",
    a: "Cinelog is a film diary. Search any movie, rate it, write a review, keep a watchlist, build lists and see what other people think. Think of it as a personal logbook for everything you watch.",
  },
  {
    q: "Is Cinelog free?",
    a: "Yes. Searching, browsing and logging films is free.",
  },
  {
    q: "Where does the movie data come from?",
    a: "Film details, posters, trailers, cast and TMDB ratings come from The Movie Database (TMDB). IMDb and Rotten Tomatoes scores, when shown, come from OMDb. The Cinelog community rating is the average of ratings given by Cinelog users.",
  },
  {
    q: "How do I log a film?",
    a: "Sign in with Google, click Add Film Entry at the top, search for the film, pick a star rating (half stars work), add an optional review and the date you watched it, then save. It will appear in your diary and on the home page.",
  },
  {
    q: "Can I edit or delete an entry?",
    a: "Yes. Open your Diary and use the pencil icon to edit an entry, or open the entry and choose Delete. Saving again for the same film updates your existing entry instead of creating a duplicate.",
  },
  {
    q: "Are my reviews public?",
    a: "Reviews and ratings are public: they show on the film page and on your profile. Lists can be made private when you create them. Your watchlist is visible only to you.",
  },
  {
    q: "How do I hide spoilers?",
    a: "Tick the Contains spoilers box when you write a review. The text will be blurred for other people until they choose to reveal it.",
  },
  {
    q: "Where can I watch a film?",
    a: "Every film page has a Where to watch panel showing streaming, rental and purchase options for India, based on TMDB's watch provider data.",
  },
  {
    q: "What is Ask AI?",
    a: "Describe a mood or a kind of film, for example a dark but cute animated movie, and the AI suggests films that fit. Each suggestion is matched to a real film page so you can open it, check the trailer and add it to your watchlist.",
  },
  {
    q: "How do I sign in?",
    a: "Cinelog currently uses Google sign-in. Use the login icon in the sidebar, choose your Google account, and your profile is created automatically.",
  },
];