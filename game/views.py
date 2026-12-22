import json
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
        return redirect('lobby')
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
        MatchResult.objects.create(
            user=request.user, winner=str(d.get('winner', ''))[:12], you_won=bool(d.get('you_won')),
            players=min(max(int(d.get('players', 4)), 2), 4), bots=min(max(int(d.get('bots', 0)), 0), 3),
            moves=min(max(int(d.get('moves', 0)), 0), 100000))
    except (ValueError, TypeError):
        return JsonResponse({'error': 'Invalid data'}, status=400)
    return JsonResponse({'saved': True})
