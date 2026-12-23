# Security SOPs: Ludo Royale

## 1. Passwords and login
- Never store or share passwords in plain text. Django stores them hashed.
- 3 wrong passwords are allowed; the 4th locks that username + IP for 10 minutes.

## 2. Secrets
- Never commit SECRET_KEY or .env. On a live site set SECRET_KEY, DEBUG=False and ALLOWED_HOSTS.
- The old key is in Git history, so never use it again.

## 3. Firebase
- Publish restrictive Firestore rules; never leave test mode on.
- The server verifies every Google token before creating a session.

## 4. Code changes
- Work on your own branch and open a Pull Request. No force push.
- Run `python manage.py test` before merging.

## 5. Incidents
- Report to the security member, change affected keys, write down what happened and the fix.

## Open risk (High)
The game runs in the browser, so dice and wins can be faked. Fix: move game logic to the server.
