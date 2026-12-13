from django.db import models
class Course(models.Model):
    code = models.CharField(max_length=20, unique=True)
    title = models.CharField(max_length=150)
    fee = models.PositiveIntegerField(default=0)
