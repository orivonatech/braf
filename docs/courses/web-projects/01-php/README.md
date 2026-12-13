# PHP course-interest calculator

Requirements: PHP 8.2 or later with CLI. In this directory run:

    php tests.php
    php -S 127.0.0.1:8001

Visit http://127.0.0.1:8001. Select WEB (free), PHOTO (15000 RWF) or LANG (5000 RWF), then a quantity of 1–10. Inspect the result. Try an unknown code or zero quantity. The application is a calculator only; it does not accept payment or save personal data.

Model: courses and quote(). Controller: validate GET parameters in index.php. View: escaped HTML. Change the fictional course catalog and add tests. Stop the development server with Ctrl+C.
