import type { Shelf } from "./books";

/** A few words for each list, so every page says something of its own. */
export const movieGuides: Record<string, string> = {
  "": "One list for when any genre will do. These are the popular films that critics, award juries and IMDb voters all agree on, with the highest rated at the top.",
  Action: "Good action is about knowing where everyone is standing. These films keep the geography clear, so every chase, fight and escape lands. Start near the top if you want one that also has a story worth following.",
  Adventure: "Long journeys, unfamiliar places and people who come back changed. Many of these run well past two hours, so check the runtime before you press play on a weeknight.",
  Animation: "Not only for children. The list mixes family films with ones that deal with grief, growing up and war, so read the plot first if you are choosing for young kids.",
  Comedy: "Comedy ages faster than any other genre, so a high rating years later means the jokes still work. Expect plenty that are funny and sad at once, not only laugh-a-minute films.",
  Crime: "Heists, detectives, families you shouldn't cross. Most of these care more about why people do it than who did it. Many are violent, so they suit a late evening better than a family one.",
  Drama: "The widest genre there is, which makes a ranked list useful. These are films carried by acting and writing. Several are heavy, so pick by mood as much as by rating.",
  Fantasy: "Worlds with their own rules. The best ones explain just enough and then get on with the story. If you like a series, the entries here are often its strongest chapters.",
  Horror: "Ratings for horror run lower than for other genres, so anything high on this list has won over people who don't usually like being scared. The older ones lean on dread, the newer ones on shocks.",
  Mystery: "Films that hold something back. Avoid trailers and plot summaries for these if you can, because a surprise is half the point. Several reward a second watch once you know the answer.",
  Romance: "Love stories that earn the ending, happy or not. The list runs from old Hollywood to recent films, and a good share of them are also comedies or tragedies.",
  "Sci-Fi": "Big questions with spaceships, or sometimes with one room and a good idea. If you are new to the genre, start with a film from the last thirty years and work backwards.",
  Thriller: "Tension first. These keep tightening until the last act, so they are best watched in one sitting with your phone in another room.",
  War: "Hard to watch and hard to forget. Most of these follow a few people rather than whole battles, and many are based on real events.",
  Western: "Wide skies, few words and slow standoffs. The genre peaked decades ago, so many of these are older films. Give them ten minutes to set their pace.",
};

export const animeGuides: Record<string, string> = {
  Action: "The genre most people start with. Long-running shows can pass a hundred episodes, so check the episode count first. A 12 or 24 episode series is an easier way in.",
  Adventure: "Quests, crews and maps with blank edges. These shows take their time with the world, and the friendships matter as much as the destination.",
  Comedy: "From quiet school jokes to complete chaos. Subtitles often keep wordplay that dubs have to replace, so try both for an episode and see which makes you laugh.",
  Drama: "Stories about loss, ambition and growing up, with fewer fights and more consequences. Several of these are known for making people cry, so choose your evening.",
  Fantasy: "Magic schools, demon kings and ordinary people waking up in another world. If that last idea feels worn out, look for the older titles on this list.",
  Horror: "Animation can show things live action can't, and these use it. Expect gore in some and slow dread in others. They are made for adults, so not one for young viewers.",
  Mystery: "Detectives, locked rooms and secrets that take a whole season to come out. Watch in order and stay off the comments, because spoilers are everywhere.",
  Romance: "Slow confessions, school festivals and the occasional gut punch. Many end before the couple gets together, so the source manga is often the next step.",
  "Sci-Fi": "Giant robots, time travel and cities run by machines. This is where anime gets most ambitious, and some of these influenced Hollywood science fiction.",
  "Slice of Life": "Small days, told well. Very little happens and that is the appeal. Good for winding down, and most episodes work one at a time.",
  Sports: "You don't need to care about the sport. These are about training, teams and losing well, and the matches are paced like fight scenes.",
  Supernatural: "Ghosts, spirits and curses in an otherwise normal world. The genre covers gentle folk tales as well as brutal battles, so read the summary first.",
  Thriller: "Mind games, countdowns and characters who are always a step ahead. Most are short enough for a weekend, and hard to stop once they start.",
};

export const bookGuides: Record<Shelf, string> = {
  best: "The novels that the most readers agree on. Each one here has at least 200 ratings on Open Library, so a handful of fans can't push a book up the list.",
  "sci-fi": "First contact, far futures and ideas you'll still be chewing on next week. The mix covers classics and recent releases, and several are the first book in a longer series.",
  fantasy: "From cosy magic schools to thousand-page epics. Check whether a book opens a series before you start, because many of these do.",
  mystery: "Detectives, unreliable narrators and houses with too many rooms. Some are pure puzzles and some are closer to horror, so the blurbs are worth a look.",
  romance: "Slow burns, sharp dialogue and a few classics that started it all. How explicit they are varies a lot, so check a review if that matters to you.",
  horror: "Books that work after the light is off. Some rely on ghosts, others only on people, and the quieter ones tend to stay with you longest.",
  classics: "Old books that are still a good read, not homework. Most are out of copyright, so you can often borrow or download them free and legally.",
};
