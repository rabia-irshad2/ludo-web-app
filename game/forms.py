from datetime import timedelta
from django import forms
from django.utils import timezone
from django.contrib.admin.forms import AdminAuthenticationForm
from .models import LoginLock
from django.contrib.auth.forms import UserCreationForm, AuthenticationForm
from django.contrib.auth.models import User


class Styled:
    def style(self):
        for f in self.fields.values():
            f.widget.attrs.update({'class': 'input', 'placeholder': f.label})


class SignupForm(Styled, UserCreationForm):
    email = forms.EmailField(required=True)

    class Meta(UserCreationForm.Meta):
        model = User
        fields = ('username', 'email')

    def __init__(self, *a, **k):
        super().__init__(*a, **k)
        self.style()

    def save(self, commit=True):
        user = super().save(commit=False)
        user.email = self.cleaned_data['email']
        if commit:
            user.save()
        return user


class Lockout:
    """3 wrong passwords are allowed; the 4th locks this username + IP for 10 minutes."""
    def clean(self):
        name = (self.cleaned_data.get('username') or '').lower()[:150]
        ip = self.request.META.get('REMOTE_ADDR', '') if self.request else ''
        lock, _ = LoginLock.objects.get_or_create(key=f'{name}|{ip}')
        now = timezone.now()
        if lock.until and lock.until > now:
            mins = int((lock.until - now).total_seconds() // 60) + 1
            raise forms.ValidationError(f'Login limit reached. Try again in {mins} minutes.')
        try:
            data = super().clean()
        except forms.ValidationError:
            lock.fails, lock.until = lock.fails + 1, None
            if lock.fails >= 4:
                lock.fails, lock.until = 0, now + timedelta(minutes=10)
                lock.save()
                raise forms.ValidationError('Login limit reached. Try again in 10 minutes.')
            lock.save()
            raise forms.ValidationError(f'Wrong username or password. Attempts left before limit: {3 - lock.fails}.')
        lock.delete()
        return data


class LockedAdminForm(Lockout, AdminAuthenticationForm):
    pass


class LoginForm(Lockout, Styled, AuthenticationForm):
    def __init__(self, *a, **k):
        super().__init__(*a, **k)
        self.style()
