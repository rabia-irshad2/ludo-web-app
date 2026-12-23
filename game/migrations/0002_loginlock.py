from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [('game', '0001_initial')]
    operations = [migrations.CreateModel(name='LoginLock', fields=[
        ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
        ('key', models.CharField(max_length=220, unique=True)),
        ('fails', models.PositiveSmallIntegerField(default=0)),
        ('until', models.DateTimeField(blank=True, null=True))])]
