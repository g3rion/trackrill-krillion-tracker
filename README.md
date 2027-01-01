# Trackrill

**Trackrill** is a stat tracker for [Krillion](https://krillion.io), the daily trivia dive where every round asks you to name something and the rarest valid answer scores the most. Krillion shows you one day at a time. Trackrill keeps all your dives together and turns them into stats, trends and fun facts, so you can see how deep you really go and which kinds of questions suit you.

**Open it:** https://g3rion.github.io/trackrill-krillion-tracker/

Not affiliated with Krillion.

![My stats: the latest dive, main figures and the daily score chart](docs/screenshots/my-stats.png)

_All screenshots show made-up dives, questions and players._

## How it works

1. Finish your daily dive on krillion.io.
2. Copy the whole results page. On a computer: Ctrl+A, then Ctrl+C. On a phone: press and hold on the page text, choose Select All, then Copy.
3. In Trackrill, go to **Add day** and tap **Paste from clipboard** (or paste into the box). On Android, once Trackrill is installed, you can instead select the results text, tap **Share** and pick **Trackrill**.
4. Check the categories it guessed, fix any that are marked "check", tag Polish answers (it suggests likely ones), and save. It learns from your fixes, so the same question or similar ones are guessed right next time.

You don't need a paid Krillion plan or its archive. Add each day right after you play and your history builds up one dive at a time. If you do have archive access, you can paste past days too, several at once. If you'd rather not paste, you can log just the score.

## What you get

### My stats

- **Latest dive:** your score with its bearing (Plankton to One in a krillion), best catches, and how the day compares to your usual.
- **Main figures:** days played, average, best score, your last 7 dives, your last 14 or 30 next to the ones before, and how much better than other players you usually do.
- **Your catch:** how often each answer tier came up (Miss, Plankton, Schooler, Rare, Deep cut, One in a krillion).
- **Daily score trend** with a 7-day average, an optional 30-dive average and the bearing bands behind it. Drag across it to zoom.
- **Recap:** the previous Monday to Sunday, or any month, with your average, best dive, best catch, and strongest and toughest category.
- **Personal records:** best dive, most Deep cuts in one dive, longest run of 300+ scores, best week and more.
- **Badges:** 25 badges that each grow through 8 pixel creatures, from Krill to Leviathan, plus secret ones to find.
- **Goals:** set your own targets, such as a month's average.
- **Share card:** an image of any dive (score, bearing and the tier of each round) to post in a chat. The front shows no questions or answers, so it doesn't spoil the day. Flip it for a side with the questions, answers and points.
- **Strengths and weaknesses:** a skill web and table with your average points per answer in Geography, Brands & tech, Entertainment, Sports, Food & drink, Nature & science, People & society, and Everyday & general, with your last 30 days drawn over your all-time shape. Tap a category to open its own page.
- **Question types:** where you score and where you struggle, including sub-topics and question formats.
- **Fun stats** that rotate, and a **depth journey** with the landmarks your total depth has passed, like the Eiffel Tower and Mount Everest.
- Stats unlock as you add more days, so nothing shows up before there's enough data to mean something.

![Strengths and weaknesses: a skill web and a table with the average per category](docs/screenshots/strengths.png)

### Explore and History

- **Explore:** browse every question by category and tier with search and filters, compare any two periods or months, build your own stat, and see the questions that got away and every answer you've reused. Averages by weekday show up once the difference is more than chance.
- **History** as a list (with search and filters) or a calendar, with a full view of any day. Edit or delete a day (with Undo), and add a short note to it.

![Explore: every question in a category, best answers first](docs/screenshots/questions.png)

### Friends

Paste the friends leaderboard to get rankings, your record against each player, a history of past days, everyone's answers side by side for each question, and a summary of the day, which you can copy as text for your group. Everything is kept on your device. Friends who also use Trackrill can swap cards with their overall numbers.

![Friends: everyone's answers to each question of the day](docs/screenshots/friends-day.png)

![Friends: rankings from the pasted leaderboards](docs/screenshots/friends-rankings.png)

## The app

<p>
<img src="docs/screenshots/phone-my-stats.png" width="24%" alt="My stats on a phone">
<img src="docs/screenshots/phone-add-day.png" width="24%" alt="Adding a day: the pasted results, ready to save">
<img src="docs/screenshots/phone-calendar.png" width="24%" alt="The calendar in the dark theme">
<img src="docs/screenshots/phone-badges.png" width="24%" alt="Badges in the dark theme">
</p>

- **New here?** The empty My stats page offers a short tutorial (with practice dives that aren't saved) and example stats from made-up dives.
- **Install it:** Chrome, Edge and Samsung Internet show an **Install app** button. Firefox for Android: menu, then **Install**. On iPhone, open it in Safari, tap **Share**, then **Add to Home Screen**. After your first save, Trackrill shows the steps for your browser.
- **Works offline** after the first visit.
- **Light and dark themes** (in Settings), and a layout that works on phones.
- **A living sea** behind every page, as deep as your score today, with animals you can tap. It changes with the time of day and the season. In Settings you can set its detail, hold it still or turn it off.
- **Shortcuts:** long-press the app icon for "Add today's dive" or "Calendar" (Chrome on Android).
- Updates arrive automatically. When a new version is ready, a **Reload now** prompt appears, and big updates open a short "What's new" note.

## Your data

- Everything stays in your own browser on your own device. There are no accounts, no server and no tracking, and the app is set up so it can't send your data anywhere.
- Data doesn't sync between devices or browsers. To move it, tap **Send backup** in Settings on the old device and send the file to yourself. On the new device, share the file to Trackrill (Android, installed) or use **Import backup** in Settings. On a computer, use **Download backup file** and send the file it saves. The **Move your dives here** guide shows the steps for your browser.
- Clearing your browser data deletes your dives, so keep a backup. Trackrill reminds you once 7 dives aren't in a backup, and on phones you can save a backup straight to Files or Drive.
- On iPhone, install the app (Share, then Add to Home Screen). Safari can clear a website's data after 7 days without a visit, but installed apps keep theirs.

## Changes

See [CHANGELOG.md](CHANGELOG.md).

## Credits

Charts by [Chart.js](https://www.chartjs.org) 4.4.1 (MIT License).

The screenshots come from [docs/screenshots.js](docs/screenshots.js), which fills the app with the invented data in [docs/sample-data.js](docs/sample-data.js). Run it again to retake them.
