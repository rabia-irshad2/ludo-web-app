import json
from django.utils.http import url_has_allowed_host_and_scheme
from django.conf import settings
from django.contrib.auth.models import User
from google.auth.transport import requests as google_requests
from google.oauth2 import id_token
from django.contrib.auth import login
from django.contrib.auth.decorators import login_required
from django.http import JsonResponse
from django.shortcuts import render, redirect
from django.views.decorators.csrf import ensure_csrf_cookie
from django.views.decorators.http import require_POST
from .forms import SignupForm
from .models import MatchResult


def home(request):
    return render(request, 'home.html')


def lobby(request):
    return render(request, 'lobby.html')


@ensure_csrf_cookie
def play(request):
    return render(request, 'game.html')


def signup(request):
    form = SignupForm(request.POST or None)
    if request.method == 'POST' and form.is_valid():
        login(request, form.save())
        nxt = request.POST.get('next', '')
        return redirect(nxt if url_has_allowed_host_and_scheme(nxt, {request.get_host()}) else 'lobby')
    return render(request, 'auth.html', {'form': form, 'title': 'Create your account', 'btn': 'Sign up',
                                         'alt': 'Already have an account?', 'alt_url': 'login', 'alt_text': 'Log in'})


@login_required
def profile(request):
    matches = request.user.matches.all()
    total, wins = matches.count(), matches.filter(you_won=True).count()
    return render(request, 'profile.html', {'recent': matches[:10], 'total': total, 'wins': wins,
                                            'rate': round(wins * 100 / total) if total else 0})


@require_POST
def save_result(request):
    """Called by ludo.js when a game ends. The account holder always plays the Red seat."""
    if not request.user.is_authenticated:
        return JsonResponse({'saved': False})
    try:
        d = json.loads(request.body)
        if not isinstance(d, dict):
            raise ValueError
        MatchResult.objects.create(
            user=request.user, winner=str(d.get('winner', ''))[:12], you_won=bool(d.get('you_won')),
            players=min(max(int(d.get('players', 4)), 2), 4), bots=min(max(int(d.get('bots', 0)), 0), 3),
            moves=min(max(int(d.get('moves', 0)), 0), 100000))
    except (ValueError, TypeError, OverflowError):
        return JsonResponse({'error': 'Invalid data'}, status=400)
    return JsonResponse({'saved': True})


@require_POST
def google_login(request):
    """The browser signs in with Firebase; the server checks the token before creating a session."""
    project = settings.FIREBASE_PROJECT_ID
    try:
        token = json.loads(request.body)['token']
        info = id_token.verify_firebase_token(token, google_requests.Request(), audience=project)
        if (info['iss'] != f'https://securetoken.google.com/{project}'
                or info['firebase']['sign_in_provider'] != 'google.com'):
            raise ValueError
        uid = info['sub']
    except Exception:
        return JsonResponse({'error': 'Google sign-in could not be verified.'}, status=400)
    user, created = User.objects.get_or_create(username=f'g_{uid}'[:150], defaults={
        'email': info.get('email', ''), 'first_name': info.get('name', '')[:30]})
    if created:
        user.set_unusable_password()
        user.save()
    elif user.has_usable_password() or not user.is_active:
        return JsonResponse({'error': 'This account cannot use Google sign-in.'}, status=403)
    login(request, user, backend='django.contrib.auth.backends.ModelBackend')
    return JsonResponse({'ok': True})


def friends(request):
    return render(request, 'friends.html')
