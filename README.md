# Ludo Royale - UI/UX + Django Frontend (Member 1 and Member 3)

## Run
    python -m venv venv
    venv\Scripts\activate          # Windows   (Mac/Linux: source venv/bin/activate)
    pip install django
    python manage.py migrate
    python manage.py runserver
Open http://127.0.0.1:8000/

## Pages
/ home | /lobby/ game setup | /play/ game board | /login/ | /signup/ | /logout/ (POST)

## Files (Member 3 - Django frontend)
game/templates/   base, home, auth (login+signup), lobby, game
game/static/css/style.css   design system
game/static/js/ludo.js      board, dice, tokens, bots, rules
game/forms.py, views.py, urls.py

## Integration points for Member 2 (backend) and Member 4 (Firebase)
ludo.js calls window.LUDO_HOOKS.onMove({color, token, roll, progress}) after every move.
Define it in game.html to send moves to Django APIs or Firebase.

## Design spec (Member 1 - copy into Figma as Styles/Variables)
Colours : Background #0B2E3A | Surface #12404F | Line #1E5A6E | Text #F2FAFF | Muted #8FB8C7 | Accent #FFB703
Tokens  : Red #E63946 | Green #2BA84A | Yellow #FFC300 | Blue #2F6FED
Fonts   : Fredoka 600/700 (headings, buttons, dice) + Karla 400/700 (body)
Scale   : 72 / 40 / 24 / 17 / 14 px | Radius: 10 inputs, 12 buttons, 14 panels, 16 board
Board   : 15x15 grid, 52-square track, 4 bases (6x6), 5-square home columns, centre 3x3, stars on safe squares
Screens : Home, Login, Sign up, Lobby, Game, Winner modal (+ mobile frames at 390px)
Components: Button (primary/ghost/small), Input, Select, Player row (idle/active), Die (idle/rolling), Token (normal/movable), Board cell

## Pro upgrade (v2)
- Light/Dark theme (remembered), sticky nav, footer, accessible focus states and skip link
- Game HUD: per-player progress bars, move history, last-move highlight, numbered tokens
- Sound effects (toggle), Normal/Fast speed, Rules popup, Restart
- Keyboard play: Space rolls, Tab to a glowing token + Enter moves it
- Django: MatchResult model, /api/result/ (CSRF-protected JSON), /profile/ stats page, admin, 404 page
- Account holder always plays the Red seat (wins are counted for Red + Human)
After pulling this version run:  python manage.py migrate

## v3 additions
- Move prediction: each player card shows the chance of capture / reaching home / leaving base on the next roll, plus the risk of being captured. After a human rolls, a dashed ring marks the suggested token. Toggle with "Predict".
- Firebase: game/static/js/firebase-sync.js saves finished games to Firestore ("matches"). Paste apiKey, messagingSenderId and appId from the Firebase console to activate it.
- Suggested Firestore rules (test, Member 5 should tighten):
    match /matches/{id} { allow read: if true; allow create: if request.resource.data.winner is string && request.resource.data.winner.size() < 13; allow update, delete: if false; }
