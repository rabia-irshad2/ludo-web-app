from django.contrib import admin
from .models import MatchResult


@admin.register(MatchResult)
class MatchResultAdmin(admin.ModelAdmin):
    list_display = ('user', 'winner', 'you_won', 'players', 'bots', 'moves', 'played_at')
    list_filter = ('you_won', 'players')

from .forms import LockedAdminForm
admin.site.login_form = LockedAdminForm
