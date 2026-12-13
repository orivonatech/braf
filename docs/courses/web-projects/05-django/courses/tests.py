from django.test import TestCase
from django.core.management import call_command
from .models import Course
class CatalogTests(TestCase):
    def test_empty(self):
        self.assertContains(self.client.get("/courses/"), "No courses are available.")
    def test_list(self):
        Course.objects.create(code="WEB",title="Web Development",fee=0)
        self.assertContains(self.client.get("/courses/"),"Web Development")
    def test_escaping(self):
        Course.objects.create(code="X",title="<script>",fee=0)
        self.assertContains(self.client.get("/courses/"),"&lt;script&gt;")
        self.assertNotContains(self.client.get("/courses/"),"<script>")
    def test_missing(self):
        self.assertEqual(self.client.get("/missing/").status_code,404)
    def test_seed_repeatable(self):
        call_command("seed_courses")
        call_command("seed_courses")
        self.assertEqual(Course.objects.count(),2)
