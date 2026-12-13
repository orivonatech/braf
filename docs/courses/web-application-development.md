# Web Application Development — BRAF draft

Source: Malla Reddy College of Engineering & Technology, R20A1204 lecture notes (2022–2023), supplied 74-page PDF. Course is adapted, not an accredited B.Tech qualification. Preserve five units. Suggested prerequisite: basic HTML and programming familiarity; 25 two-hour sessions (50 hours proposed). Source-era framework/API versions are historical. Modern safety and lab additions are identified in the lesson notes. No public publication or enrollment is enabled for Website Development yet.

## 1. Web Basics, PHP and MVC
Source pages 4–31. 7 sessions.

Explain the Internet, Web, URL and HTTP; write PHP programs using variables, types, operators, branches, loops and functions; identify MVC responsibilities.

1. Internet, World Wide Web and browsers
2. URLs, MIME types, HTTP and HTTPS
3. PHP setup, syntax and variables
4. PHP data types and strings
5. PHP operators and decision making
6. PHP loops and functions
7. MVC design and PHP frameworks

Practical assessment: Build a PHP course-interest page using fictional records. Display a list of three courses, calculate a fee total, validate a selected course and show an appropriate message. Submit source files, two test cases, screenshots and a labelled MVC diagram.

Rubric: HTTP and page structure 15; PHP variables and calculations 20; decisions and loops 20; functions and validation 20; MVC diagram 15; evidence and clarity 10.

## 2. Java Servlets and JDBC
Source pages 32–44. 5 sessions.

Explain servlet containers, lifecycle and API; read request parameters; send responses; use JDBC to query data and forward control safely.

1. Servlets, containers and MVC
2. Servlet lifecycle and configuration
3. HTTP requests, forms and responses
4. JDBC architecture and database queries
5. Passing control and data between pages

Practical assessment: Create a Java servlet that accepts a fictional course code and retrieves a matching course using a prepared JDBC query. Return a safe response or a not-found result. Submit the source, database schema, request/response evidence and lifecycle diagram.

Rubric: Container and lifecycle 15; request handling 20; JDBC query and parameters 25; safe response and errors 20; forwarding and test evidence 20.

## 3. Java Server Pages (JSP)
Source pages 45–54. 4 sessions.

Describe JSP processing, scripting elements and implicit objects; display model values, conditionally render content and handle errors safely.

1. JSP and dynamic content generation
2. Scripting elements and directives
3. Implicit objects, attributes and conditions
4. Error handling and debugging

Practical assessment: Build a JSP course details view supplied by a servlet. Display a title and fee, handle unavailable content with a conditional view, and provide a generic error page. Submit files, screenshots of success and failure and a request flow diagram.

Rubric: JSP structure 20; dynamic values and escaping 25; conditional rendering 20; scope and error handling 20; test evidence 15.

## 4. Spring Framework and Spring Web MVC
Source pages 54–71. 5 sessions.

Explain Spring principles and DispatcherServlet; implement controller mappings, models, views, form validation and exception handling; distinguish historical server setup from Spring Boot.

1. Spring overview and design principles
2. Spring MVC request processing
3. Controllers, handler methods and models
4. Form processing and exception handling
5. Web server configuration and Spring applications

Practical assessment: Develop a Spring MVC course registration prototype with GET form and POST validation. Return a success view and a safe validation error. Submit project files, architecture diagram, valid/invalid request results and setup notes.

Rubric: MVC flow and configuration 20; controller methods 25; view and validation 25; error handling 15; reproducible evidence 15.

## 5. Django Architecture, Models and Web Applications
Source pages 71–74. 4 sessions.

Explain Django architecture; define models and database backends; connect URL patterns, views and templates; build and test a small application.

1. Introduction to Django and architecture
2. Django models and database backends
3. Django URLs, views and templates
4. Application testing and capstone

Practical assessment: Capstone: build a fictional course catalog using Django with a Course model, migrated database, URL route, view and HTML template. Demonstrate list rendering, empty-state handling and safe input practices. Submit project files, data model, screenshots, test results and a short comparison with PHP MVC, Servlets/JSP and Spring.

Rubric: Architecture and data model 20; migrations and database 20; URL/view/template integration 25; correct behavior and security 20; evidence and comparison 15.

All 25 lessons include original notes, worked examples or visual flows, practical exercises and self-checks. 25 four-option formative questions are supplied. Five assessment rubrics are 100 marks each, proposed passing mark 70. No claim that these code excerpts are complete runnable projects. Animated diagrams, course-wide enrollment, learner workspace, grading and certificate support must be generalized from Digital Skills and verified before launch.

## Interactive preparation

25 original three-stage process demonstrations with explicit play, pause, next and restart controls, reduced-motion support and formatted worked examples. Administrator-only draft preview uses existing database RLS; draft lessons and questions are retrieved only within the preview. This is an illustrative teaching aid, not a live interpreter. Website Development enrollment, submissions and certification remain disabled until category-aware backend and UI acceptance is complete.

## Local coding labs

Five supplementary standalone projects are under [web-projects](web-projects/README.md). They are separate from production BRAF and use fictional data. Each has setup steps and checks; a dedicated GitHub workflow exercises PHP, Java/JDBC, deployed servlet/JSP, Spring form handling and Django migrations/views. Verification must succeed before declaring the examples tested. Code indentation is preserved in the learning player's worked-example view. The course remains a draft.
