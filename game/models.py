from django.conf import settings
from django.db import models


class LoginLock(models.Model):
    key = models.CharField(max_length=220, unique=True)
    fails = models.PositiveSmallIntegerField(default=0)
    until = models.DateTimeField(null=True, blank=True)


class MatchResult(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='matches')
    winner = models.CharField(max_length=12)
    you_won = models.BooleanField(default=False)
    players = models.PositiveSmallIntegerField(default=4)
    bots = models.PositiveSmallIntegerField(default=0)
    moves = models.PositiveIntegerField(default=0)
    played_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-played_at']

    def __str__(self):
        return f'{self.user} - {self.winner} ({self.played_at:%Y-%m-%d})'
