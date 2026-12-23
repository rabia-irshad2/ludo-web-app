from django.contrib.auth.models import User
from django.test import TestCase


class SecurityTests(TestCase):
    def setUp(self):
        User.objects.create_user('ali', password='Str0ng!pass99')

    def login(self, password):
        return self.client.post('/login/', {'username': 'ali', 'password': password})

    def test_fourth_wrong_password_locks(self):
        for _ in range(3):
            self.assertContains(self.login('bad'), 'Wrong username or password')
        self.assertContains(self.login('bad'), 'Try again in 10 minutes')
        self.assertContains(self.login('Str0ng!pass99'), 'Login limit reached')

    def test_pages_open(self):
        for url in ['/', '/login/', '/signup/', '/lobby/', '/friends/', '/play/']:
            self.assertEqual(self.client.get(url).status_code, 200, url)

    def test_bad_result_data(self):
        self.client.login(username='ali', password='Str0ng!pass99')
        r = self.client.post('/api/result/', '[1]', content_type='application/json')
        self.assertEqual(r.status_code, 400)

    def test_fake_google_token(self):
        r = self.client.post('/api/google-login/', '{"token":"x"}', content_type='application/json')
        self.assertEqual(r.status_code, 400)
