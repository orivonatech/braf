// Original instructional visual flows, adapted from the prepared BRAF course.
export const webCourseDemos=[
  {
    "title": "Internet, World Wide Web and browsers",
    "name": "Web request",
    "steps": [
      "Browser opens URL",
      "Server processes request",
      "Browser renders response"
    ],
    "example": "Browser → HTTP request → Web server → HTTP response → Browser."
  },
  {
    "title": "URLs, MIME types, HTTP and HTTPS",
    "name": "Secure HTTP exchange",
    "steps": [
      "Parse URL",
      "Send HTTPS request",
      "Read status and media type"
    ],
    "example": "GET /courses → server → 200 OK + Content-Type: text/html → browser renders page."
  },
  {
    "title": "PHP setup, syntax and variables",
    "name": "PHP variable and function",
    "steps": [
      "Assign $course",
      "Pass value to label()",
      "Return course label"
    ],
    "example": "<?php\n$course = 'Web development';\nfunction label($name) { return 'Course: ' . $name; }\necho label($course);\n?>\nExpected: Course: Web development"
  },
  {
    "title": "PHP data types and strings",
    "name": "PHP values and types",
    "steps": [
      "Create typed values",
      "Inspect with var_dump",
      "Compare search result strictly"
    ],
    "example": "<?php\n$price = 1500;\n$items = ['PHP', 'JSP'];\nvar_dump($price, $items);\necho strpos('PHP course', 'PHP') === 0 ? 'Found' : 'Missing';\n?>"
  },
  {
    "title": "PHP operators and decision making",
    "name": "PHP decision",
    "steps": [
      "Read integer fee",
      "Evaluate fee condition",
      "Display Free, Paid or Invalid"
    ],
    "example": "<?php\n$fee = 0;\n$status = ($fee === 0) ? 'Free' : 'Paid';\nif ($fee < 0) { echo 'Invalid'; }\nelse { echo $status; }\n?>\nExpected: Free"
  },
  {
    "title": "PHP loops and functions",
    "name": "PHP iteration",
    "steps": [
      "Initialize total",
      "Visit each array element",
      "Return calculated total"
    ],
    "example": "<?php\nfunction total($fees) {\n  $sum = 0;\n  foreach ($fees as $fee) { $sum += $fee; }\n  return $sum;\n}\necho total([1000, 2000, 3000]);\n?>\nExpected: 6000"
  },
  {
    "title": "MVC design and PHP frameworks",
    "name": "MVC flow",
    "steps": [
      "Controller receives request",
      "Model retrieves course data",
      "View renders course list"
    ],
    "example": "Browser → Controller → Model → Controller → View → Browser."
  },
  {
    "title": "Servlets, containers and MVC",
    "name": "Servlet controller",
    "steps": [
      "Browser sends request",
      "Container dispatches to servlet",
      "Servlet returns response"
    ],
    "example": "Client → Servlet container → HttpServlet → Model / View → Response."
  },
  {
    "title": "Servlet lifecycle and configuration",
    "name": "Servlet lifecycle",
    "steps": [
      "Container calls init",
      "service handles requests",
      "Container calls destroy"
    ],
    "example": "Load → init() → service() for each request → destroy()."
  },
  {
    "title": "HTTP requests, forms and responses",
    "name": "Servlet form request",
    "steps": [
      "Read code parameter",
      "Validate input",
      "Return 200 or 400"
    ],
    "example": "protected void doGet(HttpServletRequest req, HttpServletResponse res) throws IOException {\n  String code = req.getParameter(\"code\");\n  res.setContentType(\"text/plain;charset=UTF-8\");\n  if (code == null || code.isBlank()) { res.setStatus(400); res.getWriter().print(\"Course code required\"); return; }\n  res.getWriter().print(\"Requested: \" + code);\n}"
  },
  {
    "title": "JDBC architecture and database queries",
    "name": "JDBC query",
    "steps": [
      "Prepare SQL with placeholder",
      "Bind course code",
      "Read ResultSet"
    ],
    "example": "try (PreparedStatement ps = conn.prepareStatement(\"SELECT title FROM courses WHERE code = ?\")) {\n  ps.setString(1, code);\n  try (ResultSet rs = ps.executeQuery()) {\n    while (rs.next()) { System.out.println(rs.getString(\"title\")); }\n  }\n}\nAssumes an existing Connection and courses table."
  },
  {
    "title": "Passing control and data between pages",
    "name": "Forwarding a request",
    "steps": [
      "Set request attribute",
      "Dispatcher forwards request",
      "JSP reads model data"
    ],
    "example": "req.setAttribute(\"courseTitle\", title);\nreq.getRequestDispatcher(\"/WEB-INF/views/course.jsp\").forward(req, res);"
  },
  {
    "title": "JSP and dynamic content generation",
    "name": "JSP translation",
    "steps": [
      "Request JSP view",
      "Translate and compile as needed",
      "Render HTML response"
    ],
    "example": "Request → JSP translation/compilation (when needed) → generated servlet → HTML response."
  },
  {
    "title": "Scripting elements and directives",
    "name": "JSP scripting",
    "steps": [
      "Apply page directive",
      "Evaluate fixed expression",
      "Return generated value"
    ],
    "example": "<%@ page contentType=\"text/html;charset=UTF-8\" %>\n<h1>Course information</h1>\n<p>Fixed demonstration: <%= 2 + 3 %></p>\nExpected: 5"
  },
  {
    "title": "Implicit objects, attributes and conditions",
    "name": "JSP scopes and conditions",
    "steps": [
      "Set request attribute",
      "Evaluate conditional tag",
      "Display matching content"
    ],
    "example": "Controller: req.setAttribute(\"available\", true);\nView: <c:if test=\"${available}\">Course available</c:if>\nUse a matching JSTL core taglib declaration."
  },
  {
    "title": "Error handling and debugging",
    "name": "JSP error handling",
    "steps": [
      "Detect controlled exception",
      "Forward to error page",
      "Show safe error message"
    ],
    "example": "<%@ page errorPage=\"error.jsp\" %>\nError page: <%@ page isErrorPage=\"true\" %>\n<p>Unable to load the page. Please try again.</p>"
  },
  {
    "title": "Spring overview and design principles",
    "name": "Spring dependency injection",
    "steps": [
      "Construct service dependency",
      "Inject into controller",
      "Call service through controller"
    ],
    "example": "Controller → injected CourseService → repository / data source."
  },
  {
    "title": "Spring MVC request processing",
    "name": "Spring MVC routing",
    "steps": [
      "DispatcherServlet receives request",
      "Handler mapping locates controller",
      "Resolve view and render"
    ],
    "example": "Browser → DispatcherServlet → HandlerMapping → Controller → Model + view name → ViewResolver → rendered response."
  },
  {
    "title": "Controllers, handler methods and models",
    "name": "Spring controller",
    "steps": [
      "GET /courses",
      "Populate model",
      "Return courses view"
    ],
    "example": "@Controller\nclass CourseController {\n  @GetMapping(\"/courses\")\n  String courses(Model model) {\n    model.addAttribute(\"message\", \"Welcome to BRAF\");\n    return \"courses\";\n  }\n}"
  },
  {
    "title": "Form processing and exception handling",
    "name": "Spring form validation",
    "steps": [
      "Submit form fields",
      "Validate on server",
      "Render success or errors"
    ],
    "example": "GET form → POST submitted values → validate → success view OR validation error."
  },
  {
    "title": "Web server configuration and Spring applications",
    "name": "Development server",
    "steps": [
      "Select compatible runtime",
      "Start local server",
      "Check response in browser"
    ],
    "example": "PHP: Browser → Apache/PHP → database. Java: Browser → Java web container → Spring MVC → database."
  },
  {
    "title": "Introduction to Django and architecture",
    "name": "Django MTV architecture",
    "steps": [
      "URL configuration routes request",
      "View queries model",
      "Template renders response"
    ],
    "example": "Browser → URL routing → Django view → Model/ORM → Template → HTTP response."
  },
  {
    "title": "Django models and database backends",
    "name": "Django models and migrations",
    "steps": [
      "Define Course model",
      "Apply migrations",
      "Create fictional records"
    ],
    "example": "from django.db import models\n\nclass Course(models.Model):\n    title = models.CharField(max_length=150)\n    fee = models.PositiveIntegerField(default=0)\n\nAfter app registration: python manage.py makemigrations; python manage.py migrate"
  },
  {
    "title": "Django URLs, views and templates",
    "name": "Django catalog rendering",
    "steps": [
      "Route /courses/",
      "Query Course.objects.all()",
      "Render list or empty state"
    ],
    "example": "# views.py\nfrom django.shortcuts import render\nfrom .models import Course\n\ndef course_list(request):\n    return render(request, 'courses/list.html', {'courses': Course.objects.all()})\n# urls.py (include in project routing)\nfrom django.urls import path\nfrom .views import course_list\nurlpatterns = [path('courses/', course_list)]\n# template: {% for course in courses %}<p>{{ course.title }}</p>{% empty %}<p>No courses</p>{% endfor %}"
  },
  {
    "title": "Application testing and capstone",
    "name": "Application acceptance",
    "steps": [
      "Run normal and empty cases",
      "Test invalid input and missing route",
      "Record reproducible results"
    ],
    "example": "Test matrix: normal list → expected titles; empty database → empty message; unknown URL → 404; invalid form input → validation error."
  }
] as const;
export function findWebCourseDemo(lesson:string){return webCourseDemos.find(d=>d.title===lesson);}
