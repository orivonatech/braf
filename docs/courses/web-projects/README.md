# BRAF Web Application Development: local coding labs

Five original supplementary examples aligned with the supplied lecture-note units. These are complete local training projects, not the assignment solutions or the production BRAF website. Use fictional data only. Do not expose the development servers to the Internet or connect them to BRAF's production database.

| Lab | Technology | Local exercise |
|---|---|---|
| 01 | PHP 8 | Calculate a fee and validate a course selection |
| 02 | Java 17, Jakarta Servlet 6, JDBC | Parameterized course lookup |
| 03 | Java 17, JSP 3.1 | Controller-to-view forwarding, escaping and empty state |
| 04 | Java 17, Spring Boot 4.0 | GET form, POST validation, rendered result |
| 05 | Python 3.12+, Django 5.2 | Model, migration, URL, view and template |

Read each README and run the checks. The Java labs use Jakarta packages rather than the historical javax examples; Tomcat 10.1 supplies the matching Servlet and JSP APIs. Spring Boot uses an embedded Java server rather than WAMP. Django uses SQLite locally. These are modern supplementary exercises, not a reproduction of the historical lecture notes. Review dependency security updates before using any example beyond a local lab.

The repository's Web course projects workflow compiles and checks these examples independently from the BRAF frontend. A successful local development exercise is not evidence that production hosting, security or accessibility is complete.

Official documentation: https://www.php.net/manual/en/ ; https://tomcat.apache.org/whichversion.html ; https://docs.spring.io/spring-boot/ ; https://docs.djangoproject.com/en/5.2/ .
