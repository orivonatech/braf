# Django course catalog

Use Python 3.12+, create a virtual environment and activate it (Windows PowerShell: .venv\Scripts\Activate.ps1; macOS/Linux: source .venv/bin/activate). Install dependencies from requirements.txt. Commands:

    python -m venv .venv
    # activate the virtual environment before continuing
    python -m pip install -r requirements.txt
    python manage.py migrate
    python manage.py seed_courses
    python manage.py test
    python manage.py runserver 127.0.0.1:8005

Open http://127.0.0.1:8005/courses/. This lab uses SQLite in the local project directory. The seed command is repeatable. It inserts fictional sample records only. For the empty state use the Django shell on a disposable local database. The application is deliberately read-only over HTTP; it does not collect personal data. Stop the server after practice. Never deploy the development configuration.
