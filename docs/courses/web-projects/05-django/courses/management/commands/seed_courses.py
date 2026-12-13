from django.core.management.base import BaseCommand
from courses.models import Course
class Command(BaseCommand):
    help = "Insert fictional training courses"
    def handle(self, *args, **options):
        for code, title, fee in [("WEB", "Web Development", 0), ("PHOTO", "Photography", 15000)]:
            Course.objects.get_or_create(code=code, defaults={"title":title,"fee":fee})
        self.stdout.write("Sample courses ready.")
