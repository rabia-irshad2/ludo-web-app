from django import forms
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


class LoginForm(Styled, AuthenticationForm):
    def __init__(self, *a, **k):
        super().__init__(*a, **k)
        self.style()
